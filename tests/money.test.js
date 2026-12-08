import { describe, it, expect } from 'vitest';
import {
  computeBalance, burnInWindow, daysLeft, safeToday, status, homeSummary,
  monthsLeft, monthlySetAside, computeReserved, momoFee, whatIf,
  susuRound, susuUnpaid, splitShares, netBalances, settleUp, windowDays,
} from '../src/lib/money.js';

const GHS = (n) => Math.round(n * 100);

// ---- Kofi's worked example (design doc, Core calculations) ----
// Allowance GHS 1,200 arrived 1 Mar, next due 31 Mar, today 11 Mar.
const kofi = {
  allowance: { amount: GHS(1200), receivedOn: '2026-03-01', nextExpectedOn: '2026-03-31' },
  today: '2026-03-11',
  transactions: [
    // outside the 7-day window (5-11 Mar)
    { kind: 'expense', amount: GHS(170), momoFee: 0, date: '2026-03-02', categoryId: 1 },
    // inside the window: 140 + 137.50 + 2.50 fee = 280 total
    { kind: 'expense', amount: GHS(140), momoFee: 0, date: '2026-03-06', categoryId: 1 },
    { kind: 'expense', amount: GHS(137.5), momoFee: GHS(2.5), date: '2026-03-09', categoryId: 2 },
  ],
  fees: [{ id: 1, name: 'Hostel', amount: GHS(300), saved: 0, dueDate: '2026-06-11' }],
  jars: [],
};

describe('Kofi worked example', () => {
  it('matches every step of the design doc', () => {
    // 1. balance = 1200 - 450 = 750
    expect(computeBalance(kofi.allowance, kofi.transactions)).toBe(GHS(750));
    // 2. dailyBurn = 280 / 7 = 40
    const burn = burnInWindow(kofi.transactions, kofi.allowance.receivedOn, kofi.today);
    expect(burn.days).toBe(7);
    expect(burn.spend / burn.days).toBe(GHS(40));
    // 3. daysLeft = floor(750 / 40) = 18
    expect(daysLeft(GHS(750), burn)).toBe(18);
    // 5. reserved = hostel set-aside 100.00 (300 over 3 months)
    expect(computeReserved({ ...kofi, allowance: kofi.allowance })).toBe(GHS(100));

    const home = homeSummary(kofi);
    // 4. daysToNext = 20, ratio 0.9 -> amber
    expect(home.daysToNext).toBe(20);
    expect(home.status.level).toBe('amber');
    expect(home.status.label).toBe('Slow down');
    // 6. safeToday = (750 - 100) / 20 = 32.50
    expect(home.safeToday).toBe(GHS(32.5));
    expect(home.daysLeft).toBe(18);
  });
});

describe('Days Until Broke', () => {
  it('shows no number when there is no spending', () => {
    const burn = burnInWindow([], '2026-03-01', '2026-03-11');
    expect(daysLeft(GHS(500), burn)).toBeNull();
    expect(status({ daysLeft: null, daysToNext: 20, balance: GHS(500) }).level).toBe('green');
  });
  it('window is shorter when the allowance arrived recently', () => {
    expect(windowDays('2026-03-11', '2026-03-11')).toBe(1);
    expect(windowDays('2026-03-09', '2026-03-11')).toBe(3);
    expect(windowDays('2026-03-01', '2026-03-11')).toBe(7);
  });
  it('excludes oneOff expenses from the burn', () => {
    const tx = [
      { kind: 'expense', amount: 1000, date: '2026-03-10' },
      { kind: 'expense', amount: 99999, date: '2026-03-10', oneOff: true },
    ];
    expect(burnInWindow(tx, '2026-03-01', '2026-03-11').spend).toBe(1000);
  });
  it('is 0 and red when the balance is gone', () => {
    const burn = { spend: 1000, days: 1 };
    expect(daysLeft(-500, burn)).toBe(0);
    expect(status({ daysLeft: 0, daysToNext: 5, balance: -500 }).level).toBe('red');
  });
});

describe('Safe to spend', () => {
  it('uses 7 days and flags it when the allowance is late', () => {
    expect(safeToday(GHS(700), 0, -2)).toEqual({ amount: GHS(100), late: true });
    expect(safeToday(GHS(700), 0, 0).late).toBe(true);
  });
  it('is never negative when reserved is above balance', () => {
    expect(safeToday(GHS(50), GHS(100), 10).amount).toBe(0);
  });
  it('rounds down to the pesewa', () => {
    expect(safeToday(1000, 0, 3).amount).toBe(333);
  });
});

describe('Status boundaries', () => {
  it('80% is amber, just under is red', () => {
    expect(status({ daysLeft: 16, daysToNext: 20, balance: 1 }).level).toBe('amber');
    expect(status({ daysLeft: 15, daysToNext: 20, balance: 1 }).level).toBe('red');
  });
  it('100% is green', () => {
    expect(status({ daysLeft: 20, daysToNext: 20, balance: 1 }).level).toBe('green');
    expect(status({ daysLeft: 19, daysToNext: 20, balance: 1 }).level).toBe('amber');
  });
});

describe('Yearly fees', () => {
  it('counts whole months, at least 1', () => {
    expect(monthsLeft('2026-06-11', '2026-03-11')).toBe(3);
    expect(monthsLeft('2026-06-10', '2026-03-11')).toBe(2);
    expect(monthsLeft('2026-03-20', '2026-03-11')).toBe(1);
    expect(monthsLeft('2026-03-01', '2026-03-11')).toBe(1);
  });
  it('rounds the set-aside up to the pesewa', () => {
    const fee = { amount: 1000, saved: 0, dueDate: '2026-06-11' };
    expect(monthlySetAside(fee, '2026-03-11')).toBe(334);
  });
  it('stops reserving once deposited since the allowance arrived', () => {
    const tx = [{ kind: 'fee', refId: 1, amount: GHS(100), date: '2026-03-05' }];
    expect(computeReserved({ ...kofi, transactions: tx })).toBe(0);
  });
});

describe('MoMo fee', () => {
  const rates = [
    { id: 1, provider: 'MTN', txType: 'send', minAmount: 100, maxAmount: 10000, percentBp: 100, flat: 0, cap: null },
    { id: 2, provider: 'MTN', txType: 'send', minAmount: 10001, maxAmount: 100000, percentBp: 150, flat: 0, cap: 500 },
  ];
  it('rounds half-up', () => {
    expect(momoFee(rates, 'MTN', 'send', 250).fee).toBe(3); // 2.5 -> 3
  });
  it('treats band edges as inclusive', () => {
    expect(momoFee(rates, 'MTN', 'send', 10000).rateId).toBe(1);
    expect(momoFee(rates, 'MTN', 'send', 10001).rateId).toBe(2);
  });
  it('caps the fee', () => {
    const r = momoFee(rates, 'MTN', 'send', 100000);
    expect(r.fee).toBe(500);
    expect(r.total).toBe(100500);
  });
  it('returns null when no band matches', () => {
    expect(momoFee(rates, 'Telecel', 'send', 500)).toBeNull();
  });
});

describe('What-if', () => {
  it('shows days gained and cedis saved', () => {
    const burn = burnInWindow(kofi.transactions, '2026-03-01', '2026-03-11');
    // category 1 = 140 in window; cut 50% -> spend 210 -> burn 30
    const r = whatIf({ balance: GHS(750), burn, categoryId: 1, percent: 50, daysToNext: 20 });
    expect(r.oldDaysLeft).toBe(18);
    expect(r.newDaysLeft).toBe(25); // 750 / 30
    expect(r.daysGained).toBe(7);
    expect(r.saved).toBe(GHS(200)); // 70 cut over 7 days = 10/day x 20
  });
});

describe('Susu', () => {
  const group = { startDate: '2026-03-01', frequencyDays: 7, payoutOrder: [10, 20, 30] };
  it('picks the recipient and wraps around', () => {
    expect(susuRound(group, '2026-03-01')).toMatchObject({ round: 0, recipientId: 10 });
    expect(susuRound(group, '2026-03-15')).toMatchObject({ round: 2, recipientId: 30, dueDate: '2026-03-15' });
    expect(susuRound(group, '2026-03-22')).toMatchObject({ round: 3, recipientId: 10 });
  });
  it('lists members who have not paid this round', () => {
    const entries = [{ round: 2, payerId: 10 }, { round: 1, payerId: 20 }];
    expect(susuUnpaid(group, entries, '2026-03-15')).toEqual([20, 30]);
  });
});

describe('Bill split', () => {
  it('shares add up exactly when the bill does not divide evenly', () => {
    const shares = splitShares(1000, [1, 2, 3]);
    expect(shares.map((s) => s.share)).toEqual([334, 333, 333]);
    expect(shares.reduce((a, s) => a + s.share, 0)).toBe(1000);
  });
  it('nets add up to 0 and settle in at most n - 1 payments', () => {
    const entries = [
      { payerId: 1, amount: 3000, splitBetween: [1, 2, 3] },
      { payerId: 2, amount: 1000, splitBetween: [1, 2, 3, 4] },
    ];
    const net = netBalances([1, 2, 3, 4], entries);
    expect(Object.values(net).reduce((a, b) => a + b, 0)).toBe(0);
    const payments = settleUp(net);
    expect(payments.length).toBeLessThanOrEqual(3);
    // applying the payments clears everyone
    const after = netBalances([1, 2, 3, 4], entries, payments.map((p) => ({ ...p, groupId: 1 })));
    expect(Object.values(after).every((v) => v === 0)).toBe(true);
  });
  it('matches the simplest case', () => {
    const net = netBalances([1, 2, 3], [{ payerId: 1, amount: 3000, splitBetween: [1, 2, 3] }]);
    expect(settleUp(net)).toEqual([
      { fromId: 2, toId: 1, amount: 1000 },
      { fromId: 3, toId: 1, amount: 1000 },
    ]);
  });
  it('a one-member group owes nothing', () => {
    const net = netBalances([1], [{ payerId: 1, amount: 777, splitBetween: [1] }]);
    expect(net).toEqual({ 1: 0 });
    expect(settleUp(net)).toEqual([]);
  });
});
