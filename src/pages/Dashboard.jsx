// src/Dashboard.jsx
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';
import { collection, getDocs, addDoc, query, where, deleteDoc, doc } from 'firebase/firestore';
import { useState, useEffect, useRef } from 'react';
import Papa from 'papaparse';

import OrdersTable from "../components/OrdersTable";
import SalesCharts from "../components/SalesCharts";
import { calculateDashboardSummary, formatCurrency } from '../utils/taxCalculator';
import SummaryCards from "../components/SummaryCards";

const Dashboard = ({ user }) => {
  const [taxData, setTaxData] = useState([]);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("table");
  const fileInputRef = useRef(null);

  useEffect(() => { if (user) fetchTaxData(user.uid); }, [user]);

  const fetchTaxData = async (uid) => {
    try {
      const q = query(collection(db, "orders"), where("userId", "==", uid));
      const querySnapshot = await getDocs(q);
      setTaxData(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setIsPreviewMode(false);
    } catch (error) { console.error("ดึงข้อมูลไม่สำเร็จ:", error); }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete: function (results) {
        const formattedOrders = results.data.map((row, index) => {
          let cleanOrderId = (row["หมายเลขคำสั่งซื้อ"] || "-").replace(/[^a-zA-Z0-9]/g, '');
          return {
            ...row, // <--- 🦸‍♂️ พระเอกของเรา! สั่งให้ก๊อปปี้ข้อมูลทุกคอลัมน์ของ Shopee ติดมาด้วย
            id: `preview-${index}`,
            orderDate: row["วันที่ทำการสั่งซื้อ"] || "-", orderId: cleanOrderId,
            status: row["สถานะการสั่งซื้อ"] || "-", shippingOption: row["ตัวเลือกการจัดส่ง"] || "-"
          };
        });
        setTaxData(formattedOrders);
        setIsPreviewMode(true); setActiveTab("table");
        alert(`โหลดพรีวิวสำเร็จ ${formattedOrders.length} รายการ!`);
      }
    });
    event.target.value = null;
  };

  const handleCancelPreview = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (user) fetchTaxData(user.uid);
  };

  const handleSaveToDatabase = async () => {
    if (taxData.length === 0 || !user) return;
    if (!window.confirm(`บันทึกข้อมูลใช่ไหม?`)) return;
    try {
      for (const item of taxData) {
        const { id, ...dataToSave } = item;
        await addDoc(collection(db, "orders"), { ...dataToSave, userId: user.uid });
      }
      alert("✅ บันทึกสำเร็จ!"); fetchTaxData(user.uid);
    } catch (error) { alert("❌ บันทึกไม่สำเร็จ"); }
  };

  const handleDeleteRow = async (docId) => {
    if (isPreviewMode) return;
    if (window.confirm("ลบถาวร ใช่หรือไม่?")) {
      await deleteDoc(doc(db, "orders", docId)); fetchTaxData(user.uid);
    }
  };
  const handleDeleteAll = async () => {
    const confirmDelete = window.confirm("⚠️ คำเตือน: คุณต้องการลบข้อมูลคำสั่งซื้อ 'ทั้งหมด' ใช่หรือไม่?\nการกระทำนี้ไม่สามารถกู้คืนได้!");
    if (confirmDelete) {
      try {
        const q = query(collection(db, "orders"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);

        const deletePromises = [];
        querySnapshot.forEach((document) => {
          deletePromises.push(deleteDoc(doc(db, "orders", document.id)));
        });

        await Promise.all(deletePromises);
        alert("🗑️ ลบข้อมูลทั้งหมดเรียบร้อยแล้ว!");
        fetchTaxData(user.uid);
      } catch (error) {
        console.error("ลบข้อมูลไม่สำเร็จ:", error);
      }
    }
  };


  const handleLogout = async () => { await signOut(auth); };

  // นำข้อมูล taxData ทั้งหมดมาเข้าสูตรคำนวณ
  const summary = calculateDashboardSummary(taxData);

  const filteredData = taxData.filter((item) => {
    if (searchTerm === "") return true;
    return item.orderId.toLowerCase().includes(searchTerm.toLowerCase()) || item.orderDate.includes(searchTerm);
  });

  return (
    <div className="min-h-screen" style={{ background: "#F5F6FA", fontFamily: "'Sarabun', sans-serif" }}>

      {/* ===== TOP NAVBAR ===== */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-100"
        style={{ boxShadow: "0 2px 20px rgba(0,0,0,0.06)" }}>
        <div className="max-w-screen-xl mx-auto px-6 py-3 flex justify-between items-center">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #FF6B35, #EE4D2D)" }}>
              <span className="text-white text-sm font-bold">S</span>
            </div>
            <div>
              <h1 className="font-extrabold text-gray-900 text-sm leading-tight">ระบบรายงานภาษี Shopee</h1>
              <p className="text-xs text-gray-400">Tax Management System</p>
            </div>
          </div>

          {/* Tab Switcher — center */}
          {!isPreviewMode && taxData.length > 0 && (
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              <button
                onClick={() => setActiveTab("table")}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === "table"
                  ? "bg-white text-orange-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"}`}
              >
                <span>📋</span> ตารางข้อมูล
              </button>
              <button
                onClick={() => setActiveTab("chart")}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === "chart"
                  ? "bg-white text-orange-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"}`}
              >
                <span>📊</span> Dashboard
              </button>
            </div>
          )}

          {/* User + Logout */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              {/* 👇 ถ้าไม่มีชื่อ ให้เอาชื่ออีเมลตัดคำว่า @gmail.com ออกมาโชว์แทน 👇 */}
              <p className="text-sm font-semibold text-gray-800">
                {user.displayName || user.email.split('@')[0]}
              </p>
              <p className="text-xs text-gray-400">{user.email}</p>
            </div>

            {/* 👇 ถ้าไม่มีรูป ให้เอารูปอวตารเงาคนสีเทามาโชว์แทน 👇 */}
            <img
              src={user.photoURL || "https://cdn-icons-png.flaticon.com/512/847/847969.png"}
              alt="Avatar"
              className="w-9 h-9 rounded-full ring-2 ring-orange-200 object-cover bg-white"
            />

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
              </svg>
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="max-w-screen-xl mx-auto px-6 py-8">

        {/* แถบแจ้งเตือนโหมดพรีวิว (โชว์ตลอดถ้ายังไม่ได้กดเซฟ) */}
        {isPreviewMode && (
          <div className="mb-6 flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
            <span className="text-2xl">👁️</span>
            <div>
              <p className="font-bold text-amber-800">โหมดพรีวิว</p>
              <p className="text-sm text-amber-600">กำลังแสดงข้อมูลจากไฟล์ CSV ที่อัปโหลด ยังไม่ได้บันทึกลงฐานข้อมูล</p>
            </div>
          </div>
        )}

        {/* 🌟 โซนแท็บ: Dashboard (มีกล่อง 3 สี + กราฟ) */}
        {activeTab === "chart" && !isPreviewMode && taxData.length > 0 && (
          <>
            <SummaryCards summary={summary} />
            <SalesCharts taxData={taxData} />
          </>
        )}

        {/* 📋 โซนแท็บ: ตารางข้อมูล (มีที่อัปโหลดรูป + ตาราง) */}
        {activeTab === "table" && (
          <>
            
            <div className="mt-6"></div> {/* เว้นระยะห่างนิดนึง */}
            <OrdersTable
              filteredData={filteredData} taxDataLength={taxData.length} isPreviewMode={isPreviewMode}
              searchTerm={searchTerm} setSearchTerm={setSearchTerm} handleDeleteRow={handleDeleteRow}
              handleDeleteAll={handleDeleteAll}
              handleCancelPreview={handleCancelPreview} handleSaveToDatabase={handleSaveToDatabase}
              handleUploadClick={() => fileInputRef.current.click()} handleFileChange={handleFileChange} fileInputRef={fileInputRef}
            />
          </>
        )}

      </div>
    </div>
  );
};

export default Dashboard;