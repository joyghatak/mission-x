"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function read(formData: FormData, key: string) {
  const item = formData.get(key);
  return typeof item === "string" ? item.trim() : "";
}

export async function requestPhoneOtpAction(formData: FormData) {
  const phone = read(formData, "phone");
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) redirect("/account/phone?error=phone-format");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Faccount%2Fphone");

  const { error } = await supabase.auth.updateUser({ phone });
  if (error) {
    const code = error.message.toLowerCase().includes("phone provider")
      ? "provider"
      : "send";
    redirect("/account/phone?error=" + code);
  }

  redirect("/account/phone?sent=1");
}

export async function verifyPhoneOtpAction(formData: FormData) {
  const phone = read(formData, "phone");
  const token = read(formData, "token");
  if (!/^\+[1-9]\d{7,14}$/.test(phone) || !/^\d{6,8}$/.test(token)) {
    redirect("/account/phone?error=otp-format");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Faccount%2Fphone");

  const { error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: "phone_change",
  });

  if (error) redirect("/account/phone?error=otp-invalid");

  revalidatePath("/", "layout");
  revalidatePath("/account");
  revalidatePath("/owner");
  redirect("/account/phone?verified=1");
}
