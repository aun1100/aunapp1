import { redirect } from "next/navigation";
import { getServerAuthSession } from "../server";
import RegisterForm from "./register-form";

export default async function RegisterPage() {
  const session = await getServerAuthSession();

  if (session.isAuthenticated && session.user) {
    redirect("/");
  }

  return <RegisterForm />;
}
