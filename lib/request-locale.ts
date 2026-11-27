import { cookies } from "next/headers";
import { resolveLocale } from "./locales";

export async function getLocale() {
  return resolveLocale((await cookies()).get("locale")?.value);
}
