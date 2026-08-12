export function resetRouteScroll() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

export function refreshRouteFromTop(refresh: () => void) {
  resetRouteScroll();
  refresh();
}
