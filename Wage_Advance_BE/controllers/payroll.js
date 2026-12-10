
import mongoose from "mongoose";
import User from "../models/users.js";
import { detectPayroll } from "../services/payroll.js";

export const getPayroll = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        reason_code: "INVALID_USER_ID",
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        reason_code: "USER_NOT_FOUND",
        message: "User not found",
      });
    }

    const payroll = await detectPayroll(userId);

    if (!payroll) {
      return res.status(200).json({
        success: true,
        payroll_detected: false,
        reason_code: "PAYROLL_NOT_DETECTED",
        message: "No regular payroll has been detected.",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      payroll_detected: true,
      message: "Payroll detected successfully",
      data: payroll,
    });
  } catch (error) {
    console.error("Error detecting payroll:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to detect payroll",
    });
  }
};
