// billing.js — Billing / POS for Pharmacist

const Billing = (() => {

  function getAllSales() { return DB.getAll('sales'); }

  function getSalesByDateRange(from, to) {
    const sales = getAllSales();
    return sales.filter(s => s.date >= from && s.date <= to);
  }

  function createSale(cartItems, discount, paymentMethod, customerName) {
    // Validate: no expired items
    for (const item of cartItems) {
      const med = Inventory.getById(item.medicineId);
      if (!med) return { ok: false, error: `Medicine not found: ${item.medicineName}` };
      if (Inventory.isExpired(med)) return { ok: false, error: `${med.name} is expired and cannot be billed.` };
      if (med.stock < item.qty) return { ok: false, error: `Insufficient stock for ${med.name}. Available: ${med.stock}` };
    }

    const items = cartItems.map(item => {
      const med = Inventory.getById(item.medicineId);
      const gstAmt = +(med.mrp * item.qty * med.gst / 100).toFixed(2);
      const lineTotal = +(med.mrp * item.qty + gstAmt).toFixed(2);
      return { medicineId: med.id, medicineName: med.name, qty: item.qty, unitPrice: med.mrp, gst: med.gst, gstAmt, lineTotal };
    });

    const subtotal = +items.reduce((s, i) => s + (i.unitPrice * i.qty), 0).toFixed(2);
    const totalGst = +items.reduce((s, i) => s + i.gstAmt, 0).toFixed(2);
    const discountAmt = +(subtotal * (discount / 100)).toFixed(2);
    const total = +(subtotal + totalGst - discountAmt).toFixed(2);

    const sale = {
      id: DB.nextId('sales'),
      date: new Date().toISOString().split('T')[0],
      datetime: new Date().toISOString(),
      items, subtotal, totalGst, discount, discountAmt, total,
      paymentMethod: paymentMethod || 'Cash',
      customerName: customerName || 'Walk-in Customer',
      billedBy: Auth.getUser() ? Auth.getUser().name : 'Pharmacist',
      status: 'paid'
    };

    const sales = getAllSales();
    sales.push(sale);
    DB.save('sales', sales);

    // Deduct stock
    Inventory.deductStock(items.map(i => ({ medicineId: i.medicineId, qty: i.qty })));

    return { ok: true, sale };
  }

  function getTodayStats() {
    const today = new Date().toISOString().split('T')[0];
    const todaySales = getAllSales().filter(s => s.date === today);
    return {
      count: todaySales.length,
      revenue: todaySales.reduce((s, x) => s + x.total, 0).toFixed(2),
      gst: todaySales.reduce((s, x) => s + (x.totalGst || 0), 0).toFixed(2),
    };
  }

  function generateReceiptText(sale) {
    const line = '─'.repeat(40);
    let txt = `\n`;
    txt += `         PHARMACY MANAGEMENT SYSTEM\n`;
    txt += `              SALES RECEIPT\n`;
    txt += `${line}\n`;
    txt += `Invoice #: ${sale.id.toString().padStart(6,'0')}\n`;
    txt += `Date: ${sale.date}    Time: ${sale.datetime ? new Date(sale.datetime).toLocaleTimeString() : ''}\n`;
    txt += `Customer: ${sale.customerName}\n`;
    txt += `Billed By: ${sale.billedBy || '-'}\n`;
    txt += `${line}\n`;
    txt += `MEDICINE           QTY  PRICE   TOTAL\n`;
    txt += `${line}\n`;
    sale.items.forEach(item => {
      const name = item.medicineName.substring(0, 18).padEnd(18);
      const qty = item.qty.toString().padStart(4);
      const price = ('₹'+item.unitPrice.toFixed(2)).padStart(7);
      const total = ('₹'+item.lineTotal.toFixed(2)).padStart(8);
      txt += `${name}${qty}${price}${total}\n`;
    });
    txt += `${line}\n`;
    txt += `Subtotal:${('₹'+sale.subtotal.toFixed(2)).padStart(31)}\n`;
    txt += `GST:${('₹'+(sale.totalGst||0).toFixed(2)).padStart(36)}\n`;
    if (sale.discount) txt += `Discount (${sale.discount}%):${('- ₹'+sale.discountAmt.toFixed(2)).padStart(26)}\n`;
    txt += `${line}\n`;
    txt += `TOTAL:${('₹'+sale.total.toFixed(2)).padStart(34)}\n`;
    txt += `Payment: ${sale.paymentMethod}\n`;
    txt += `${line}\n`;
    txt += `     Thank you! Get Well Soon 💊\n`;
    return txt;
  }

  return { getAllSales, getSalesByDateRange, createSale, getTodayStats, generateReceiptText };
})();
