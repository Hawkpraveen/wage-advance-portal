import mongoose from "mongoose";
import { calculateAdvanceLimit } from "../services/advance-limit.js";
import Advance from "../models/advance.js";
import users from "../models/users.js";

export const getAdvanceLimit = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_USER_ID",
        message: "Invalid user ID",
      });
    }

    const result = await calculateAdvanceLimit(userId);

    if (result.reason_code === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        ...result,
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error calculating advance limit:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to calculate advance limit",
    });
  }
};

export const requestAdvance = async (req, res) => {
  try {
    const { userId } = req.params;
    const { amount } = req.body ?? {};

    // Validate user ID
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_USER_ID",
        message: "Invalid user ID",
      });
    }

    // Validate amount type and decimal places
    if (
      !["number", "string"].includes(typeof amount) ||
      !/^\d+(\.\d{1,2})?$/.test(String(amount)) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_AMOUNT",
        message:
          "Enter an amount greater than zero with at most two decimal places.",
      });
    }

    // Convert requested amount into cents
    const [whole, fraction = ""] = String(amount).split(".");

    const amountCents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

    if (!Number.isSafeInteger(amountCents)) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_AMOUNT",
        message: "Invalid advance amount.",
      });
    }

    // Recalculate eligibility and limit on the server
    const eligibility = await calculateAdvanceLimit(userId);

    if (!eligibility.eligible) {
      const statusCodes = {
        USER_NOT_FOUND: 404,
        SUBSCRIPTION_INACTIVE: 403,
        ADVANCE_IN_PROGRESS: 409,
        REPAYMENT_UNRESOLVED: 409,
        PAYROLL_NOT_DETECTED: 422,
        NO_EARNED_WAGES: 422,
      };

      return res.status(statusCodes[eligibility.reason_code] || 422).json({
        success: false,
        reason_code: eligibility.reason_code,
        message: eligibility.message,
      });
    }

    // Check amount against calculated limit
    if (amountCents > eligibility.limit_cents) {
      return res.status(422).json({
        success: false,
        reason_code: "LIMIT_EXCEEDED",
        message: `Your available advance limit is $${eligibility.limit.toFixed(2)}.`,
        available_limit: eligibility.limit,
      });
    }

    // Create advance
    const advance_amount = await Advance.create({
      user_id: userId,
      amount: mongoose.Types.Decimal128.fromString(
        (amountCents / 100).toFixed(2),
      ),
      status: "REQUESTED",
      repayment_date: new Date(eligibility.next_payday),
    });

    // console.log("Advance created:", advance_amount);
    // console.log("Amount:", advance_amount.amount);
    // console.log("Amount type:", typeof advance_amount.amount);

    const responseData = {
      _id: advance_amount._id,
      user_id: advance_amount.user_id,
      amount: Number(advance_amount.amount.toString()),
      status: advance_amount.status,
      repayment_date: advance_amount.repayment_date,
      created_at: advance_amount.created_at,
    };

    // console.log("Response data:", responseData);

    return res.status(201).json({
      success: true,
      message: "Advance requested successfully.",
      data: responseData,
    });
  } catch (error) {
    console.error("Error requesting advance:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        reason_code: "ADVANCE_IN_PROGRESS",
        message: "You already have an advance in progress.",
      });
    }

    return res.status(500).json({
      success: false,
      reason_code: "INTERNAL_ERROR",
      message: "Unable to request an advance.",
      error: error.message,
    });
  }
};



export const repaymentResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { result } = req.body ?? {};

    // Validate advance ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_ADVANCE_ID",
        message: "Invalid advance ID.",
      });
    }

    // Validate bank response
    if (!["SUCCESS", "FAILED"].includes(result)) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_REPAYMENT_RESULT",
        message: "Result must be SUCCESS or FAILED.",
      });
    }

    const newStatus =
      result === "SUCCESS"
        ? "REPAID"
        : "REPAYMENT_FAILED";

    // Define allowed state transitions
    const allowedStatuses =
      result === "SUCCESS"
        ? ["REQUESTED", "REPAYMENT_FAILED"]
        : ["REQUESTED"];

    // Atomically update the advance
    let advance = await Advance.findOneAndUpdate(
      {
        _id: id,
        status: { $in: allowedStatuses },
      },
      {
        $set: {
          status: newStatus,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    const statusChanged = Boolean(advance);

    // Handle repeated results or completed repayments
    if (!advance) {
      advance = await Advance.findById(id);

      if (!advance) {
        return res.status(404).json({
          success: false,
          reason_code: "ADVANCE_NOT_FOUND",
          message: "Advance not found.",
        });
      }
    }

    let message;

    if (!statusChanged) {
      message =
        "Repayment result already processed. No changes made.";
    } else if (advance.status === "REPAID") {
      message =
        "Repayment successful. You can request a new advance if eligible.";
    } else {
      message =
        "Repayment was unsuccessful. Your amount remains unchanged. Please resolve your repayment before requesting another advance.";
    }

    return res.status(200).json({
      success: true,
      message,
      status_changed: statusChanged,
      data: {
        _id: advance._id.toString(),
        user_id: advance.user_id.toString(),
        amount: Number(advance.amount.toString()),
        status: advance.status,
        repayment_date:
          advance.repayment_date.toISOString(),
        created_at: advance.created_at.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error processing repayment:", error);

    return res.status(500).json({
      success: false,
      reason_code: "INTERNAL_ERROR",
      message: "Unable to process repayment.",
    });
  }
};


export const getAdvanceHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_USER_ID",
        message: "Invalid user ID.",
      });
    }

    const user = await users.exists({ _id: userId });

    if (!user) {
      return res.status(404).json({
        success: false,
        reason_code: "USER_NOT_FOUND",
        message: "User not found.",
      });
    }

    const advances = await Advance.find({
      user_id: userId,
    })
      .sort({ created_at: -1 })
      .lean();

    const history = advances.map((advance) => ({
      _id: advance._id.toString(),
      user_id: advance.user_id.toString(),
      amount: Number(advance.amount.toString()),
      status: advance.status,
      repayment_date: advance.repayment_date.toISOString(),
      created_at: advance.created_at.toISOString(),
    }));

    const outstandingAdvance = history.find(
      (advance) =>
        ["REQUESTED", "REPAYMENT_FAILED"].includes(
          advance.status
        )
    ) || null;

    return res.status(200).json({
      success: true,
      data: {
        total: history.length,
        outstanding_advance: outstandingAdvance,
        history,
      },
    });
  } catch (error) {
    console.error("Error fetching advance history:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch advance history.",
    });
  }
};

