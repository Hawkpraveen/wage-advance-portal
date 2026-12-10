
import Deposit from "../models/deposits.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const detectPayroll = async (userId) => {
  // Fetch positive deposits belonging to the user
  const deposits = await Deposit.find({
    user_id: userId,
    amount: { $gt: 0 },
  })
    .sort({ deposit_date: 1 })
    .lean();

  if (deposits.length < 3) {
    return null;
  }

  // Group deposits by description
  const groups = new Map();

  for (const deposit of deposits) {
    const description = deposit.description
      .trim()
      .toUpperCase()
      .replace(/\s+/g, " ");

    if (!groups.has(description)) {
      groups.set(description, []);
    }

    groups.get(description).push(deposit);
  }

  const candidates = [];

  for (const [description, transactions] of groups) {
    // Minimum three recurring transactions
    if (transactions.length < 3) {
      continue;
    }

    // Calculate intervals between consecutive deposits
    const intervals = [];

    for (let i = 1; i < transactions.length; i++) {
      const previousDate = new Date(
        transactions[i - 1].deposit_date
      );

      const currentDate = new Date(
        transactions[i].deposit_date
      );

      const difference = Math.round(
        (currentDate - previousDate) / MS_PER_DAY
      );

      intervals.push(difference);
    }

    // Detect frequency with ±1 day tolerance
    const isWeekly = intervals.every(
      (days) => Math.abs(days - 7) <= 1
    );

    const isBiweekly = intervals.every(
      (days) => Math.abs(days - 14) <= 1
    );

    if (!isWeekly && !isBiweekly) {
      continue;
    }

    const frequencyDays = isWeekly ? 7 : 14;

    // Calculate average pay
    const totalPay = transactions.reduce(
      (sum, transaction) =>
        sum + Number(transaction.amount.toString()),
      0
    );

    const averagePay = Number(
      (totalPay / transactions.length).toFixed(2)
    );

    // Find last and next payday
    const lastPayday = new Date(
      transactions[transactions.length - 1].deposit_date
    );

    const nextPayday = new Date(
      lastPayday.getTime() +
        frequencyDays * MS_PER_DAY
    );

    candidates.push({
      employer: description,
      frequency: isWeekly ? "WEEKLY" : "BIWEEKLY",
      frequency_days: frequencyDays,
      average_pay: averagePay,
      last_payday: lastPayday.toISOString().slice(0, 10),
      next_payday: nextPayday.toISOString().slice(0, 10),
      occurrences: transactions.length,
    });
  }

  if (candidates.length === 0) {
    return null;
  }

  // Select the strongest recurring payroll candidate
  candidates.sort(
    (a, b) =>
      b.occurrences - a.occurrences ||
      b.average_pay - a.average_pay
  );

  return candidates[0];
};
