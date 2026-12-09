type Doc = Pick<Document, "hidden" | "addEventListener" | "removeEventListener">;

/** Run `fn` now and every `ms`, skipping while the tab is hidden; runs at once when it returns. */
export function createPoller(fn: () => Promise<void> | void, ms: number, doc: Doc = document) {
  const tick = () => {
    if (!doc.hidden) void fn();
  };
  const timer = setInterval(tick, ms);
  doc.addEventListener("visibilitychange", tick);
  tick();
  return {
    stop() {
      clearInterval(timer);
      doc.removeEventListener("visibilitychange", tick);
    },
  };
}
