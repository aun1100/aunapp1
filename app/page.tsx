"use client";

import React, { useState } from "react";
import { clientLogin } from "../../lib/client";

export default function LoginPage() {
  const [email, setEmail] = useState("demo@fitflow.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const result = clientLogin(email, password);
    if (result.success) {
      // ใช้ window.location.href เพื่อให้ Middleware อ่าน Cookie ใหม่ได้ทันที 100%
      window.location.href = "/";
    } else {
      setError(result.message || "เข้าสู่ระบบไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-[400px] bg-white rounded-[32px] p-8 shadow-xl border border-slate-100">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-[#0d5c91] text-white px-3 py-2 rounded-2xl font-black text-lg mb-2">
            FF
          </div>
          <h1 className="text-2xl font-black text-[#0d5c91]">FITFLOW</h1>
          <p className="text-xs text-slate-500 mt-1">เข้าสู่ระบบเพื่อเริ่มบันทึกการออกกำลังกาย</p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 text-red-600 text-xs p-3 rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700">อีเมล</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#0d5c91]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">รหัสผ่าน</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#0d5c91]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#0d5c91] text-white font-bold text-sm shadow-md active:scale-95 transition"
          >
            เข้าสู่ระบบ
          </button>
        </form>
      </div>
    </div>
  );
}