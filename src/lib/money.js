// src/lib/money.js
// Pure functions only. All money is whole pesewas (GHS 1.00 = 100).
// Dates are ISO strings 'YYYY-MM-DD'. No Date.now() inside: pass `today` in.

const DAY_MS = 86_400_000;
const WINDOW_DAYS = 7;
const LATE_FALLBACK_DAYS = 7;

/* ---------- helpers ---------- */

export const toPesewas = (cedis) => Math.round(Number(cedis) * 100);

export const formatCedis = (pesewas) => {
  const sign = pesewas < 0 ? '-' : '';
  const abs = Math.abs(pesewas);
  const whole = Math.floor(abs / 100).toLocaleString('en-US');
  return `${sign}GH\u20B5 ${whole}.${String(abs % 100).padStart(2, '0')}`;
};

const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d, ms: Date.UTC(y, m - 1, d) };
};

export const daysBetween = (fromIso, toIso) =>
  Math.round((parse(toIso).ms - parse(fromIso).ms) / DAY_MS);

export const addDays = (iso, n) =>
  new Date(parse(iso).ms + n * DAY_MS).toISOString().slice(0, 10);

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const outgoing = (t) => t.amount + (t.momoFee || 0);

/* ---------- balance and burn ---------- */

// balance = latest allowance + income since it arrived - every outgoing transaction since then
export function computeBalance(allowance, transactions) {
  if (!allowance) return 0;
  const since = transactions.filter((t) => t.date >= allowance.receivedOn);
  const income = sum(since.filter((t) => t.kind === 'income').map((t) => t.amount));
  const out = sum(since.filter((t) => t.kind !== 'income').map(outgoing));
  return allowance.amount + income - out;
}

// Last 7 days, or fewer if the allowance arrived less than 7 days ago
// (arrival day counts as day 1). Always at least 1.
export function windowDays(receivedOn, today) {
  const sinceArrival = daysBetween(receivedOn, today) + 1;
  return Math.max(1, Math.min(WINDOW_DAYS, sinceArrival));
}

// Everyday spending in the window (amount + fee, oneOff excluded).
// Returned as { spend, days } so dailyBurn = spend / days stays exact.
export function burnInWindow(transactions, receivedOn, today) {
  const days = windowDays(receivedOn, today);
  const start = addDays(today, -(days - 1));
  const items = transactions.filter(
    (t) => t.kind === 'expense' && !t.oneOff && t.date >= start && t.date <= today,
  );
  return { spend: sum(items.map(outgoing)), days, items };
}

// dailyBurn in pesewas (may be fractional; for display round it)
export const dailyBurn = ({ spend, days }) => spend / days;

// floor(balance / dailyBurn) using integer maths: floor(balance * days / spend).
// null when nothing spent ("Not enough spending yet"). Never below 0.
export function daysLeft(balance, burn) {
  if (burn.spend <= 0) return null;
  if (balance <= 0) return 0;
  return Math.floor((balance * burn.days) / burn.spend);
}

/* ---------- yearly fees and reserved money ---------- */

// Whole months from today until dueDate, at least 1.
export function monthsLeft(dueDate, today) {
  const a = parse(today);
  const b = parse(dueDate);
  let months = (b.y - a.y) * 12 + (b.m - a.m);
  if (b.d < a.d) months -= 1;
  return Math.max(1, months);
}

// (amount - saved) / monthsLeft, rounded up to the pesewa. Never negative.
export function monthlySetAside(fee, today) {
  const remaining = Math.max(0, fee.amount - fee.saved);
  return Math.ceil(remaining / monthsLeft(fee.dueDate, today));
}

// reserved = this month's set-aside for each fee and jar with no deposit
// since the allowance arrived.
export function computeReserved({ fees = [], jars = [], transactions = [], allowance, today }) {
  if (!allowance) return 0;
  const deposited = (kind, id) =>
    transactions.some(
      (t) => t.kind === kind && t.refId === id && t.date >= allowance.receivedOn,
    );
  const fromFees = fees
    .filter((f) => !deposited('fee', f.id))
    .map((f) => monthlySetAside(f, today));
  const fromJars = jars
    .filter((j) => !deposited('jar', j.id))
    .map((j) => Math.max(0, Math.min(j.monthlyContribution || 0, j.target - j.saved)));
  return sum(fromFees) + sum(fromJars);
}

/* ---------- safe to spend and status ---------- */

// Late allowance (daysToNext <= 0): flag it and use 7 days.
export function safeToday(balance, reserved, daysToNext) {
  const late = daysToNext <= 0;
  const divisor = late ? LATE_FALLBACK_DAYS : daysToNext;
  const amount = Math.max(0, Math.floor((balance - reserved) / divisor));
  return { amount, late };
}

// green: ratio >= 1, or no spending yet with a positive balance
// amber: 0.8 <= ratio < 1
// red:   ratio < 0.8, or balance <= 0
// Integer comparisons avoid float error at the 0.8 boundary.
export function status({ daysLeft: left, daysToNext, balance }) {
  const days = daysToNext <= 0 ? LATE_FALLBACK_DAYS : daysToNext;
  let level;
  if (balance <= 0) level = 'red';
  else if (left === null) level = 'green';
  else if (left >= days) level = 'green';
  else if (left * 5 >= days * 4) level = 'amber';
  else level = 'red';
  const labels = {
    green: { icon: 'tick', label: 'On track' },
    amber: { icon: 'warning', label: 'Slow down' },
    red: { icon: 'alert', label: 'Running out' },
  };
  return { level, ...labels[level] };
}

// Everything Home needs in one call.
export function homeSummary({ allowance, transactions, fees, jars, today }) {
  const balance = computeBalance(allowance, transactions);
  const burn = burnInWindow(transactions, allowance.receivedOn, today);
  const left = daysLeft(balance, burn);
  const reserved = computeReserved({ fees, jars, transactions, allowance, today });
  const daysToNext = daysBetween(today, allowance.nextExpectedOn);
  const safe = safeToday(balance, reserved, daysToNext);
  return {
    balance,
    dailyBurn: dailyBurn(burn),
    daysLeft: left,
    daysToNext,
    reserved,
    safeToday: safe.amount,
    allowanceLate: safe.late,
    status: status({ daysLeft: left, daysToNext, balance }),
  };
}

/* ---------- MoMo fee ---------- */

// Pick the row matching provider + txType with minAmount <= amount <= maxAmount.
// fee = amount * percentBp / 10000 + flat, rounded half-up, capped at cap (if not null).
// Returns null when no band matches.
export function momoFee(rates, provider, txType, amount) {
  const rate = rates.find(
    (r) =>
      r.provider === provider &&
      r.txType === txType &&
      r.minAmount <= amount &&
      amount <= r.maxAmount,
  );
  if (!rate) return null;
  // round half-up of amount * percentBp / 10000, in integers
  const pct = Math.floor((amount * rate.percentBp * 2 + 10000) / 20000);
  let fee = pct + (rate.flat || 0);
  if (rate.cap !== null && rate.cap !== undefined) fee = Math.min(fee, rate.cap);
  return { fee, total: amount + fee, rateId: rate.id };
}

/* ---------- what-if ---------- */

// Cut one category by p% (0-100). Uses the same window as dailyBurn.
// Returns the new daysLeft, days gained, and pesewas saved until the next allowance.
export function whatIf({ balance, burn, categoryId, percent, daysToNext }) {
  const catSpend = sum(burn.items.filter((t) => t.categoryId === categoryId).map(outgoing));
  const oldDays = daysLeft(balance, burn);
  // newSpend (x100) = spend*100 - catSpend*percent, kept in integers
  const newSpend100 = burn.spend * 100 - catSpend * percent;
  let newDays = null;
  if (newSpend100 > 0) {
    newDays = balance <= 0 ? 0 : Math.floor((balance * burn.days * 100) / newSpend100);
  }
  const effectiveDays = daysToNext <= 0 ? LATE_FALLBACK_DAYS : daysToNext;
  const saved = Math.floor((catSpend * percent * effectiveDays) / (100 * burn.days));
  return {
    oldDaysLeft: oldDays,
    newDaysLeft: newDays, // null = no spending left, i.e. unlimited
    daysGained: oldDays === null || newDays === null ? null : newDays - oldDays,
    saved,
  };
}

/* ---------- susu ---------- */

// round = floor((today - startDate) / frequencyDays); recipient = payoutOrder[round mod n].
// Round 0 is the first round (display as round + 1 if you want "Round 1").
export function susuRound(group, today) {
  const elapsed = Math.max(0, daysBetween(group.startDate, today));
  const round = Math.floor(elapsed / group.frequencyDays);
  const n = group.payoutOrder.length;
  return {
    round,
    recipientId: group.payoutOrder[round % n],
    dueDate: addDays(group.startDate, round * group.frequencyDays),
  };
}

// Who has not contributed this round. Only applies from the due date onward.
export function susuUnpaid(group, entries, today) {
  const { round, dueDate } = susuRound(group, today);
  if (today < dueDate) return [];
  const paid = new Set(entries.filter((e) => e.round === round).map((e) => e.payerId));
  return group.payoutOrder.filter((id) => !paid.has(id));
}

/* ---------- bill split / who owes who ---------- */

// Whole-pesewa shares: floor(amount / k) each, the r leftover pesewas go
// one each to the first r members in list order. Shares add up exactly.
export function splitShares(amount, memberIds) {
  const k = memberIds.length;
  const base = Math.floor(amount / k);
  const r = amount - base * k;
  return memberIds.map((id, i) => ({ id, share: base + (i < r ? 1 : 0) }));
}

// net = bills paid - shares owed + settlements paid - settlements received.
// Positive = is owed money. Nets always add up to 0.
export function netBalances(memberIds, entries, settlements = []) {
  const net = Object.fromEntries(memberIds.map((id) => [id, 0]));
  for (const e of entries) {
    if (!e.splitBetween) continue; // susu contributions are not bills
    net[e.payerId] = (net[e.payerId] || 0) + e.amount;
    for (const { id, share } of splitShares(e.amount, e.splitBetween)) {
      net[id] = (net[id] || 0) - share;
    }
  }
  for (const s of settlements) {
    net[s.fromId] = (net[s.fromId] || 0) + s.amount;
    net[s.toId] = (net[s.toId] || 0) - s.amount;
  }
  return net;
}

// Match the member who owes most with the member owed most, pay the smaller
// amount, repeat. At most n - 1 payments. Ties broken by lowest id.
export function settleUp(net) {
  const bal = { ...net };
  const payments = [];
  const pick = (sign) =>
    Object.keys(bal)
      .map(Number)
      .filter((id) => sign * bal[id] > 0)
      .sort((a, b) => sign * bal[b] - sign * bal[a] || a - b)[0];

  for (;;) {
    const debtor = pick(-1);
    const creditor = pick(1);
    if (debtor === undefined || creditor === undefined) break;
    const amount = Math.min(-bal[debtor], bal[creditor]);
    payments.push({ fromId: debtor, toId: creditor, amount });
    bal[debtor] += amount;
    bal[creditor] -= amount;
  }
  return payments;
}
