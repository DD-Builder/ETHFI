/**
 * Exchange links ship hidden. Show them only when the server confirms the visitor
 * is in a country where we may promote exchanges. Any failure keeps them hidden.
 */
async function gate() {
  const els = document.querySelectorAll<HTMLElement>("[data-geo-gated]");
  if (!els.length) return;
  try {
    const r = await fetch("/api/geo", { cache: "no-store" });
    if (!r.ok) return;
    const j = (await r.json()) as { restricted?: boolean } | null;
    if (j && j.restricted === false) {
      els.forEach((el) => (el.hidden = false));
      document.querySelectorAll<HTMLElement>("[data-geo-alt]").forEach((el) => (el.hidden = true));
    }
  } catch {
    /* stay hidden */
  }
}
void gate();
