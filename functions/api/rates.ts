import { ratesData } from "../_lib/data";
import { json } from "../_lib/cache";
export const onRequestGet: PagesFunction = async () => json(await ratesData(), "public, max-age=900");
