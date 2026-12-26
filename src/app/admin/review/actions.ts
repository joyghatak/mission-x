"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function read(formData: FormData, key: string) {
  const item = formData.get(key);
  return typeof item === "string" ? item.trim() : "";
}

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Fadmin%2Freview");
  const roles = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  if (roles.error || !roles.data?.some((row) => row.role === "admin")) redirect("/");
  return supabase;
}

export async function reviewStudentVerificationAction(formData: FormData) {
  const requestId = read(formData, "request_id");
  const decision = read(formData, "decision");
  if (!/^[0-9a-f-]{36}$/i.test(requestId) || !["approved", "rejected"].includes(decision)) redirect("/admin/review");

  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("review_student_verification", {
    p_request_id: requestId,
    p_decision: decision,
  });
  if (error) redirect("/admin/review?error=student-review");

  revalidatePath("/admin/review");
  revalidatePath("/account/verification");
  revalidatePath("/account");
  redirect("/admin/review?student=reviewed");
}

export async function reviewPropertyListingAction(formData: FormData) {
  const propertyId = read(formData, "property_id");
  const decision = read(formData, "decision");
  if (!/^[0-9a-f-]{36}$/i.test(propertyId) || !["approved", "rejected"].includes(decision)) redirect("/admin/review");

  const supabase = await requireAdmin();

  if (decision === "approved") {
    const [{ data: photoRows, error: photoError }, { data: alreadyApproved, error: approvedError }] = await Promise.all([
      supabase.from("property_photos")
        .select("id, storage_path, caption, sort_order, is_primary")
        .eq("property_id", propertyId)
        .eq("bucket_id", "draft-property-photos")
        .eq("status", "draft")
        .order("sort_order", { ascending: true }),
      supabase.from("property_photos")
        .select("id")
        .eq("property_id", propertyId)
        .eq("bucket_id", "property-photos")
        .eq("status", "approved"),
    ]);

    if (photoError || approvedError || (!photoRows?.length && !alreadyApproved?.length)) redirect("/admin/review?error=photos-required");

    for (const photo of photoRows ?? []) {
      const { data: imageFile, error: downloadError } = await supabase
        .storage.from("draft-property-photos").download(photo.storage_path);
      if (downloadError || !imageFile) redirect("/admin/review?error=photo-download");

      const extension = photo.storage_path.split(".").pop()?.toLowerCase();
      if (!extension || !["jpg", "jpeg", "png", "webp"].includes(extension)) redirect("/admin/review?error=photo-format");

      const publicPath = propertyId + "/" + crypto.randomUUID() + "." + extension;
      const { error: uploadError } = await supabase.storage
        .from("property-photos")
        .upload(publicPath, imageFile, {
          contentType: imageFile.type || "image/webp",
          upsert: false,
        });
      if (uploadError) redirect("/admin/review?error=photo-copy");

      const { error: metadataError } = await supabase
        .from("property_photos")
        .update({
          bucket_id: "property-photos",
          storage_path: publicPath,
          status: "approved",
        })
        .eq("id", photo.id);
      if (metadataError) redirect("/admin/review?error=photo-record");

      await supabase.storage.from("draft-property-photos").remove([photo.storage_path]);
    }
  }

  const { error } = await supabase.rpc("review_property_listing", {
    p_property_id: propertyId,
    p_decision: decision,
  });
  if (error) redirect("/admin/review?error=property-review");

  revalidatePath("/admin/review");
  revalidatePath("/search");
  revalidatePath("/owner");
  redirect("/admin/review?listing=reviewed");
}
