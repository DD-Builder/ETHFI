import { chainData } from "../_lib/data";
import { json } from "../_lib/cache";
export const onRequestGet: PagesFunction = async () => json(await chainData(), "public, max-age=6");
