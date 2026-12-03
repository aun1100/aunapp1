"use client";

export interface UserSession {
  email: string;
  name: string;
}

export function clientLogin(email: string, password: string): { success: boolean; message?: string } {
  if (!email || !email.includes("@")) {
    return { success: false, message: "กรุณากรอกอีเมลให้ถูกต้อง" };
  }
  if (!password || password.length < 4) {
    return { success: false, message: "กรุณากรอกรหัสผ่านอย่างน้อย 4 ตัวอักษร" };
  }

  const userData: UserSession = {
    email,
    name: email.split("@")[0],
  };

  document.cookie = `fitflow_token=logged_in_${Date.now()}; path=/; max-age=86400; SameSite=Lax`;
  localStorage.setItem("fitflow_user", JSON.stringify(userData));

  return { success: true };
}

export function clientLogout() {
  document.cookie = "fitflow_token=; path=/; max-age=0; SameSite=Lax";
  localStorage.removeItem("fitflow_user");
  window.location.href = "/login";
}