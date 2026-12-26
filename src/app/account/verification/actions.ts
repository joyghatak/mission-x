"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitStudentVerificationAction(formData: FormData) {
  const institutionValue = formData.get("institution_id");
  const fileValue = formData.get("proof");
  const institutionId = typeof institutionValue === "string" ? institutionValue.trim() : "";

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(institutionId)) {
    redirect("/account/verification?error=institution");
  }

  if (!(fileValue instanceof File) || fileValue.size < 1 || fileValue.size > 10 * 1024 * 1024) {
    redirect("/account/verification?error=file");
  }

  const extensionByType: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "application/pdf": "pdf",
  };
  const extension = extensionByType[fileValue.type];
  if (!extension) redirect("/account/verification?error=file");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Faccount%2Fverification");

  const roles = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  if (roles.error || !roles.data?.some((row) => row.role === "student")) redirect("/account");

  const institution = await supabase.from("institutions").select("id").eq("id", institutionId).eq("is_active", true).maybeSingle();
  if (institution.error || !institution.data) redirect("/account/verification?error=institution");

  const fileName = crypto.randomUUID() + "." + extension;
  const path = user.id + "/" + fileName;
  const upload = await supabase.storage.from("student-verification-proofs").upload(path, fileValue, {
    contentType: fileValue.type,
    upsert: false,
  });
  if (upload.error) redirect("/account/verification?error=upload");

  const insert = await supabase.from("student_verification_requests").insert({
    user_id: user.id,
    institution_id: institutionId,
    proof_object_path: path,
  });

  if (insert.error) {
    await supabase.storage.from("student-verification-proofs").remove([path]);
    const code = insert.error.message.toLowerCase().includes("duplicate")
      ? "pending"
      : "save";
    redirect("/account/verification?error=" + code);
  }

  revalidatePath("/account");
  revalidatePath("/account/verification");
  revalidatePath("/admin/review");
  redirect("/account/verification?sent=1");
}
