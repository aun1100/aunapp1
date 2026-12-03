"use client";

import { loginUser, logoutUser } from "./actions/auth";

export function clientLogin(username: string, password: string) {
  return loginUser(username, password);
}

export async function clientLogout() {
  await logoutUser();
}
