import type { Metadata } from "next";
import { AccountView } from "@/components/account/account-view";
import {
  PREVIEW_ACCOUNT_INQUIRIES,
  PREVIEW_STUDENT_ACCOUNT,
} from "@/data/preview-data";

export const metadata: Metadata = {
  title: "Account",
};

export default function AccountPage() {
  return (
    <AccountView
      account={PREVIEW_STUDENT_ACCOUNT}
      inquiries={PREVIEW_ACCOUNT_INQUIRIES}
    />
  );
}
