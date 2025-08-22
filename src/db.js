import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const DB_PATH = resolve(process.cwd(), 'data', 'db.json');

async function readDB() {
  try {
    const raw = await readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    if (e.code === 'ENOENT') {
      return { items: [] };
    }
    throw e;
  }
}

async function writeDB(data) {
  await writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getAllItems() {
  const db = await readDB();
  return db.items;
}

export async function getItem(id) {
  const items = await getAllItems();
  return items.find(i => i.id === id) || null;
}

export async function createItem(item) {
  const db = await readDB();
  db.items.push(item);
  await writeDB(db);
  return item;
}

export async function updateItem(id, patch) {
  const db = await readDB();
  const idx = db.items.findIndex(i => i.id === id);
  if (idx === -1) return null;
  db.items[idx] = { ...db.items[idx], ...patch };
  await writeDB(db);
  return db.items[idx];
}

export async function deleteItem(id) {
  const db = await readDB();
  const before = db.items.length;
  db.items = db.items.filter(i => i.id !== id);
  await writeDB(db);
  return db.items.length < before;
}
