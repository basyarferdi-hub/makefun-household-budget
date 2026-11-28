// format.js — how Hearth & Ledger writes numbers down.
//
// All money is Indonesian rupiah held as whole numbers. fmtIDR writes a
// figure in full with dot thousand separators (Rp18.375.000); fmtShort
// is the compact form charts use when a full figure would not fit
// (Rp18,4jt — "jt" is juta, million, as the family itself writes it).

export function fmtIDR(amount) {
  const sign = amount < 0 ? '−' : '';
  const digits = String(Math.abs(Math.round(amount)));
  return `${sign}Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function fmtShort(amount) {
  const abs = Math.abs(amount);
  if (abs >= 1000000) {
    const jt = abs / 1000000;
    const text = jt >= 100 ? String(Math.round(jt)) : jt.toFixed(1).replace('.', ',').replace(',0', '');
    return `Rp${text}jt`;
  }
  if (abs >= 1000) return `Rp${Math.round(abs / 1000)}rb`;
  return `Rp${abs}`;
}

// A share as a whole-number percentage: 0.346 -> "35%".
export function fmtPct(share) {
  if (!isFinite(share)) return '0%';
  return `${Math.round(share * 100)}%`;
}

// Whole months between two monthly amounts, for the goals page: how
// many monthly contributions of `monthly` close a gap of `gap`.
export function monthsToCover(gap, monthly) {
  if (gap <= 0) return 0;
  if (monthly <= 0) return Infinity;
  return Math.ceil(gap / monthly);
}

// "Due in 3 days" / "Due today" / "Paid" style labels for a bill whose
// due day is a day-of-month in the month the site is showing.
export function dueLabel(bill, todayDay) {
  if (bill.paid) return 'Paid';
  if (bill.dueDay === todayDay) return 'Due today';
  if (bill.dueDay > todayDay) return `Due in ${bill.dueDay - todayDay} days`;
  return `${todayDay - bill.dueDay} days overdue`;
}
