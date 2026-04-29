import { useState } from "react";

export default function FileUpload() {
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);

    // 💡 ดึงค่าตัวแปรจากไฟล์ .env
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    // เตรียมข้อมูลส่งเข้า Cloudinary
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset); // ใช้ตัวแปรแทนการระบุชื่อตรงๆ

    try {
      // 💡 ใช้เครื่องหมาย Backtick ( ` ) เพื่อแทรกตัวแปร cloudName เข้าไปในลิงก์
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      
      // ได้ URL รูปกลับมาแล้ว!
      setImageUrl(data.secure_url);
      console.log("อัปโหลดสำเร็จ! URL:", data.secure_url);
      
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("อัปโหลดไม่สำเร็จ ลองใหม่อีกครั้งครับ");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100 mt-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">อัปโหลดใบเสร็จ (Cloudinary)</h3>
      
      <div className="flex flex-col items-center justify-center w-full">
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-orange-300 border-dashed rounded-lg cursor-pointer bg-orange-50 hover:bg-orange-100 transition">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <svg className="w-8 h-8 mb-3 text-orange-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
            </svg>
            <p className="mb-2 text-sm text-gray-500 font-semibold">
              {uploading ? "กำลังอัปโหลด..." : "คลิกเพื่ออัปโหลดรูปภาพ"}
            </p>
          </div>
          <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={uploading} />
        </label>
      </div>

      {/* แสดงรูปที่อัปโหลดเสร็จแล้ว */}
      {imageUrl && (
        <div className="mt-4 p-4 border border-green-200 bg-green-50 rounded-lg">
          <p className="text-green-600 font-semibold mb-2">✅ อัปโหลดสำเร็จ!</p>
          <img src={imageUrl} alt="Uploaded Receipt" className="w-full max-h-48 object-contain rounded" />
          <a href={imageUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-500 underline mt-2 block break-all">
            ดูรูปขนาดเต็มคลิก
          </a>
        </div>
      )}
    </div>
  );
}