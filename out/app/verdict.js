// The verdict: is this really a deal? One rule, shown on the site next to every
// badge, so the signal is checkable instead of a feeling. A deal earns REAL DEAL
// when it is 40% off or saves $200 or more; GOOD DEAL when it is 20% off or saves
// $100 or more; anything smaller is a WEAK DEAL and says so in plain words.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function verdict(d) {
  const pct = percentOff(d);
  const save = saved(d);
  if (pct >= 40 || save >= 200) {
    return { level: "real", label: "REAL DEAL", reason: `${pct}% off, $${save.toLocaleString("en-US")} saved` };
  }
  if (pct >= 20 || save >= 100) {
    return { level: "good", label: "Good deal", reason: `${pct}% off, $${save.toLocaleString("en-US")} saved` };
  }
  return { level: "weak", label: "Weak deal", reason: `only ${pct}% off — compare before buying` };
}

export function usd(n) {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function checkedLabel(iso) {
  return (
    new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}
