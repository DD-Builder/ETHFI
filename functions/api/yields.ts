import { yieldsData } from "../_lib/data";
import { json } from "../_lib/cache";
export const onRequestGet: PagesFunction = async () => json(await yieldsData(), "public, max-age=900");
