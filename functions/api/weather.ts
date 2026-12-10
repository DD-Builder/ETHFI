import { listReports, type KV } from "../../src/lib/weatherStore";
import { json } from "../_lib/cache";

export const onRequestGet: PagesFunction<{ WEATHER?: KV }> = async ({ env }) => {
  if (!env.WEATHER) return json({ status: "unavailable", source: "ethfi weather" }, "public, max-age=300");
  const reports = await listReports(env.WEATHER, 12);
  return json({ status: "ok", source: "ethfi weather", reports }, "public, max-age=900");
};
