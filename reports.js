// reports.js — Sales & Inventory Reports

const Reports = (() => {

  function salesSummary(from, to) {
    const sales = Billing.getSalesByDateRange(from, to);
    const total = sales.reduce((s, x) => s + x.total, 0);
    const gst = sales.reduce((s, x) => s + (x.totalGst || 0), 0);
    const discount = sales.reduce((s, x) => s + (x.discountAmt || 0), 0);

    // By day
    const byDay = {};
    sales.forEach(s => {
      if (!byDay[s.date]) byDay[s.date] = { date: s.date, count: 0, total: 0 };
      byDay[s.date].count++;
      byDay[s.date].total += s.total;
    });

    // By payment method
    const byPayment = {};
    sales.forEach(s => {
      byPayment[s.paymentMethod] = (byPayment[s.paymentMethod] || 0) + s.total;
    });

    // Top medicines
    const medMap = {};
    sales.forEach(s => s.items.forEach(i => {
      if (!medMap[i.medicineName]) medMap[i.medicineName] = { name: i.medicineName, qty: 0, revenue: 0 };
      medMap[i.medicineName].qty += i.qty;
      medMap[i.medicineName].revenue += i.lineTotal;
    }));
    const topMedicines = Object.values(medMap).sort((a,b) => b.revenue - a.revenue).slice(0, 10);

    return {
      count: sales.length,
      total: +total.toFixed(2),
      gst: +gst.toFixed(2),
      discount: +discount.toFixed(2),
      byDay: Object.values(byDay).sort((a,b) => a.date > b.date ? 1 : -1),
      byPayment,
      topMedicines,
      sales,
    };
  }

  function inventoryReport() {
    const meds = Inventory.getAll();
    const alerts = Inventory.getAlerts();
    const totalValue = meds.reduce((s, m) => s + m.stock * m.purchasePrice, 0);
    const retailValue = meds.reduce((s, m) => s + m.stock * m.mrp, 0);
    const byCategory = {};
    meds.forEach(m => {
      if (!byCategory[m.category]) byCategory[m.category] = { category: m.category, count: 0, stock: 0, value: 0 };
      byCategory[m.category].count++;
      byCategory[m.category].stock += m.stock;
      byCategory[m.category].value += m.stock * m.purchasePrice;
    });
    return { totalMedicines: meds.length, totalValue: +totalValue.toFixed(2), retailValue: +retailValue.toFixed(2), alerts, byCategory: Object.values(byCategory) };
  }

  function expiryReport(days = 30) {
    const meds = Inventory.getAll();
    const today = new Date();
    return meds
      .filter(m => {
        const diff = (new Date(m.expiry) - today) / (1000*60*60*24);
        return diff <= days;
      })
      .sort((a,b) => a.expiry > b.expiry ? 1 : -1);
  }

  return { salesSummary, inventoryReport, expiryReport };
})();
