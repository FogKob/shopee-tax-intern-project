// src/components/OrdersTable.jsx
import React, { useState } from 'react';
import ReceiptModal from './ReceiptModal'; // 👈 นำเข้าไฟล์ใบเสร็จที่เราสร้างไว้

const statusConfig = {
  "สำเร็จแล้ว": { bg: "#ECFDF5", color: "#059669", dot: "#10B981", label: "สำเร็จแล้ว" },
  "ยกเลิกแล้ว": { bg: "#FFF1F2", color: "#E11D48", dot: "#F43F5E", label: "ยกเลิกแล้ว" },
  "กำลังดำเนินการ": { bg: "#FFF7ED", color: "#EA580C", dot: "#F97316", label: "กำลังดำเนินการ" },
};

const StatusBadge = ({ status }) => {
  const cfg = statusConfig[status] || { bg: "#F3F4F6", color: "#6B7280", dot: "#9CA3AF", label: status };
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
      style={{ background: cfg.bg, color: cfg.color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
};

const OrdersTable = ({
  filteredData, isPreviewMode, searchTerm, setSearchTerm,
  handleDeleteRow, handleDeleteAll, handleCancelPreview, handleSaveToDatabase,
  handleUploadClick, handleFileChange, fileInputRef, taxDataLength
}) => {
  
  // 👈 State สำหรับเก็บข้อมูลออร์เดอร์ที่จะเอาไปโชว์ในใบเสร็จ
  const [selectedOrder, setSelectedOrder] = useState(null);

  return (
    <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.06)", background: "white" }}>

      {/* ===== TABLE HEADER ===== */}
      <div className="px-6 py-5 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          {isPreviewMode ? (
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
              <span className="text-amber-600">📌</span>
            </div>
          ) : (
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #FF6B35, #EE4D2D)" }}>
              <span className="text-white text-sm">📋</span>
            </div>
          )}
          <div>
            <h2 className="font-extrabold text-gray-900 text-base">
              {isPreviewMode ? "พรีวิวข้อมูล" : "รายการคำสั่งซื้อ"}
            </h2>
            <p className="text-xs text-gray-400">{taxDataLength} รายการทั้งหมด</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search bar */}
          {!isPreviewMode && taxDataLength > 0 && (
            <div className="relative flex-1 md:w-72">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="ค้นหาหมายเลข หรือ วันที่..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition"
                style={{ focusRingColor: "#EE4D2D" }}
                onFocus={e => e.target.style.borderColor = "#EE4D2D"}
                onBlur={e => e.target.style.borderColor = "#E5E7EB"}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}

          {/* Action buttons */}
          <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
          {isPreviewMode ? (
            <div className="flex gap-2">
              <button onClick={handleCancelPreview}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition">
                ยกเลิก
              </button>
              <button onClick={handleSaveToDatabase}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition shadow-sm hover:shadow-md"
                style={{ background: "linear-gradient(135deg, #10B981, #059669)" }}>
                💾 บันทึกลงฐานข้อมูล
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              {taxDataLength > 0 && (
                <button onClick={handleDeleteAll}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition shadow-sm hover:shadow-md whitespace-nowrap">
                  🗑️ ลบทั้งหมด
                </button>
              )}

              <button onClick={handleUploadClick}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition shadow-sm hover:shadow-md hover:opacity-90 whitespace-nowrap"
                style={{ background: "linear-gradient(135deg, #FF6B35, #EE4D2D)" }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                อัปโหลดไฟล์ CSV
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: "#FAFAFA", borderBottom: "2px solid #F3F4F6" }}>
              <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">วันที่สั่งซื้อ</th>
              <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">หมายเลขคำสั่งซื้อ</th>
              <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">บริการขนส่ง</th>
              <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">สถานะ</th>
              <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-3xl">📭</div>
                    <p className="font-semibold text-gray-400">ไม่พบข้อมูล</p>
                    <p className="text-xs text-gray-300">ลองอัปโหลดไฟล์ หรือเปลี่ยนคำค้นหาใหม่</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredData.map((item, index) => (
                <tr key={item.id}
                  className="group transition-colors duration-150"
                  style={{ background: index % 2 === 0 ? "white" : "#FAFBFC" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#FFF7ED"}
                  onMouseLeave={e => e.currentTarget.style.background = index % 2 === 0 ? "white" : "#FAFBFC"}>
                  <td className="px-6 py-4 text-gray-500 text-sm">{item.orderDate}</td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-gray-900 font-mono text-sm tracking-wide">{item.orderId}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-blue-600 text-sm">{item.shippingOption}</span>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  
                  {/* 👇 แก้ไขคอลัมน์จัดการ: เพิ่มปุ่มดูใบเสร็จคู่กับปุ่มลบ 👇 */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedOrder(item)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                        title="ดูใบกำกับภาษีอย่างย่อ">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleDeleteRow(item.id)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 text-gray-300 hover:text-red-500 hover:bg-red-50"
                        title="ลบข้อมูลนี้">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                  {/* 👆 --------------------------------------- 👆 */}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {filteredData.length > 0 && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <p className="text-xs text-gray-400">แสดง {filteredData.length} จาก {taxDataLength} รายการ</p>
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} className="text-xs text-orange-500 hover:text-orange-600 font-medium">
              ล้างการค้นหา ✕
            </button>
          )}
        </div>
      )}

      {/* 👇 แทรก Component ใบเสร็จไว้ล่างสุด 👇 */}
      <ReceiptModal 
        isOpen={!!selectedOrder} 
        onClose={() => setSelectedOrder(null)} 
        order={selectedOrder} 
      />

    </div>
  );
};

export default OrdersTable;