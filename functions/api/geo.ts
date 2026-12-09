import { isRestricted } from "../../src/lib/geo";
import { json } from "../_lib/cache";
export const onRequestGet: PagesFunction = async ({ request }) => {
  const country = ((request as any).cf?.country as string | undefined) ?? null;
  return json({ restricted: isRestricted(country) }, "private, no-store");
};
