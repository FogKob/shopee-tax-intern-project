// src/SalesCharts.jsx
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#EE4D2D', '#FF6B35', '#FFBB28', '#00C49F', '#0088FE', '#8884D8'];

const KpiCard = ({ icon, label, value, sub, gradient }) => (
  <div className="rounded-2xl p-6 text-white relative overflow-hidden"
    style={{ background: gradient, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
    <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 -translate-y-8 translate-x-8"
      style={{ background: "white" }} />
    <div className="w-10 h-10 rounded-xl bg-white bg-opacity-20 flex items-center justify-center text-xl mb-4">
      {icon}
    </div>
    <p className="text-white text-opacity-80 text-sm font-medium mb-1">{label}</p>
    <p className="text-3xl font-extrabold">{value}</p>
    {sub && <p className="text-white text-opacity-60 text-xs mt-1">{sub}</p>}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white rounded-xl shadow-xl border border-gray-100 px-4 py-3">
        <p className="text-xs text-gray-400 mb-1">{label}</p>
        <p className="font-bold text-gray-900">{payload[0].value} <span className="font-normal text-gray-500">รายการ</span></p>
      </div>
    );
  }
  return null;
};

const SalesCharts = ({ taxData }) => {
  // Shipping breakdown
  const shippingCounts = taxData.reduce((acc, item) => {
    const ship = item.shippingOption !== "-" ? item.shippingOption : "ไม่ระบุ";
    acc[ship] = (acc[ship] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.keys(shippingCounts).map(key => ({ name: key, value: shippingCounts[key] }));

  // Daily orders
  const dateCounts = taxData.reduce((acc, item) => {
    const dateOnly = item.orderDate.split(' ')[0];
    if (dateOnly !== "-") acc[dateOnly] = (acc[dateOnly] || 0) + 1;
    return acc;
  }, {});
  const barData = Object.keys(dateCounts)
    .map(key => ({ date: key, count: dateCounts[key] }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Status breakdown
  const statusCounts = taxData.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});
  const successCount = statusCounts["สำเร็จแล้ว"] || 0;
  const cancelCount = statusCounts["ยกเลิกแล้ว"] || 0;
  const successRate = taxData.length > 0 ? Math.round((successCount / taxData.length) * 100) : 0;

  // Top shipper
  const topShipper = pieData.sort((a, b) => b.value - a.value)[0]?.name || "-";

  return (
    <div className="space-y-6">

      {/* ===== KPI CARDS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          icon="📦"
          label="คำสั่งซื้อทั้งหมด"
          value={`${taxData.length}`}
          sub="รายการในระบบ"
          gradient="linear-gradient(135deg, #FF6B35 0%, #EE4D2D 100%)"
        />
        <KpiCard
          icon="✅"
          label="สำเร็จแล้ว"
          value={`${successCount}`}
          sub={`คิดเป็น ${successRate}% ของทั้งหมด`}
          gradient="linear-gradient(135deg, #10B981 0%, #059669 100%)"
        />
        <KpiCard
          icon="❌"
          label="ยกเลิกแล้ว"
          value={`${cancelCount}`}
          sub="รายการที่ถูกยกเลิก"
          gradient="linear-gradient(135deg, #F43F5E 0%, #E11D48 100%)"
        />
        <KpiCard
          icon="🚚"
          label="ขนส่งหลัก"
          value={pieData.length > 0 ? pieData[0]?.value || 0 : 0}
          sub={topShipper}
          gradient="linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)"
        />
      </div>

      {/* ===== CHARTS ROW ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Bar Chart — wider */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-6"
          style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">ยอดคำสั่งซื้อรายวัน</h2>
              <p className="text-xs text-gray-400 mt-0.5">จำนวน Order แยกตามวันที่</p>
            </div>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
              style={{ background: "#FFF0EC" }}>📈</div>
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9CA3AF" }} tickMargin={8} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9CA3AF" }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "#FFF7ED" }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} name="จำนวนออเดอร์"
                  fill="url(#orangeGrad)" />
                <defs>
                  <linearGradient id="orangeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF6B35" />
                    <stop offset="100%" stopColor="#EE4D2D" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart — narrower */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6"
          style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">สัดส่วนการขนส่ง</h2>
              <p className="text-xs text-gray-400 mt-0.5">แยกตามบริษัทขนส่ง</p>
            </div>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
              style={{ background: "#FFF0EC" }}>🚚</div>
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  paddingAngle={3} dataKey="value" strokeWidth={0}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} รายการ`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Custom legend */}
          <div className="space-y-2 mt-2">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: COLORS[index % COLORS.length] }} />
                  <span className="text-xs text-gray-500 truncate">{entry.name}</span>
                </div>
                <span className="text-xs font-bold text-gray-700 flex-shrink-0">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesCharts;