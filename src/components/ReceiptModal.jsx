// src/components/ReceiptModal.jsx
import { useState } from 'react';
import { formatCurrency } from '../utils/taxCalculator';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function ReceiptModal({ isOpen, onClose, order }) {
  const [uploading, setUploading] = useState(false);

  if (!isOpen || !order) return null;

  // คำนวณ VAT เฉพาะออร์เดอร์นี้
  const netSales = parseFloat(order["ราคาขายสุทธิ"]?.toString().replace(/,/g, '') || 0);
  const vat = (netSales * 7) / 107;
  const beforeVat = netSales - vat;

  const isCancelled = order.status === "ยกเลิกแล้ว" || order["สถานะการสั่งซื้อ"] === "ยกเลิกแล้ว";
  const isPreviewMode = order.id.toString().includes("preview");

  // 🚀 ฟังก์ชันอัปโหลดรูป
  const handleAttachFile = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);

    // 💡 ดึงค่าตัวแปรจากไฟล์ .env
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset); // ใช้ตัวแปร

    try {
      // 💡 ใช้เครื่องหมาย Backtick ( ` ) แทรกตัวแปร cloudName
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      
      const data = await response.json();
      const imageUrl = data.secure_url;

      // อัปเดต Firebase
      const orderRef = doc(db, "orders", order.id);
      await updateDoc(orderRef, { attachedReceiptUrl: imageUrl });

      // อัปเดตหน้าจอทันที
      order.attachedReceiptUrl = imageUrl;
      alert("✅ แนบเอกสารสำเร็จ!");

    } catch (error) {
      console.error(error);
      alert("❌ อัปโหลดไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setUploading(false);
    }
  };

  // 🗑️ ฟังก์ชันลบรูปที่แนบผิด
  const handleRemoveAttachment = async () => {
    if (!window.confirm("คุณต้องการลบรูปเอกสารที่แนบไว้นี้ ใช่หรือไม่?")) return;
    
    setUploading(true);
    try {
      const orderRef = doc(db, "orders", order.id);
      // สั่งเคลียร์ค่าลิงก์ใน Firebase ให้เป็นค่าว่าง (null)
      await updateDoc(orderRef, { attachedReceiptUrl: null });
      
      // อัปเดตหน้าจอทันที
      order.attachedReceiptUrl = null;
      alert("🗑️ ลบรูปภาพสำเร็จ สามารถแนบรูปใหม่ได้เลยครับ");
    } catch (error) {
      console.error("Error removing:", error);
      alert("❌ ลบรูปภาพไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in overflow-hidden max-h-[90vh] overflow-y-auto">
        
        {isCancelled && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <div className="border-[6px] border-red-500 text-red-500 opacity-20 transform -rotate-45 text-5xl font-black px-6 py-2 tracking-widest rounded-2xl select-none">
              CANCELLED
            </div>
          </div>
        )}
        
        <div className="relative z-10">
          
          <button onClick={onClose} className="absolute -top-2 -right-2 text-gray-400 hover:text-red-500 transition bg-white/80 rounded-full p-1 backdrop-blur-sm">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="text-center mb-6 border-b border-dashed border-gray-300 pb-5">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${isCancelled ? 'bg-red-50' : 'bg-orange-100'}`}>
              <span className="text-2xl">{isCancelled ? '❌' : '🧾'}</span>
            </div>
            <h2 className={`text-xl font-bold ${isCancelled ? 'text-red-600' : 'text-gray-800'}`}>
              {isCancelled ? 'ใบกำกับภาษี (ยกเลิกแล้ว)' : 'ใบกำกับภาษีอย่างย่อ'}
            </h2>
            <p className="text-sm text-gray-500">Shopee Tax Management</p>
          </div>

          <div className="space-y-3 text-sm text-gray-600 mb-6">
            <div className="flex justify-between items-center">
              <span>หมายเลขคำสั่งซื้อ:</span>
              <span className="font-semibold text-gray-900 bg-gray-100 px-2 py-1 rounded">{order.orderId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>วันที่สั่งซื้อ:</span>
              <span>{order.orderDate}</span>
            </div>
          </div>

          <div className={`p-5 rounded-xl border space-y-3 text-sm ${isCancelled ? 'bg-red-50/50 border-red-100' : 'bg-gray-50 border-gray-100'}`}>
            <div className="flex justify-between items-center text-gray-500">
              <span>มูลค่าสินค้า (ก่อน VAT):</span>
              <span className={isCancelled ? 'line-through text-red-400' : ''}>฿{formatCurrency(beforeVat)}</span>
            </div>
            <div className="flex justify-between items-center text-blue-600 font-medium">
              <span>ภาษีมูลค่าเพิ่ม (VAT 7%):</span>
              <span className={isCancelled ? 'line-through text-red-400' : ''}>฿{formatCurrency(vat)}</span>
            </div>
            <div className="pt-3 mt-2 border-t border-gray-200 flex justify-between items-center">
              <span className="text-base font-bold text-gray-800">ยอดชำระสุทธิ:</span>
              <span className={`text-xl font-extrabold ${isCancelled ? 'text-red-500' : 'text-orange-600'}`}>
                ฿{formatCurrency(netSales)}
              </span>
            </div>
          </div>

          {/* โซนเอกสารแนบ (มีปุ่มลบแล้ว!) */}
          {order.attachedReceiptUrl ? (
            <div className="mt-6 border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm font-semibold text-gray-700">📎 เอกสารที่แนบไว้:</p>
                {/* 👇 ปุ่มลบรูป 👇 */}
                <button 
                  onClick={handleRemoveAttachment}
                  disabled={uploading}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold px-2 py-1 bg-red-50 rounded transition"
                >
                  {uploading ? "กำลังลบ..." : "🗑️ เปลี่ยนรูป"}
                </button>
              </div>
              <a href={order.attachedReceiptUrl} target="_blank" rel="noreferrer">
                <img src={order.attachedReceiptUrl} alt="Attached Receipt" className="w-full h-32 object-cover rounded-lg border border-gray-200 hover:opacity-80 transition cursor-zoom-in" />
              </a>
            </div>
          ) : (
            !isCancelled && !isPreviewMode && (
              <div className="mt-6 border-t border-gray-200 pt-4 text-center">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-600 rounded-xl text-sm font-semibold hover:bg-orange-100 transition shadow-sm">
                  {uploading ? "⏳ กำลังบันทึก..." : "📎 แนบรูปเอกสารอ้างอิง"}
                  <input type="file" className="hidden" accept="image/*" onChange={handleAttachFile} disabled={uploading} />
                </label>
              </div>
            )
          )}

          <div className="mt-8 text-center text-xs text-gray-400 font-medium">
            <p className={isCancelled ? 'text-red-500' : ''}>
              {isCancelled ? '⚠️ เอกสารนี้ถูกยกเลิก ไม่สามารถนำไปใช้เป็นหลักฐานได้' : 'เอกสารนี้ออกโดยระบบอัตโนมัติ ไม่ต้องมีลายเซ็น'}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}