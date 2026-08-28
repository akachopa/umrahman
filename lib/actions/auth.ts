"use server";

import { destroySession, login } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function loginAction(_: { error?: string } | null, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email dan password wajib diisi." };
  const res = await login(email, password);
  if ("error" in res && res.error) return { error: res.error };
  if (res.role === "super_admin") redirect("/super");
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
