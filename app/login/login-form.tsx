"use client";

import { FormEvent, useState } from "react";
import { clientLogin } from "../client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = clientLogin(email, password);

    if (!result.success) {
      setError(result.message ?? "เข้าสู่ระบบไม่สำเร็จ");
      return;
    }

    window.location.assign("/");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-6 shadow-lg"
      >
        <div className="text-center">
          <p className="text-sm font-black tracking-widest text-[#0d5c91]">FITFLOW</p>
          <h1 className="mt-2 text-xl font-bold text-slate-900">เข้าสู่ระบบ</h1>
        </div>

        <label className="block space-y-1 text-sm font-medium text-slate-700">
          อีเมล
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-[#0d5c91]"
          />
        </label>

        <label className="block space-y-1 text-sm font-medium text-slate-700">
          รหัสผ่าน
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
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
          className="w-full rounded-xl bg-[#0d5c91] py-2.5 font-bold text-white hover:bg-[#094b78]"
        >
          เข้าสู่ระบบ
        </button>
      </form>
    </main>
  );
}
