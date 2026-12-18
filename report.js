"use strict";

const report = window.SETTLEMENT_RESULT;
const q = (id) => document.getElementById(id);
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (value) => usd.format(value / 100);
function el(tag, text, css) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  if (css) item.className = css;
  return item;
}

function metric(label, value, description, primary) {
  const item = el("div", undefined, primary ? "metric primary" : "metric");
  item.append(el("p", label, "metric-label"), el("strong", value, "metric-value"), el("p", description, "metric-note"));
  return item;
}

function tableRow(label, from, periods, css) {
  const item = el("tr", undefined, css);
  const header = el("th", label);
  header.scope = "row";
  item.append(header, ...periods.map((close) => el("td", money(from(close)), "number")));
  return item;
}

function finding(title, label, description, warning) {
  const item = el("article", undefined, warning ? "control warning" : "control");
  item.append(el("h3", title), el("p", label, "finding"), el("p", description));
  return item;
}

function views(selected) {
  const active = report[selected].closes;
  const latest = active.at(-1);
  const prior = active[0];
  const bridge = latest.processor_bridge;
  const bank = latest.bank_bridge;
  q("metrics").replaceChildren(
    metric("Verified bank deposits", money(bridge.cumulative_verified_cents), "Across both closes", true),
    metric("Pending payout", money(bridge.pending_cents), "Missing exact bank reference"),
    metric("Bank deposits on hold", money(bank.ending_held_cents), "Cash posted and excluded from clearance"),
    metric("Mutations on replay", String(report.replay.sqlite_mutations), "SQLite file byte-identical"),
  );
  const pb = (key) => (close) => close.processor_bridge[key];
  const bb = (key) => (close) => close.bank_bridge[key];
  q("bridge").replaceChildren(
    tableRow("Opening processor balance", pb("opening_cents"), active),
    tableRow("Current processor activity", pb("net_activity_cents"), active),
    tableRow("Verified deposits applied", (close) => -pb("newly_verified_cents")(close), active),
    tableRow("Ending processor balance", pb("ending_cents"), active, "total"),
    tableRow("Pending payouts", pb("pending_cents"), active),
    tableRow("Payouts on hold", pb("held_cents"), active),
    tableRow("Unissued processor activity", pb("unissued_cents"), active),
    tableRow("Bank deposits posted", bb("posted_cents"), active, "break"),
    tableRow("Bank deposits on hold", bb("ending_held_cents"), active),
  );
  const old = prior.payouts.find((row) => row.payout_id === "P-0002");
  const later = latest.payouts.find((row) => row.payout_id === "P-0002");
  q("cutoff-note").replaceChildren(
    el("h3", old.payout_id + " cleared in October"),
    el("p", "September carried " + money(old.net_cents) + " pending. The independent bank recorded " +
      later.deposits.map((item) => money(item.cents)).join(" and ") + " on October 1 and 2."),
  );
  const swapped = report.baseline.closes[1].payouts.filter((row) => row.state === "HELD_ALLOCATION");
  const [example] = swapped;
  const actual = example.claimed[0].order_key;
  const expected = example.expected[0].order_key;
  const orphan = latest.unlinked_bank_rows[0];
  q("controls").replaceChildren(
    finding("Equal totals, wrong orders", money(swapped.reduce((sum, row) => sum + row.net_cents, 0)) + " held before correction",
      example.payout_id + " matched the bank at " + money(example.net_cents) + ". The export attached order " + actual +
      " instead of " + expected + ". Corrected references cleared both affected payouts.", true),
    finding("Unmatched bank reference", money(orphan.cents) + " still held",
      orphan.bank_id + " names " + orphan.payout_ref + ". Its amount equals P-0006, whose exact reference is still missing.", true),
    finding("Interrupted correction", report.crash.before_commit_probe.pending_mutations + " pending writes rolled back",
      "Process exited before commit. The previous two close snapshots stayed intact. The retry saved two corrected snapshots."),
    finding("Identical replay", report.replay.sqlite_mutations + " writes",
      "The verified repeat preserved the SQLite file byte for byte."),
  );
  q("scope").textContent = "SQLite " + report.sqlite_version + " · " + report.independent_controls.controls_checked +
    " independently reconciled close cases";
}

if (report?.schema_version === 1) {
  views("corrected");
  q("profile").addEventListener("change", (event) => views(event.target.value));
} else {
  q("error").hidden = false;
  q("error").textContent = "Saved close evidence is unavailable.";
}
