import mongoose from "mongoose";

const depositSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    deposit_date: {
      type: Date,
      required: true,
      index: true,
    },
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
    },
    transaction_hash: {
      type: String,
      required: true,
      immutable: true,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
);

// Prevent duplicate transactions for the same user
depositSchema.index({ user_id: 1, transaction_hash: 1 }, { unique: true });

export default mongoose.model("Deposit", depositSchema);
