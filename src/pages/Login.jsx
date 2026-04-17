// src/Login.jsx
import { auth, provider } from '../firebase';
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { useState } from 'react';

const Login = () => {
  // สร้าง State เพื่อสลับหน้าจอ (Login หรือ Register) และเก็บค่าที่พิมพ์
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 1. ฟังก์ชัน ล็อกอินด้วย Google (ของเดิม)
  const handleGoogleLogin = async () => {
    try { await signInWithPopup(auth, provider); } 
    catch (error) { console.error("ล็อกอิน Google ไม่สำเร็จ:", error.message); }
  };

  // 2. ฟังก์ชัน สมัครสมาชิก / เข้าสู่ระบบ ด้วย Email
  const handleEmailAuth = async (e) => {
    e.preventDefault(); // ป้องกันเว็บรีเฟรชตอนกดปุ่ม
    if (!email || !password) {
      alert("กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน");
      return;
    }

    try {
      if (isRegistering) {
        // โหมดสมัครสมาชิก
        await createUserWithEmailAndPassword(auth, email, password);
        alert("🎉 สมัครสมาชิกสำเร็จ! ระบบได้ทำการเข้าสู่ระบบให้คุณแล้ว");
      } else {
        // โหมดเข้าสู่ระบบ
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error) {
      console.error("Auth Error:", error);
      if (error.code === 'auth/email-already-in-use') alert("❌ อีเมลนี้มีผู้ใช้งานแล้ว");
      else if (error.code === 'auth/wrong-password') alert("❌ รหัสผ่านไม่ถูกต้อง");
      else if (error.code === 'auth/user-not-found') alert("❌ ไม่พบข้อมูลผู้ใช้งานนี้");
      else if (error.code === 'auth/weak-password') alert("❌ รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      else alert("❌ เกิดข้อผิดพลาด: " + error.message);
    }
  };

  // 3. ฟังก์ชัน ลืมรหัสผ่าน
  const handleForgotPassword = async () => {
    if (!email) {
      alert("⚠️ กรุณากรอก 'อีเมล' ในช่องด้านบนก่อน แล้วค่อยกดปุ่มลืมรหัสผ่านครับ");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      alert(`✅ ระบบได้ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปที่อีเมล: ${email} แล้วครับ กรุณาตรวจสอบกล่องข้อความของคุณ`);
    } catch (error) {
      console.error("Reset Password Error:", error);
      alert("❌ ไม่สามารถส่งอีเมลรีเซ็ตได้ กรุณาตรวจสอบอีเมลอีกครั้ง");
    }
  };

  return (
    <div style={{ fontFamily: "'Sarabun', sans-serif" }} className="flex min-h-screen">
      
      {/* ===== LEFT PANEL (สวยๆ เหมือนเดิมเป๊ะ) ===== */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden flex-col items-center justify-center"
        style={{ background: "linear-gradient(135deg, #FF6B35 0%, #EE4D2D 40%, #C0392B 100%)" }}>
        <div className="absolute top-[-80px] left-[-80px] w-72 h-72 rounded-full opacity-20" style={{ background: "rgba(255,255,255,0.3)" }} />
        <div className="absolute bottom-[-60px] right-[-60px] w-96 h-96 rounded-full opacity-10" style={{ background: "rgba(255,255,255,0.4)" }} />
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        
        <div className="relative z-10 text-center px-16 max-w-lg">
          <div className="inline-flex items-center gap-3 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl px-6 py-3 mb-10 border border-white border-opacity-30">
            <img src="https://upload.wikimedia.org/wikipedia/commons/f/fe/Shopee.svg" alt="Shopee" className="h-8 w-auto" style={{ filter: "brightness(0) invert(1)" }} />
            <span className="text-white font-bold text-lg tracking-wide">Shopee Tax</span>
          </div>
          <div className="relative mb-10">
            <div className="absolute inset-0 rounded-3xl blur-2xl opacity-30" style={{ background: "rgba(0,0,0,0.3)", transform: "translate(8px, 12px)" }} />
            <img src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=700&q=80" alt="Accounting" className="relative w-full rounded-3xl shadow-2xl" style={{ height: "280px", objectFit: "cover", objectPosition: "center" }} />
            <div className="absolute -bottom-5 -left-5 bg-white rounded-2xl shadow-xl px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: "linear-gradient(135deg, #FF6B35, #EE4D2D)" }}>📦</div>
              <div><p className="text-xs text-gray-400 font-medium">คำสั่งซื้อวันนี้</p><p className="text-lg font-extrabold text-gray-800">1,248</p></div>
            </div>
            <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: "linear-gradient(135deg, #00C49F, #00897B)" }}>📊</div>
              <div><p className="text-xs text-gray-400 font-medium">รายได้เดือนนี้</p><p className="text-lg font-extrabold text-gray-800">฿84,500</p></div>
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">ระบบรายงานภาษี<br /><span className="text-yellow-300">อัจฉริยะ</span> สำหรับ Shopee</h1>
          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {["📋 นำเข้า CSV", "📈 วิเคราะห์ยอดขาย", "🔒 ปลอดภัย 100%"].map(f => <span key={f} className="bg-white bg-opacity-20 text-white text-sm px-4 py-1.5 rounded-full border border-white border-opacity-30 backdrop-blur-sm">{f}</span>)}
          </div>
        </div>
      </div>

      {/* ===== RIGHT PANEL (โซน Login ใหม่) ===== */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">

          <div className="lg:hidden text-center mb-10">
            <img src="https://upload.wikimedia.org/wikipedia/commons/f/fe/Shopee.svg" alt="Shopee" className="w-16 mx-auto mb-3" />
            <h1 className="text-2xl font-extrabold text-gray-800">ระบบรายงานภาษี Shopee</h1>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-10" style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.08)" }}>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center shadow-lg" style={{ background: "linear-gradient(135deg, #FF6B35, #EE4D2D)" }}>
                <span className="text-2xl">🏪</span>
              </div>
              <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
                {isRegistering ? "สร้างบัญชีใหม่" : "ยินดีต้อนรับ"}
              </h2>
              <p className="text-gray-500 text-sm">
                {isRegistering ? "กรอกข้อมูลด้านล่างเพื่อสมัครสมาชิก" : "เข้าสู่ระบบเพื่อจัดการข้อมูลภาษีของคุณ"}
              </p>
            </div>

            {/* 🔥 ฟอร์มกรอก Email / Password */}
            <form onSubmit={handleEmailAuth} className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">อีเมล (Email)</label>
                <input 
                  type="email" 
                  required
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">รหัสผ่าน (Password)</label>
                <input 
                  type="password" 
                  required
                  placeholder="ความยาวอย่างน้อย 6 ตัวอักษร"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {/* ปุ่มลืมรหัสผ่าน (แสดงเฉพาะหน้า Login) */}
              {!isRegistering && (
                <div className="text-right">
                  <button type="button" onClick={handleForgotPassword} className="text-sm text-orange-500 hover:text-orange-600 font-semibold">
                    ลืมรหัสผ่านใช่หรือไม่?
                  </button>
                </div>
              )}

              <button type="submit" className="w-full py-3.5 rounded-xl text-white font-bold text-base transition-all hover:shadow-lg hover:opacity-90 active:scale-[0.98]" style={{ background: "linear-gradient(135deg, #FF6B35, #EE4D2D)" }}>
                {isRegistering ? "📝 สมัครสมาชิก" : "🔐 เข้าสู่ระบบ"}
              </button>
            </form>

            {/* สลับหน้า Login <-> Register */}
            <div className="text-center mb-6">
              <span className="text-sm text-gray-500">
                {isRegistering ? "มีบัญชีอยู่แล้ว? " : "ยังไม่มีบัญชีใช่ไหม? "}
              </span>
              <button 
                onClick={() => setIsRegistering(!isRegistering)} 
                className="text-sm text-orange-500 font-bold hover:underline"
              >
                {isRegistering ? "เข้าสู่ระบบที่นี่" : "สมัครสมาชิกเลย"}
              </button>
            </div>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
              <div className="relative flex justify-center"><span className="bg-white px-4 text-xs text-gray-400 uppercase font-semibold">หรือใช้บัญชีอื่น</span></div>
            </div>

            {/* Google Button */}
            <button onClick={handleGoogleLogin} className="w-full flex items-center justify-center gap-3 py-3 px-6 rounded-xl border border-gray-200 bg-white text-gray-700 font-semibold text-sm transition-all hover:bg-gray-50 active:scale-[0.98]">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
              เข้าสู่ระบบด้วย Google
            </button>

          </div>

          <p className="text-center text-xs text-gray-400 mt-8">
            © 2026 โปรเจกต์ฝึกงานทีม 2 · ระบบรายงานภาษีและวิเคราะห์ข้อมูลร้านค้าออนไลน์
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;