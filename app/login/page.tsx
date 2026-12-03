import { redirect } from "next/navigation";
import LoginForm from "./login-form";
import { getServerAuthSession } from "../server";

export default async function LoginPage() {
  const session = await getServerAuthSession();

  if (session.isAuthenticated && session.user) {
    redirect("/");
  }

  return <LoginForm />;
}
