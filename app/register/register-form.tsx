"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { clientRegister } from "../client";

export default function RegisterForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await clientRegister(username, password);
      if (!result.success) {
        setError(result.message);
        return;
      }

      window.location.assign("/");
    } catch (submitError) {
      console.error("Registration request failed:", submitError);
      setError("สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-6 shadow-lg"
      >
        <div className="text-center">
          <p className="text-sm font-black tracking-widest text-[#0d5c91]">FITFLOW</p>
          <h1 className="mt-2 text-xl font-bold text-slate-900">สมัครสมาชิก</h1>
        </div>

        <label className="block space-y-1 text-sm font-medium text-slate-700">
          ชื่อผู้ใช้
          <input
            type="text"
            autoComplete="username"
            minLength={2}
            maxLength={40}
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-[#0d5c91]"
          />
        </label>

        <label className="block space-y-1 text-sm font-medium text-slate-700">
          รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-[#0d5c91]"
          />
        </label>

        <label className="block space-y-1 text-sm font-medium text-slate-700">
          ยืนยันรหัสผ่าน
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-[#0d5c91]"
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#0d5c91] py-2.5 font-bold text-white hover:bg-[#094b78] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
        </button>

        <p className="text-center text-sm text-slate-600">
          มีบัญชีแล้ว?{" "}
          <Link href="/login" className="font-semibold text-[#0d5c91] hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </form>
    </main>
  );
}
