export async function clientLogin(email: string): Promise<{ success: boolean; message?: string }> {
  // จำลองการตรวจสอบข้อมูลล็อกอิน (สามารถเปลี่ยนเป็นเรียก API จริงได้ที่นี่)
  if (email && email.includes("@")) {
    // บันทึก Cookie ฝั่งไคลเอนต์จำลอง
    document.cookie = "fitflow_token=active_session_token_123; path=/; max-age=86400";
    return { success: true };
  }
  return { success: false, message: "กรุณากรอกอีเมลให้ถูกต้อง" };
}

export function clientLogout() {
  // ลบ Cookie ออก
  document.cookie = "fitflow_token=; path=/; max-age=0";
  window.location.href = "/login";
}