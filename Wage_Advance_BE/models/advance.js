import mongoose from "mongoose";

const advanceSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      immutable: true,
    },
    status: {
      type: String,
      enum: ["REQUESTED", "REPAID", "REPAYMENT_FAILED"],
      required: true,
    },
    repayment_date: {
      type: Date,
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

// Allow only one unresolved advance per user
advanceSchema.index(
  { user_id: 1 },
  {
    name: "one_unresolved_advance_per_user",
    unique: true,
    partialFilterExpression: {
      status: {
        $in: ["REQUESTED", "REPAYMENT_FAILED"],
      },
    },
  },
);

export default mongoose.model("Advance", advanceSchema);
