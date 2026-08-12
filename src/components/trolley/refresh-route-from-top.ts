export function refreshRouteFromTop(refresh: () => void) {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  refresh();
}
