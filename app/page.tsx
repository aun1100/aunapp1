import { redirect } from "next/navigation";
import FitFlowClient from "./fitflow-client";
import { getServerAuthSession } from "./server";

export default async function HomePage() {
  const session = await getServerAuthSession();

  if (!session.isAuthenticated) {
    redirect("/login");
  }

  return <FitFlowClient />;
}
