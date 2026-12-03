import { cookies } from "next/headers";

export async function getServerAuthSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("fitflow_token");

  if (!token?.value) {
    return { isAuthenticated: false, user: null };
  }

  return {
    isAuthenticated: true,
    user: { email: "member@fitflow.com", name: "FITFLOW Member" },
  };
}