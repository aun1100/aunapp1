"use server";

import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_LIFETIME_SECONDS,
} from "../server";

export type LoginResult =
  | { success: true }
  | { success: false; message: string };

function passwordsMatch(candidate: string, stored: string) {
  const candidateBytes = Buffer.from(candidate);
  const storedBytes = Buffer.from(stored);
  return (
    candidateBytes.length === storedBytes.length &&
    timingSafeEqual(candidateBytes, storedBytes)
  );
}

export async function loginUser(username: string, password: string): Promise<LoginResult> {
  const normalizedUsername = username.trim();
  if (!normalizedUsername || !password) {
    return { success: false, message: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const jwtSecret = process.env.JWT_SECRET_KEY;
  if (!supabaseUrl || !serviceRoleKey || !jwtSecret) {
    const missingConfig = [
      !supabaseUrl && "SUPABASE_URL",
      !serviceRoleKey && "SUPABASE_SERVICE_ROLE_KEY",
      !jwtSecret && "JWT_SECRET_KEY",
    ].filter((key): key is string => Boolean(key));
    return {
      success: false,
      message: `กรุณาตั้งค่า ${missingConfig.join(", ")} ใน .env.local ที่ root โปรเจกต์ แล้ว restart server`,
    };
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase
    .from("tbluser")
    .select("id, username, password")
    .eq("username", normalizedUsername)
    .maybeSingle();

  if (error) {
    console.error("Supabase tbluser lookup failed:", error.message);
    return { success: false, message: "ตรวจสอบข้อมูลผู้ใช้ไม่สำเร็จ กรุณาลองใหม่" };
  }

  if (
    !data ||
    typeof data.username !== "string" ||
    typeof data.password !== "string" ||
    !passwordsMatch(password, data.password)
  ) {
    return { success: false, message: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    createSessionToken({ id: String(data.id), name: data.username }),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_LIFETIME_SECONDS,
    },
  );

  return { success: true };
}

export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
