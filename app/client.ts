"use client";

import { loginUser, logoutUser, registerUser } from "./actions/auth";

export function clientLogin(username: string, password: string) {
  return loginUser(username, password);
}

export function clientRegister(username: string, password: string) {
  return registerUser(username, password);
}

export async function clientLogout() {
  await logoutUser();
}
