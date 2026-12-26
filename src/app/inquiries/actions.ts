"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function read(formData: FormData, key: string) {
  const entry = formData.get(key);
  return typeof entry === "string" ? entry.trim() : "";
}

export async function submitContactInquiryAction(formData: FormData) {
  const propertyId = read(formData, "property_id");
  const listingUnitId = read(formData, "listing_unit_id");
  const message = read(formData, "message");
  const sharePhone = formData.get("contact_sharing_consent") === "on";

  if (!/^[0-9a-f-]{36}$/i.test(propertyId) || !/^[0-9a-f-]{36}$/i.test(listingUnitId) || message.length > 1200) {
    redirect("/search");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=" + encodeURIComponent("/properties/" + propertyId));

  const { error } = await supabase.rpc("create_contact_inquiry", {
    p_listing_unit_id: listingUnitId,
    p_message: message || null,
    p_contact_sharing_consent: sharePhone,
  });

  if (error) {
    const text = error.message.toLowerCase();
    const reason = text.includes("verified phone")
      ? "phone-required"
      : text.includes("student verification")
        ? "student-verification"
        : text.includes("daily inquiry limit")
          ? "rate-limit"
          : text.includes("not currently available")
            ? "unavailable"
            : "failed";
    redirect("/properties/" + propertyId + "?inquiry_error=" + reason);
  }

  revalidatePath("/inquiries");
  redirect("/inquiries?sent=1");
}

export async function withdrawInquiryAction(formData: FormData) {
  const inquiryId = read(formData, "inquiry_id");
  if (!/^[0-9a-f-]{36}$/i.test(inquiryId)) redirect("/inquiries");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Finquiries");

  const { error } = await supabase
    .from("contact_inquiries")
    .update({ status: "withdrawn" })
    .eq("id", inquiryId);

  if (error) redirect("/inquiries?error=withdraw");

  revalidatePath("/inquiries");
  redirect("/inquiries?withdrawn=1");
}

export async function updateOwnerInquiryStatusAction(formData: FormData) {
  const inquiryId = read(formData, "inquiry_id");
  const status = read(formData, "status");
  const allowed = new Set(["seen", "responded", "closed"]);

  if (!/^[0-9a-f-]{36}$/i.test(inquiryId) || !allowed.has(status)) {
    redirect("/owner/inquiries?error=invalid");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Fowner%2Finquiries");

  const roles = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  if (roles.error || !roles.data?.some((row) => row.role === "owner")) redirect("/owner");

  const { error } = await supabase
    .from("contact_inquiries")
    .update({ status })
    .eq("id", inquiryId);

  if (error) redirect("/owner/inquiries?error=update");

  revalidatePath("/owner/inquiries");
  redirect("/owner/inquiries?updated=1");
}
