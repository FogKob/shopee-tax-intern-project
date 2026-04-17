// src/utils/taxCalculator.js

// 1. ฟังก์ชันทำความสะอาดตัวเลข (ลบลูกน้ำออก เช่น "1,200.50" -> 1200.50)
const parseNumber = (val) => {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  const cleanVal = val.toString().replace(/,/g, '');
  const parsed = parseFloat(cleanVal);
  return isNaN(parsed) ? 0 : parsed;
};

// 2. ฟังก์ชันหลัก: คำนวณภาพรวมทั้งหมดสำหรับ Dashboard
export const calculateDashboardSummary = (orders) => {
  let totalSales = 0;
  let totalCommission = 0;
  let totalTransactionFee = 0;
  let totalServiceFee = 0;

  orders.forEach(order => {
    // ดึงตัวเลขจากคอลัมน์ของ Shopee CSV
    totalSales += parseNumber(order["ราคาขายสุทธิ"]); 
    totalCommission += parseNumber(order["ค่าคอมมิชชั่น"]);
    totalTransactionFee += parseNumber(order["Transaction Fee"]);
    totalServiceFee += parseNumber(order["ค่าบริการ"]);
  });

  // คำนวณภาษีมูลค่าเพิ่ม VAT 7% (แบบรวมในราคาแล้ว - Inclusive VAT)
  // สูตร: ยอดขาย * 7 / 107
  const totalVAT = (totalSales * 7) / 107;
  const salesBeforeVAT = totalSales - totalVAT; // ยอดขายก่อนรวมภาษี

  const totalShopeeFees = totalCommission + totalTransactionFee + totalServiceFee;

  return {
    totalOrders: orders.length,
    totalSales: totalSales,
    salesBeforeVAT: salesBeforeVAT,
    totalVAT: totalVAT,
    totalShopeeFees: totalShopeeFees,
    feesDetail: {
      commission: totalCommission,
      transaction: totalTransactionFee,
      service: totalServiceFee
    }
  };
};

// 3. ฟังก์ชันแปลงตัวเลขให้สวยงาม มีลูกน้ำและทศนิยม 2 ตำแหน่ง (เอาไว้โชว์บนเว็บ)
export const formatCurrency = (num) => {
  return new Intl.NumberFormat('th-TH', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  }).format(num);
};