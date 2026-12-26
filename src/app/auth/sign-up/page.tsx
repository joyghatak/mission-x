import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create Student Account",
};

export default function SignUpPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <AuthForm mode="sign-up" />
    </div>
  );
}
