// Filtering and sorting for the deal list. Pure functions over the deal array:
// the page keeps one state object, and every control re-renders from it.

import { percentOff, saved } from "./verdict.js";

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function emptyState() {
  return { q: "", category: "All", store: "All", minOff: 0, sort: "off" };
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  const shown = deals.filter((d) => {
    if (q !== "" && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    return true;
  });
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  return shown.sort(by[state.sort] || by.off);
}

export function totals(deals) {
  const save = deals.reduce((sum, d) => sum + saved(d), 0);
  const pct = deals.length === 0 ? 0 : Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  return { count: deals.length, saved: Math.round(save), avgOff: pct };
}
