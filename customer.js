// customer.js — Customer Prescription & Billing Portal

const Customer = (() => {

  function verifyPrescription(items) {
    // items: [{ medicineId, qty }]
    const results = [];
    for (const item of items) {
      const med = Inventory.getById(item.medicineId);
      if (!med) { results.push({ ...item, ok: false, reason: 'Medicine not found', med: null }); continue; }
      if (Inventory.isExpired(med)) { results.push({ ...item, ok: false, reason: 'Medicine is expired', med }); continue; }
      if (Inventory.isOutOfStock(med)) { results.push({ ...item, ok: false, reason: 'Out of stock', med }); continue; }
      if (med.stock < item.qty) { results.push({ ...item, ok: false, reason: `Only ${med.stock} units available`, med }); continue; }
      results.push({ ...item, ok: true, reason: 'Available', med });
    }
    return results;
  }

  function calculateBill(verifiedItems) {
    const billable = verifiedItems.filter(i => i.ok);
    const items = billable.map(i => {
      const gstAmt = +(i.med.mrp * i.qty * i.med.gst / 100).toFixed(2);
      const lineTotal = +(i.med.mrp * i.qty + gstAmt).toFixed(2);
      return { medicineId: i.med.id, medicineName: i.med.name, qty: i.qty, unitPrice: i.med.mrp, gst: i.med.gst, gstAmt, lineTotal };
    });
    const subtotal = +items.reduce((s,i) => s + i.unitPrice * i.qty, 0).toFixed(2);
    const totalGst = +items.reduce((s,i) => s + i.gstAmt, 0).toFixed(2);
    const total = +(subtotal + totalGst).toFixed(2);
    return { items, subtotal, totalGst, total };
  }

  function processPrescriptionSale(verifiedItems, customerName, paymentMethod) {
    const { items } = calculateBill(verifiedItems);
    const cartItems = items.map(i => ({ medicineId: i.medicineId, medicineName: i.medicineName, qty: i.qty }));
    return Billing.createSale(cartItems, 0, paymentMethod, customerName);
  }

  return { verifyPrescription, calculateBill, processPrescriptionSale };
})();
