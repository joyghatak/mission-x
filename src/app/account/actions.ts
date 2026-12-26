"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function updateAccountProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Faccount");

  const displayNameValue = formData.get("display_name");
  const institutionValue = formData.get("institution_id");
  const displayName = typeof displayNameValue === "string" ? displayNameValue.trim() : "";
  const institutionId = typeof institutionValue === "string" ? institutionValue.trim() : "";

  if (displayName.length < 2 || displayName.length > 80) {
    redirect("/account?error=invalid-profile");
  }

  if (institutionId && !uuidPattern.test(institutionId)) {
    redirect("/account?error=invalid-institution");
  }

  if (institutionId) {
    const { data: institution, error: institutionError } = await supabase
      .from("institutions")
      .select("id")
      .eq("id", institutionId)
      .eq("is_active", true)
      .maybeSingle();

    if (institutionError || !institution) {
      redirect("/account?error=invalid-institution");
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName, institution_id: institutionId || null })
    .eq("id", user.id);

  if (error) redirect("/account?error=save-failed");

  revalidatePath("/", "layout");
  redirect("/account?saved=1");
}
