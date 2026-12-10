
import crypto from "node:crypto";

const generateTransactionHash = (
  date,
  description,
  amount,
  occurrence = 1
) => {
  return crypto
    .createHash("sha256")
    .update(
      JSON.stringify([
        date,
        description,
        amount,
        occurrence,
      ])
    )
    .digest("hex");
};

export default generateTransactionHash;
