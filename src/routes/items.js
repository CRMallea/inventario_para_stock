import { Router } from 'express';
import { nanoid } from 'nanoid';
import { getAllItems, getItem, createItem, updateItem, deleteItem } from '../db.js';

export const router = Router();

// Listar con filtros
router.get('/', async (req, res) => {
  const { q, min, max } = req.query;
  let items = await getAllItems();

  if (q) {
    const s = q.toString().toLowerCase();
    items = items.filter(i =>
      i.name.toLowerCase().includes(s) ||
      i.sku.toLowerCase().includes(s)
    );
  }

  if (min !== undefined) {
    const v = Number(min);
    if (!Number.isNaN(v)) items = items.filter(i => Number(i.qty) >= v);
  }
  if (max !== undefined) {
    const v = Number(max);
    if (!Number.isNaN(v)) items = items.filter(i => Number(i.qty) <= v);
  }

  res.json(items);
});

// Obtener por id
router.get('/:id', async (req, res) => {
  const item = await getItem(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// Crear
router.post('/', async (req, res) => {
  const { name, sku, qty = 0, price = 0 } = req.body || {};
  if (!name || !sku) return res.status(400).json({ error: 'name y sku son requeridos' });
  const item = { id: nanoid(8), name, sku, qty: Number(qty) || 0, price: Number(price) || 0 };
  await createItem(item);
  res.status(201).json(item);
});

// Actualizar total
router.put('/:id', async (req, res) => {
  const patch = req.body || {};
  const updated = await updateItem(req.params.id, {
    name: patch.name,
    sku: patch.sku,
    qty: patch.qty !== undefined ? Number(patch.qty) : undefined,
    price: patch.price !== undefined ? Number(patch.price) : undefined
  });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

// Ajustar stock (delta)
router.patch('/:id/adjust', async (req, res) => {
  const { delta } = req.body || {};
  if (delta === undefined) return res.status(400).json({ error: 'delta requerido' });
  const current = await getItem(req.params.id);
  if (!current) return res.status(404).json({ error: 'Not found' });
  const updated = await updateItem(req.params.id, { qty: Number(current.qty) + Number(delta) });
  res.json(updated);
});

// Eliminar
router.delete('/:id', async (req, res) => {
  const ok = await deleteItem(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});
