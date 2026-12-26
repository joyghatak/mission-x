import Link from "next/link";
import { submitContactInquiryAction } from "@/app/inquiries/actions";

export function InquiryForm({
  propertyId,
  listingUnitId,
}: {
  propertyId: string;
  listingUnitId: string;
}) {
  return (
    <form action={submitContactInquiryAction} className="mt-5 rounded-2xl border border-line bg-cream/60 p-4">
      <input type="hidden" name="property_id" value={propertyId} />
      <input type="hidden" name="listing_unit_id" value={listingUnitId} />
      <label className="block text-xs font-bold text-ink">
        Message to the owner
        <textarea name="message" rows={3} maxLength={1200} placeholder="Ask about current availability, move-in date or listed terms." className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-3 text-sm font-normal text-ink outline-none focus:border-moss" />
      </label>
      <label className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted">
        <input type="checkbox" name="contact_sharing_consent" className="mt-1 h-4 w-4 accent-[#245747]" />
        I agree to share my verified phone number with this property owner for this enquiry.
      </label>
      <p className="mt-3 text-[11px] leading-5 text-muted">To send an enquiry, your phone must be verified and your student status must be at least provisionally approved. <Link href="/account/phone" className="font-bold text-moss underline">Verify phone</Link> · <Link href="/account/verification" className="font-bold text-moss underline">Verify student status</Link>.</p>
      <button type="submit" className="mt-4 h-10 w-full rounded-full bg-forest px-4 text-xs font-bold text-white hover:bg-forest-deep">Send enquiry ↗</button>
    </form>
  );
}
