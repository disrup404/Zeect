import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") redirect("/account");
  return children;
}
