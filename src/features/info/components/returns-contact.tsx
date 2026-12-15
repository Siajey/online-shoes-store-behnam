import { infoCopy } from "../copy";
import { ContactLines } from "./contact-lines";

/** راه‌های ارتباطی صفحه‌ی بازگشت کالا: توضیح کوتاه و فهرست آیکون‌دار. */
export function ReturnsContact() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-fg-secondary leading-8">{infoCopy.returns.contactText}</p>
      <ContactLines empty={infoCopy.returns.noContact} />
    </div>
  );
}
