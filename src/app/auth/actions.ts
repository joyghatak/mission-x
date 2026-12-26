"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function safeNext(value: string) {
  return value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
    ? value
    : "/account";
}

export async function signInAction(formData: FormData) {
  const email = readText(formData, "email").toLowerCase();
  const passwordValue = formData.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";
  const next = safeNext(readText(formData, "next"));

  if (!email || !/^\\S+@\\S+\\.\\S+$/.test(email) || !password) {
    redirect("/auth/sign-in?error=invalid-form");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/auth/sign-in?error=invalid-credentials");

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signUpAction(formData: FormData) {
  const displayName = readText(formData, "display_name");
  const email = readText(formData, "email").toLowerCase();
  const passwordValue = formData.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";

  if (
    displayName.length < 2 ||
    displayName.length > 80 ||
    !/^\\S+@\\S+\\.\\S+$/.test(email) ||
    password.length < 8
  ) {
    redirect("/auth/sign-up?error=invalid-form");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });

  if (error) redirect("/auth/sign-up?error=signup-failed");

  revalidatePath("/", "layout");
  if (data.session) redirect("/account");
  redirect("/auth/sign-up?message=check-email");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
