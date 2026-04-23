// db.js — localStorage-based data store with seeded data

const DB = (() => {
  const PREFIX = 'pms_';

  function get(key) {
    try { return JSON.parse(localStorage.getItem(PREFIX + key)) || null; } catch { return null; }
  }
  function set(key, val) {
    localStorage.setItem(PREFIX + key, JSON.stringify(val));
  }

  // ---- INIT / SEED ----
  function init() {
    if (get('initialized')) return;

    // Users
    set('users', [
      { id: 1, username: 'admin', password: sha256('admin123'), role: 'pharmacist', name: 'Dr. Anil Kumar', email: 'admin@pharmacy.com' },
      { id: 2, username: 'priya', password: sha256('priya123'), role: 'pharmacist', name: 'Priya Menon', email: 'priya@pharmacy.com' },
    ]);

    // Categories
    set('categories', ['Antibiotics','Analgesics','Antacids','Vitamins','Antidiabetics','Antihypertensives','Antihistamines','Antifungals','Cardiac','Cold & Flu','Dermatology','Eye Drops','Gastrointestinal','Neurological','Others']);

    // Medicines
    const today = new Date();
    const addDays = (d, n) => { let x = new Date(d); x.setDate(x.getDate()+n); return x.toISOString().split('T')[0]; };
    set('medicines', [
      { id: 1,  name: 'Amoxicillin 500mg',       category: 'Antibiotics',        batch: 'AMX001', expiry: addDays(today, 365), mrp: 12.50,  purchasePrice: 8.00,  stock: 120, minStock: 20, gst: 12, rack: 'A1' },
      { id: 2,  name: 'Paracetamol 500mg',        category: 'Analgesics',         batch: 'PAR002', expiry: addDays(today, 400), mrp: 3.00,   purchasePrice: 1.50,  stock: 500, minStock: 50, gst: 5,  rack: 'A2' },
      { id: 3,  name: 'Omeprazole 20mg',           category: 'Antacids',           batch: 'OMP003', expiry: addDays(today, 300), mrp: 8.00,   purchasePrice: 4.50,  stock: 80,  minStock: 20, gst: 12, rack: 'B1' },
      { id: 4,  name: 'Metformin 500mg',           category: 'Antidiabetics',      batch: 'MET004', expiry: addDays(today, 500), mrp: 6.50,   purchasePrice: 3.00,  stock: 7,   minStock: 20, gst: 12, rack: 'C1' },
      { id: 5,  name: 'Amlodipine 5mg',            category: 'Antihypertensives',  batch: 'AML005', expiry: addDays(today, 450), mrp: 9.00,   purchasePrice: 5.00,  stock: 60,  minStock: 15, gst: 12, rack: 'C2' },
      { id: 6,  name: 'Cetirizine 10mg',           category: 'Antihistamines',     batch: 'CET006', expiry: addDays(today, 20),  mrp: 4.50,   purchasePrice: 2.00,  stock: 45,  minStock: 10, gst: 5,  rack: 'D1' },
      { id: 7,  name: 'Azithromycin 250mg',        category: 'Antibiotics',        batch: 'AZI007', expiry: addDays(today, 280), mrp: 25.00,  purchasePrice: 15.00, stock: 3,   minStock: 10, gst: 12, rack: 'A3' },
      { id: 8,  name: 'Vitamin D3 60000IU',        category: 'Vitamins',           batch: 'VIT008', expiry: addDays(today, 600), mrp: 35.00,  purchasePrice: 20.00, stock: 90,  minStock: 20, gst: 5,  rack: 'E1' },
      { id: 9,  name: 'Atorvastatin 10mg',         category: 'Cardiac',            batch: 'ATO009', expiry: addDays(today, 380), mrp: 15.00,  purchasePrice: 9.00,  stock: 55,  minStock: 15, gst: 12, rack: 'C3' },
      { id: 10, name: 'Pantoprazole 40mg',         category: 'Antacids',           batch: 'PAN010', expiry: addDays(today,-10),  mrp: 10.00,  purchasePrice: 6.00,  stock: 30,  minStock: 10, gst: 12, rack: 'B2' },
      { id: 11, name: 'Ibuprofen 400mg',           category: 'Analgesics',         batch: 'IBU011', expiry: addDays(today, 320), mrp: 5.00,   purchasePrice: 2.50,  stock: 200, minStock: 30, gst: 5,  rack: 'A4' },
      { id: 12, name: 'Losartan 50mg',             category: 'Antihypertensives',  batch: 'LOS012', expiry: addDays(today, 410), mrp: 18.00,  purchasePrice: 11.00, stock: 40,  minStock: 15, gst: 12, rack: 'C4' },
      { id: 13, name: 'Fluconazole 150mg',         category: 'Antifungals',        batch: 'FLU013', expiry: addDays(today, 500), mrp: 22.00,  purchasePrice: 14.00, stock: 25,  minStock: 10, gst: 12, rack: 'D2' },
      { id: 14, name: 'Montelukast 10mg',          category: 'Antihistamines',     batch: 'MON014', expiry: addDays(today, 350), mrp: 16.00,  purchasePrice: 9.50,  stock: 50,  minStock: 10, gst: 12, rack: 'D3' },
      { id: 15, name: 'Glimepiride 2mg',           category: 'Antidiabetics',      batch: 'GLI015', expiry: addDays(today, 400), mrp: 12.00,  purchasePrice: 7.00,  stock: 70,  minStock: 15, gst: 12, rack: 'C5' },
    ]);

    // Sales
    const sales = [];
    const meds = get('medicines');
    let saleId = 1;
    for (let d = 29; d >= 0; d--) {
      const date = addDays(today, -d);
      const numSales = Math.floor(Math.random() * 5) + 2;
      for (let s = 0; s < numSales; s++) {
        const items = [];
        const numItems = Math.floor(Math.random() * 3) + 1;
        let subtotal = 0;
        for (let i = 0; i < numItems; i++) {
          const med = meds[Math.floor(Math.random() * meds.length)];
          const qty = Math.floor(Math.random() * 4) + 1;
          const gstAmt = +(med.mrp * qty * med.gst / 100).toFixed(2);
          const lineTotal = +(med.mrp * qty + gstAmt).toFixed(2);
          subtotal += lineTotal;
          items.push({ medicineId: med.id, medicineName: med.name, qty, unitPrice: med.mrp, gst: med.gst, lineTotal });
        }
        const discount = s % 5 === 0 ? 5 : 0;
        const total = +(subtotal * (1 - discount/100)).toFixed(2);
        sales.push({
          id: saleId++, date, items, subtotal: +subtotal.toFixed(2), discount, total,
          paymentMethod: ['Cash','Card','UPI'][Math.floor(Math.random()*3)],
          customerName: `Customer ${saleId}`, status: 'paid'
        });
      }
    }
    set('sales', sales);
    set('initialized', true);
  }

  // ---- SHA256 (simple, no crypto) ----
  // Not production-grade, for demo purposes
  function sha256(str) {
    // FNV-1a 32-bit for demo, not real SHA256
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = (hash * 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, '0') + str.length.toString(16);
  }

  // ---- CRUD HELPERS ----
  function getAll(key) { return get(key) || []; }
  function nextId(key) { const arr = getAll(key); return arr.length ? Math.max(...arr.map(x=>x.id))+1 : 1; }
  function save(key, arr) { set(key, arr); }

  return { init, sha256, get, set, getAll, nextId, save };
})();
