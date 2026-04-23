// inventory.js — Medicine Inventory Management

const Inventory = (() => {

  function getAll() { return DB.getAll('medicines'); }
  function getCategories() { return DB.getAll('categories'); }

  function getById(id) { return getAll().find(m => m.id === id) || null; }

  function isExpired(medicine) { return new Date(medicine.expiry) < new Date(); }
  function isExpiringSoon(medicine, days = 30) {
    const diff = (new Date(medicine.expiry) - new Date()) / (1000*60*60*24);
    return diff >= 0 && diff <= days;
  }
  function isLowStock(medicine) { return medicine.stock > 0 && medicine.stock < medicine.minStock; }
  function isOutOfStock(medicine) { return medicine.stock <= 0; }

  function add(data) {
    const meds = getAll();
    const med = {
      id: DB.nextId('medicines'),
      name: data.name.trim(),
      category: data.category,
      batch: data.batch.trim(),
      expiry: data.expiry,
      mrp: parseFloat(data.mrp),
      purchasePrice: parseFloat(data.purchasePrice),
      stock: parseInt(data.stock),
      minStock: parseInt(data.minStock) || 10,
      gst: parseFloat(data.gst) || 12,
      rack: data.rack || '',
    };
    meds.push(med);
    DB.save('medicines', meds);
    return { ok: true, medicine: med };
  }

  function update(id, data) {
    const meds = getAll();
    const idx = meds.findIndex(m => m.id === id);
    if (idx === -1) return { ok: false, error: 'Medicine not found.' };
    meds[idx] = { ...meds[idx], ...data, id, mrp: parseFloat(data.mrp), purchasePrice: parseFloat(data.purchasePrice), stock: parseInt(data.stock), minStock: parseInt(data.minStock), gst: parseFloat(data.gst) };
    DB.save('medicines', meds);
    return { ok: true };
  }

  function remove(id) {
    // Check for sales history
    const sales = DB.getAll('sales');
    const hasSales = sales.some(s => s.items.some(i => i.medicineId === id));
    if (hasSales) return { ok: false, error: 'Cannot delete: medicine has sales history.' };
    const meds = getAll().filter(m => m.id !== id);
    DB.save('medicines', meds);
    return { ok: true };
  }

  function updateStock(id, delta) {
    const meds = getAll();
    const m = meds.find(x => x.id === id);
    if (!m) return;
    m.stock = Math.max(0, m.stock + delta);
    DB.save('medicines', meds);
  }

  function deductStock(items) {
    const meds = getAll();
    items.forEach(item => {
      const m = meds.find(x => x.id === item.medicineId);
      if (m) m.stock = Math.max(0, m.stock - item.qty);
    });
    DB.save('medicines', meds);
  }

  // Stats for dashboard
  function getAlerts() {
    const meds = getAll();
    return {
      expired: meds.filter(isExpired),
      expiringSoon: meds.filter(m => !isExpired(m) && isExpiringSoon(m)),
      lowStock: meds.filter(m => isLowStock(m) && !isExpired(m)),
      outOfStock: meds.filter(isOutOfStock),
    };
  }

  function search(query, category, status) {
    let meds = getAll();
    if (query) {
      const q = query.toLowerCase();
      meds = meds.filter(m => m.name.toLowerCase().includes(q) || m.batch.toLowerCase().includes(q) || m.category.toLowerCase().includes(q));
    }
    if (category && category !== 'all') meds = meds.filter(m => m.category === category);
    if (status === 'low') meds = meds.filter(m => isLowStock(m));
    else if (status === 'expired') meds = meds.filter(isExpired);
    else if (status === 'expiring') meds = meds.filter(m => isExpiringSoon(m) && !isExpired(m));
    else if (status === 'out') meds = meds.filter(isOutOfStock);
    return meds;
  }

  return { getAll, getCategories, getById, isExpired, isExpiringSoon, isLowStock, isOutOfStock, add, update, remove, updateStock, deductStock, getAlerts, search };
})();
