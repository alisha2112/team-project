const { test, expect } = require('@playwright/test');
const { randomInt } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

// The final slash and relative paths retain /v2, including in the team's config.
const baseURL = (process.env.PETSTORE_BASE_URL ||
  'https://petstore.swagger.io/v2').replace(/\/+$/, '') + '/';
test.use({ baseURL, extraHTTPHeaders: { Accept: 'application/json' } });

function newPet(label, status = 'available') {
  const id = Date.now() * 1000 + randomInt(0, 1000);
  return { id, name: `qa-p3-${label}-${id}`,
    photoUrls: ['https://example.com/qa-pet.png'], status };
}

async function record(response, label, info) {
  const body = await response.text();
  await info.attach(label, {
    body: JSON.stringify({ url: response.url(), status: response.status(),
      body }, null, 2), contentType: 'application/json',
  });
  return body ? JSON.parse(body) : null;
}

async function readPet(request, pet, info) {
  let last;
  await expect.poll(async () => {
    last = await request.get(`pet/${pet.id}`);
    if (last.status() !== 200) return false;
    const body = await last.json();
    return body.id === pet.id && body.name === pet.name;
  }, { timeout: 12000, intervals: [300, 700, 1500, 2500] }).toBe(true);
  return record(last, 'GET verified pet', info);
}

async function deletePet(request, pet, info, allowAbsent = false) {
  const current = await request.get(`pet/${pet.id}`);
  // Only emergency cleanup may accept a record that is already absent.
  if (allowAbsent && current.status() === 404) return;
  expect(current.status(), 'Cleanup ownership check').toBe(200);
  const body = await current.json();
  const ownedNames = [pet.name, pet.name.replace(/-updated$/, '')];
  expect(ownedNames, 'Delete only a record owned by this test').toContain(body.name);
  expect(body.photoUrls, 'Owned photo marker must match').toEqual(pet.photoUrls);
  const deleted = await request.delete(`pet/${pet.id}`);
  await record(deleted, 'DELETE owned pet', info);
  expect(deleted.status()).toBe(200);
  await expect.poll(async () =>
    (await request.get(`pet/${pet.id}`)).status(),
  { timeout: 12000, intervals: [300, 700, 1500, 2500] }).toBe(404);
  const absent = await request.get(`pet/${pet.id}`);
  await record(absent, 'GET 404 after deletion', info);
  expect(absent.status()).toBe(404);
}

test('P3-API-01 повний CRUD: POST → GET → PUT → DELETE → GET 404',
  async ({ request }, info) => {
    const pet = newPet('crud');
    const missing = await request.get(`pet/${pet.id}`);
    expect(missing.status(), 'Unique ID is initially absent').toBe(404);
    let cleanupNeeded = false;
    let preserved = false;
    try {
      // POST can store the pet even when its response fails or is lost.
      cleanupNeeded = true;
      const post = await request.post('pet', { data: pet });
      expect(post.status()).toBe(200);
      expect(await record(post, 'POST pet', info)).toMatchObject(pet);
      expect(await readPet(request, pet, info)).toMatchObject(pet);
      pet.name += '-updated';
      pet.status = 'sold';
      const put = await request.put('pet', { data: pet });
      expect(put.status()).toBe(200);
      expect(await record(put, 'PUT pet', info)).toMatchObject(pet);
      expect(await readPet(request, pet, info)).toMatchObject(pet);
      if (process.env.KEEP_PET === '1') {
        info.annotations.push({ type: 'experiment',
          description: 'DELETE and GET 404 temporarily disabled for Swagger verification' });
        const target = path.resolve(process.env.KEEP_MANIFEST || 'evidence/kept-pet.json');
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, JSON.stringify(pet, null, 2));
        console.log(`SWAGGER_CHECK_PET_ID=${pet.id}`);
        preserved = true;
      } else {
        await deletePet(request, pet, info);
        cleanupNeeded = false;
      }
    } finally {
      if (cleanupNeeded && !preserved) await deletePet(request, pet, info, true);
    }
  });

test('P3-API-02 findByStatus: власний pending-об’єкт і GET 404 після очищення',
  async ({ request }, info) => {
    const pet = newPet('status', 'pending');
    expect((await request.get(`pet/${pet.id}`)).status()).toBe(404);
    let cleanupNeeded = false;
    try {
      cleanupNeeded = true;
      const post = await request.post('pet', { data: pet });
      expect(post.status()).toBe(200);
      expect(await record(post, 'POST pending pet', info)).toMatchObject(pet);
      expect(await readPet(request, pet, info)).toMatchObject(pet);
      const list = await request.get('pet/findByStatus', { params: { status: 'pending' } });
      expect(list.status()).toBe(200);
      const pets = await record(list, 'GET findByStatus pending', info);
      expect(Array.isArray(pets)).toBe(true);
      expect(pets).toContainEqual(expect.objectContaining(pet));
      expect(pets.every(item => item.status === 'pending')).toBe(true);
      await deletePet(request, pet, info);
      cleanupNeeded = false;
    } finally {
      if (cleanupNeeded) await deletePet(request, pet, info, true);
    }
  });
