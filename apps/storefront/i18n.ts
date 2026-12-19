import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { messagesFor } from "@repo/config/translations";

export default getRequestConfig(async () => {
  const requested = (await cookies()).get("NEXT_LOCALE")?.value;
  const locale = requested === "en" ? "en" : "bn"; // Bangla by default
  return { locale, messages: messagesFor(locale) };
});
