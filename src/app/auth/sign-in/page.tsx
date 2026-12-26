import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function SignInPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <AuthForm mode="sign-in" />
    </div>
  );
}
