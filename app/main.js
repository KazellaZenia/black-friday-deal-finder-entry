// The deal finder: hash routes, filter state, and rendering. The site needs no
// network to show its deals — the data is in data.js, the links out are the only
// thing that leaves the page.
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, emptyState } from "./filters.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");
const state = emptyState();

function renderList() {
  const shown = applyFilters(deals, state);
  document.title = "Black Friday Deal Finder — 34 verified deals";
  app.innerHTML = listPage(state, shown);
  const form = app.querySelector("#filters");
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", () => readForm(form));
  form.addEventListener("change", () => readForm(form));
}

function readForm(form) {
  const data = new FormData(form);
  state.q = String(data.get("q") || "");
  state.category = String(data.get("category") || "All");
  state.store = String(data.get("store") || "All");
  state.minOff = Number(data.get("minOff") || 0);
  state.sort = String(data.get("sort") || "off");
  renderList();
  const box = app.querySelector('input[name="q"]');
  if (box && document.activeElement !== box) {
    // Keep the caret where the shopper left it after a re-render.
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  }
}

function readHashQuery() {
  // Shareable filtered views: #/?category=TV&sort=saved sets the list state.
  const query = location.hash.split("?")[1];
  if (!query) return;
  const params = new URLSearchParams(query);
  const category = params.get("category");
  const store = params.get("store");
  const sort = params.get("sort");
  const minOff = params.get("minOff");
  const q = params.get("q");
  if (category) state.category = category;
  if (store) state.store = store;
  if (sort) state.sort = sort;
  if (minOff) state.minOff = Number(minOff) || 0;
  if (q) state.q = q;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Black Friday Deal Finder`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    readHashQuery();
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
