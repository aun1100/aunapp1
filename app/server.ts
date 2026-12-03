import { cookies } from "next/headers";

// ตรวจสอบสถานะการล็อกอินฝั่ง Server
export async function getServerAuthSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("fitflow_token");
  
  if (!token) {
    return { isAuthenticated: false, user: null };
  }

  return {
    isAuthenticated: true,
    user: { email: "user@fitflow.com", name: "ณภัทร เกิดทวี" },
  };
}