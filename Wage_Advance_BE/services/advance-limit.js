
import User from "../models/users.js";
import Advance from "../models/advance.js";
import { detectPayroll } from "./payroll.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_ADVANCE_CENTS = 50000;

const unavailable = (reasonCode, message) => ({
  eligible: false,
  limit: 0,
  limit_cents: 0,
  reason_code: reasonCode,
  message,
});

export const calculateAdvanceLimit = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    return unavailable(
      "USER_NOT_FOUND",
      "User not found."
    );
  }

  // Check subscription
  if (!user.subscription_active) {
    return unavailable(
      "SUBSCRIPTION_INACTIVE",
      "Please activate your subscription to request an advance."
    );
  }

  // Check for unresolved advances
  const existingAdvance = await Advance.findOne({
    user_id: userId,
    status: {
      $in: ["REQUESTED", "REPAYMENT_FAILED"],
    },
  }).lean();

  if (existingAdvance) {
    if (existingAdvance.status === "REPAYMENT_FAILED") {
      return unavailable(
        "REPAYMENT_UNRESOLVED",
        "Please resolve your previous repayment to request a new advance."
      );
    }

    return unavailable(
      "ADVANCE_IN_PROGRESS",
      "You already have an advance in progress."
    );
  }

  // Detect payroll
  const payroll = await detectPayroll(userId);

  if (!payroll) {
    return unavailable(
      "PAYROLL_NOT_DETECTED",
      "Upload your bank transactions so we can detect your regular payroll."
    );
  }

  // Read configured business date
  const todayValue = process.env.TODAY;
  const today = new Date(todayValue);

  if (
    !todayValue ||
    !/^\d{4}-\d{2}-\d{2}$/.test(todayValue) ||
    Number.isNaN(today.getTime()) ||
    today.toISOString().slice(0, 10) !== todayValue
  ) {
    throw new Error("Invalid TODAY configuration");
  }

  const lastPayday = new Date(payroll.last_payday);
  const frequencyDays = payroll.frequency_days;

  // Calculate elapsed days
  const daysSinceLastPayday = Math.floor(
    (today.getTime() - lastPayday.getTime()) /
      MS_PER_DAY
  );

  // Cap days between 0 and payroll frequency
  const cappedDays = Math.max(
    0,
    Math.min(daysSinceLastPayday, frequencyDays)
  );

  // Convert average pay into integer cents
  const averagePayCents = Math.round(
    payroll.average_pay * 100
  );

  // Calculate earned wages
  const earnedCents = Math.floor(
    (averagePayCents * cappedDays) / frequencyDays
  );

  // Calculate 50% of earned wages, capped at $500
  const limitCents = Math.min(
    MAX_ADVANCE_CENTS,
    Math.floor(
      (averagePayCents * cappedDays) /
        (frequencyDays * 2)
    )
  );

  if (limitCents <= 0) {
    return unavailable(
      "NO_EARNED_WAGES",
      "There are currently no available earned wages for an advance."
    );
  }

  return {
    eligible: true,
    limit: limitCents / 100,
    limit_cents: limitCents,
    earned_so_far: earnedCents / 100,
    average_pay: payroll.average_pay,
    frequency_days: frequencyDays,
    days_since_last_payday: daysSinceLastPayday,
    capped_days: cappedDays,
    last_payday: payroll.last_payday,
    next_payday: payroll.next_payday,
    reason_code: null,
    message: "You are eligible to request an advance.",
  };
};
