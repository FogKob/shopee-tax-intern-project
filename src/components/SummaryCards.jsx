// src/components/SummaryCards.jsx
import { formatCurrency } from '../utils/taxCalculator';

export default function SummaryCards({ summary }) {
  if (!summary) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* กล่อง 1: ยอดขาย */}
      <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-2xl p-6 text-white shadow-lg border border-green-500">
        <p className="text-green-50 text-sm font-medium mb-1">ยอดขายสุทธิรวม (Total Sales)</p>
        <h3 className="text-3xl font-bold mb-2">฿{formatCurrency(summary.totalSales)}</h3>
        <p className="text-xs bg-white/20 inline-block px-2 py-1 rounded backdrop-blur-sm">
          ยอดก่อน VAT: ฿{formatCurrency(summary.salesBeforeVAT)}
        </p>
      </div>

      {/* กล่อง 2: VAT 7% */}
      <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl p-6 text-white shadow-lg border border-blue-500">
        <p className="text-blue-50 text-sm font-medium mb-1">ภาษีมูลค่าเพิ่ม (VAT 7%)</p>
        <h3 className="text-3xl font-bold mb-2">฿{formatCurrency(summary.totalVAT)}</h3>
        <p className="text-xs bg-white/20 inline-block px-2 py-1 rounded backdrop-blur-sm">
          *ยอดที่ต้องนำส่งสรรพากร
        </p>
      </div>

      {/* กล่อง 3: ค่าธรรมเนียม Shopee */}
      <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl p-6 text-white shadow-lg border border-orange-500">
        <p className="text-orange-50 text-sm font-medium mb-1">รวมค่าธรรมเนียม Shopee</p>
        <h3 className="text-3xl font-bold mb-2">฿{formatCurrency(summary.totalShopeeFees)}</h3>
        <p className="text-xs bg-white/20 inline-block px-2 py-1 rounded backdrop-blur-sm">
          คอมฯ: ฿{formatCurrency(summary.feesDetail.commission)} | ธุรกรรม: ฿{formatCurrency(summary.feesDetail.transaction)}
        </p>
      </div>
    </div>
  );
}