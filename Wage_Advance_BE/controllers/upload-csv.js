import mongoose from "mongoose";
import { parse } from "csv-parse/sync";
import Deposit from "../models/deposits.js";
import User from "../models/users.js";
import generateTransactionHash from "../helpers/generate_hash.js";

export const uploadCSV = async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate user ID
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    // Check whether user exists
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Validate uploaded file
    if (!req.file) {
      return res.status(400).json({
        message: "CSV file is required",
      });
    }

    const csvContent = req.file.buffer.toString("utf-8");

    // Parse CSV content
    let records;

    try {
      records = parse(csvContent, {
        columns: (headers) => {
          const requiredHeaders = ["date", "description", "amount"];

          if (
            headers.length !== 3 ||
            !requiredHeaders.every((header) => headers.includes(header))
          ) {
            throw new Error("Invalid CSV headers");
          }

          return headers;
        },
        skip_empty_lines: true,
        trim: true,
        bom: true,
        relax_column_count: true,
      });
    } catch (error) {
      return res.status(400).json({
        message: "Invalid CSV file",
        error: error.message,
      });
    }

    if (!records.length) {
      return res.status(400).json({
        message: "CSV file contains no transactions",
      });
    }

    const operations = [];
    const errors = [];
    const occurrences = new Map();

    for (const [index, record] of records.entries()) {
      const row = index + 1;

      const { date, description, amount } = record;

      // Validate date (YYYY-MM-DD)
      const depositDate = new Date(date);

      if (
        !date ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(depositDate.getTime()) ||
        depositDate.toISOString().slice(0, 10) !== date
      ) {
        errors.push({
          row,
          reason: "Invalid date",
        });

        continue;
      }

      // Validate amount
      if (
        !amount ||
        !/^[+-]?\d+(\.\d{1,2})?$/.test(amount) ||
        !Number.isFinite(Number(amount))
      ) {
        errors.push({
          row,
          reason: "Invalid amount",
        });

        continue;
      }

      // Validate description
      if (!description?.trim()) {
        errors.push({
          row,
          reason: "Invalid description",
        });

        continue;
      }

      const normalizedDescription = description.trim();

      // Normalize amount without floating-point conversion
      const [whole, fraction = ""] = amount.replace(/^[+-]/, "").split(".");

      const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));

      const normalizedAmount =
        (amount.startsWith("-") && cents !== 0n ? "-" : "") +
        String(cents / 100n) +
        "." +
        String(cents % 100n).padStart(2, "0");

      let decimalAmount;

      try {
        decimalAmount = mongoose.Types.Decimal128.fromString(normalizedAmount);
      } catch {
        errors.push({
          row,
          reason: "Invalid amount",
        });

        continue;
      }

      // Track identical transactions within the same file
      const key = JSON.stringify([
        date,
        normalizedDescription,
        normalizedAmount,
      ]);

      const occurrence = (occurrences.get(key) || 0) + 1;

      occurrences.set(key, occurrence);

      // Generate unique transaction hash
      const transactionHash = generateTransactionHash(
        date,
        normalizedDescription,
        normalizedAmount,
        occurrence,
      );

      // Insert only if transaction does not exist
      operations.push({
        updateOne: {
          filter: {
            user_id: user._id,
            transaction_hash: transactionHash,
          },
          update: {
            $setOnInsert: {
              user_id: user._id,
              deposit_date: depositDate,
              description: normalizedDescription,
              amount: decimalAmount,
              transaction_hash: transactionHash,
            },
          },
          upsert: true,
          timestamps: false,
        },
      });
    }

    // Execute database operations
    let imported = 0;

    if (operations.length > 0) {
      const now = new Date();

      for (const operation of operations) {
        Object.assign(operation.updateOne.update.$setOnInsert, {
          created_at: now,
          updated_at: now,
        });
      }

      const result = await Deposit.bulkWrite(operations, { ordered: false });

      imported = result.upsertedCount;
    }

    const duplicates = operations.length - imported;
    const skipped = errors.length;

    const errorSummary = errors
      .map(({ row, reason }) => `row ${row}: ${reason}`)
      .join(", ");

    return res.status(200).json({
      success: true,
      message:
        `${imported} imported, ${skipped} skipped, ` +
        `${duplicates} duplicates` +
        (errors.length ? ` (${errorSummary})` : ""),
      data: {
        total_rows: records.length,
        imported,
        skipped,
        duplicates,
        errors,
      },
    });
  } catch (error) {
    console.error("Error uploading CSV:", error);

    return res.status(500).json({
      success: false,
      message: "Error uploading CSV",
    });
  }
};
