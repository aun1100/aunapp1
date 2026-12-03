"use server";

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { promisify } from "node:util";
import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_LIFETIME_SECONDS,
} from "../server";

export type LoginResult =
  | { success: true }
  | { success: false; message: string };

const scrypt = promisify(scryptCallback);

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derivedKey = await scrypt(password, salt, 64) as Buffer;
  return `scrypt:${salt.toString("hex")}:${derivedKey.toString("hex")}`;
}

async function passwordsMatch(candidate: string, stored: string) {
  if (!stored.startsWith("scrypt:")) {
    const candidateBytes = Buffer.from(candidate);
    const storedBytes = Buffer.from(stored);
    return (
      candidateBytes.length === storedBytes.length &&
      timingSafeEqual(candidateBytes, storedBytes)
    );
  }

  const [, saltHex, keyHex, extra] = stored.split(":");
  if (
    !saltHex ||
    !keyHex ||
    extra ||
    !/^[a-f0-9]{32}$/i.test(saltHex) ||
    !/^[a-f0-9]{128}$/i.test(keyHex)
  ) {
    return false;
  }

  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await scrypt(candidate, Buffer.from(saltHex, "hex"), expectedKey.length) as Buffer;
  return timingSafeEqual(actualKey, expectedKey);
}

type SupabaseConfig =
  | { url: string; serviceRoleKey: string }
  | { error: string };

function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceRoleKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const jwtSecret = process.env.JWT_SECRET_KEY;
  if (
    serviceRoleKey &&
    (serviceRoleKey === process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      serviceRoleKey.startsWith("sb_publishable_"))
  ) {
    return {
      error:
        "SUPABASE_SECRET_KEY ต้องเป็น Secret API key จาก Supabase ไม่ใช่ Publishable key",
    };
  }

  const isPlaceholder = (value: string | undefined) =>
    !value || /your[-_ ]|<[^>]*>|placeholder|change.?me|replace.?me/i.test(value);
  const missingConfig = [
    isPlaceholder(url) && "SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL",
    isPlaceholder(serviceRoleKey) &&
      "SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY (server-only secret key)",
    (isPlaceholder(jwtSecret) || (jwtSecret?.length ?? 0) < 32) && "JWT_SECRET_KEY (at least 32 characters)",
  ].filter((key): key is string => Boolean(key));

  if (missingConfig.length > 0) {
    return {
      error: `กรุณาตั้งค่า ${missingConfig.join(", ")} ใน .env.local ที่ root โปรเจกต์ แล้ว restart server`,
    };
  }

  return { url: url!, serviceRoleKey: serviceRoleKey! };
}

function createSupabaseAdminClient(url: string, serviceRoleKey: string) {
  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function createUserSession(id: string, username: string) {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    createSessionToken({ id, name: username }),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_LIFETIME_SECONDS,
    },
  );
}

export async function registerUser(
  username: string,
  password: string,
): Promise<LoginResult> {
  const normalizedUsername = username.trim();
  if (normalizedUsername.length < 2 || normalizedUsername.length > 40) {
    return { success: false, message: "ชื่อผู้ใช้ต้องมีความยาว 2-40 ตัวอักษร" };
  }
  if (password.length < 8) {
    return { success: false, message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" };
  }

  const config = getSupabaseConfig();
  if ("error" in config) {
    return { success: false, message: config.error };
  }

  const supabase = createSupabaseAdminClient(config.url, config.serviceRoleKey);
  const { data: existingUser, error: lookupError } = await supabase
    .from("tbluser")
    .select("id")
    .eq("username", normalizedUsername)
    .maybeSingle();

  if (lookupError) {
    console.error("Supabase tbluser registration lookup failed:", lookupError.message);
    if (lookupError.code === "42501") {
      return {
        success: false,
        message:
          "Supabase ยังไม่มีสิทธิ์อ่านตาราง tbluser ให้รันไฟล์ supabase/grant-tbluser-access.sql ใน Supabase SQL Editor",
      };
    }
    return { success: false, message: "ตรวจสอบชื่อผู้ใช้ไม่สำเร็จ กรุณาลองใหม่" };
  }
  if (existingUser) {
    return { success: false, message: "ชื่อผู้ใช้นี้มีคนใช้แล้ว" };
  }

  const { data, error } = await supabase
    .from("tbluser")
    .insert({ username: normalizedUsername, password: await hashPassword(password) })
    .select("id, username")
    .single();

  if (error || !data) {
    console.error("Supabase tbluser registration failed:", error?.message ?? "No user returned");
    if (error?.code === "42501") {
      return {
        success: false,
        message:
          "Supabase ยังไม่มีสิทธิ์เขียนตาราง tbluser ให้รันไฟล์ supabase/grant-tbluser-access.sql ใน Supabase SQL Editor",
      };
    }
    if (error?.code === "23505") {
      return { success: false, message: "ชื่อผู้ใช้นี้มีคนใช้แล้ว" };
    }
    return { success: false, message: "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่" };
  }

  await createUserSession(String(data.id), data.username);
  return { success: true };
}

export async function loginUser(username: string, password: string): Promise<LoginResult> {
  const normalizedUsername = username.trim();
  if (!normalizedUsername || !password) {
    return { success: false, message: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" };
  }

  const config = getSupabaseConfig();
  if ("error" in config) {
    return { success: false, message: config.error };
  }

  const supabase = createSupabaseAdminClient(config.url, config.serviceRoleKey);
  const { data, error } = await supabase
    .from("tbluser")
    .select("id, username, password")
    .eq("username", normalizedUsername)
    .maybeSingle();

  if (error) {
    console.error("Supabase tbluser lookup failed:", error.message);
    if (error.code === "42501") {
      return {
        success: false,
        message:
          "Supabase ยังไม่มีสิทธิ์อ่านตาราง tbluser ให้รันไฟล์ supabase/grant-tbluser-access.sql ใน Supabase SQL Editor",
      };
    }
    return { success: false, message: "ตรวจสอบข้อมูลผู้ใช้ไม่สำเร็จ กรุณาลองใหม่" };
  }

  if (
    !data ||
    typeof data.username !== "string" ||
    typeof data.password !== "string" ||
    !(await passwordsMatch(password, data.password))
  ) {
    return { success: false, message: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" };
  }

  await createUserSession(String(data.id), data.username);
  return { success: true };
}

export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
