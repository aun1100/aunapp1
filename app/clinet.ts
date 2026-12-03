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

  // บันทึกทั้ง Cookie และ LocalStorage เพื่อให้ทำงานได้ทั้ง Client และ Server
  document.cookie = `fitflow_token=logged_in_${Date.now()}; path=/; max-age=86400; SameSite=Lax`;
  localStorage.setItem("fitflow_user", JSON.stringify(userData));

  return { success: true };
}

export function getClientUser(): UserSession | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("fitflow_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clientLogout() {
  document.cookie = "fitflow_token=; path=/; max-age=0; SameSite=Lax";
  localStorage.removeItem("fitflow_user");
  window.location.href = "/login";
}