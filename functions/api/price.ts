import { priceData } from "../_lib/data";
import { json } from "../_lib/cache";
export const onRequestGet: PagesFunction = async () => json(await priceData(), "public, max-age=60");
