"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const allowedAreas = new Set([
  "navigation",
  "sample_catalogue",
  "property_details",
  "search_and_filters",
  "account",
  "mobile_experience",
  "other",
]);

export async function submitPilotFeedback(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/sign-in?next=%2Fpilot%2Ffeedback");
  }

  const rating = Number(formData.get("overall_rating"));
  const areaValue = formData.get("area");
  const commentsValue = formData.get("comments");
  const recommendValue = formData.get("would_recommend");
  const area = typeof areaValue === "string" ? areaValue : "";
  const comments = typeof commentsValue === "string" ? commentsValue.trim() : "";
  const wouldRecommend = recommendValue === "yes";

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    !allowedAreas.has(area) ||
    comments.length < 10 ||
    comments.length > 2000 ||
    !["yes", "no"].includes(String(recommendValue))
  ) {
    redirect("/pilot/feedback?error=invalid");
  }

  const { error } = await supabase.from("pilot_feedback").insert({
    user_id: user.id,
    overall_rating: rating,
    area,
    would_recommend: wouldRecommend,
    comments,
  });

  if (error) {
    redirect("/pilot/feedback?error=save");
  }

  revalidatePath("/pilot/feedback");
  redirect("/pilot/feedback?sent=1");
}
