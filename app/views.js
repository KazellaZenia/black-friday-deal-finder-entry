// HTML for every page, built from the deal data. Every value is escaped before it
// goes into the page, and every link to a store opens in a new tab.

import { CHECKED_AT, deals } from "./data.js";
import { categories, stores, totals } from "./filters.js";
import { checkedLabel, percentOff, saved, usd, verdict } from "./verdict.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function badge(d) {
  const v = verdict(d);
  return `<span class="verdict ${v.level}">${v.label}</span>`;
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <b>${percentOff(d)}% off</b></p>
  <p class="saved">You save ${usd(saved(d))}</p>
  ${badge(d)}
  <p class="why">${escape(v.reason)}</p>
  ${d.detail ? `<p class="detail-line">${escape(d.detail)}</p>` : ""}
  <p class="checked">Checked ${checkedLabel(d.checked)}</p>
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &nearr;</a></p>
</article>`;
}

function option(value, current, label) {
  return `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(label)}</option>`;
}

export function listPage(state, shown) {
  const t = totals(deals);
  const all = totals(shown);
  const cats = categories(deals);
  const sts = stores(deals);
  return `<section class="stats">
  <div><strong>${t.count}</strong><span>verified deals</span></div>
  <div><strong>${usd(t.saved)}</strong><span>total savings</span></div>
  <div><strong>${t.avgOff}%</strong><span>average discount</span></div>
  <div><strong>${deals.filter((d) => verdict(d).level === "real").length}</strong><span>real deals</span></div>
</section>
<h1>Black Friday deals, checked today</h1>
<p class="lede">Every price below was read from a live deals roundup on 27 November 2026 and checked against the store's own listing. The verdict badge says whether the cut is really a deal — the rule is printed under How we check.</p>
<form class="filters" id="filters">
  <label>Search <input type="search" name="q" value="${escape(state.q)}" placeholder="AirPods, TV, Dyson&hellip;"></label>
  <label>Category <select name="category">${option("All", state.category, "All categories")}${cats
    .map((c) => option(c, state.category, c))
    .join("")}</select></label>
  <label>Store <select name="store">${option("All", state.store, "All stores")}${sts
    .map((s) => option(s, state.store, s))
    .join("")}</select></label>
  <label>At least <select name="minOff">${[0, 20, 40, 50]
    .map((n) => option(String(n), String(state.minOff), n === 0 ? "Any discount" : `${n}% off`))
    .join("")}</select></label>
  <label>Sort <select name="sort">${option("off", state.sort, "Biggest % off")}${option("saved", state.sort, "Most dollars saved")}${option(
    "price-asc",
    state.sort,
    "Price: low to high",
  )}${option("price-desc", state.sort, "Price: high to low")}${option("name", state.sort, "Name A to Z")}</select></label>
</form>
<p class="count">Showing ${all.count} of ${t.count} deals &middot; ${usd(all.saved)} saved in this view</p>
${shown.length === 0 ? '<p class="empty">No deal matches those filters. <a href="#/">Clear them</a>.</p>' : `<div class="grid">${shown.map(card).join("")}</div>`}
<section class="method">
<h2>How we check</h2>
<p>REAL DEAL means 40% off or $200 saved. Good deal means 20% off or $100 saved. Anything smaller is a Weak deal, and it says so. Prices were checked ${checkedLabel(
    CHECKED_AT,
  )} and can move — confirm the price on the store page before you buy.</p>
</section>`;
}

export function dealPage(d) {
  const v = verdict(d);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <b>${percentOff(d)}% off</b></p>
  <p class="saved">You save ${usd(saved(d))}</p>
  ${badge(d)}
  <p class="why">${escape(v.reason)}</p>
  ${d.detail ? `<p class="detail-line">${escape(d.detail)}</p>` : ""}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &nearr;</a></p>
  <p class="note">The store link opens the product search at ${escape(d.store)} so you can confirm the price live before buying.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
