// src/App.jsx
import { auth } from './firebase'; 
import { onAuthStateChanged } from 'firebase/auth';
import { useState, useEffect } from 'react';
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // เพิ่มสถานะ Loading ป้องกันจอกระพริบ

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false); // เช็กเสร็จแล้วว่าล็อกอินอยู่ไหม
    });
    return () => unsubscribe();
  }, []);

  // ระหว่างรอ Firebase เช็กสถานะ ให้โชว์หน้าจอหมุนๆ ก่อน
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">กำลังโหลด...</div>;
  }

  // ถ้าล็อกอินแล้ว ให้ไปหน้า Dashboard พร้อมส่งข้อมูล user ไปด้วย
  // ถ้ายังไม่ล็อกอิน ให้ไปหน้า Login
  return user ? <Dashboard user={user} /> : <Login />;
}

export default App;