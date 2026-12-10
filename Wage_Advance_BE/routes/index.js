import { Router } from "express";
import { uploadCSV } from "../controllers/upload-csv.js";
import upload from "../middleware/upload.js";
import { getPayroll } from "../controllers/payroll.js";
import {
    getAdvanceHistory,
  getAdvanceLimit,
  repaymentResult,
  requestAdvance,
} from "../controllers/advances.js";
import { getUsers } from "../controllers/users.js";

const router = Router();

router.post("/:userId/upload-csv", upload.single("file"), uploadCSV);
router.get("/users", getUsers);
router.get("/payroll/:userId", getPayroll);
router.get("/advances/:userId/limit", getAdvanceLimit);
router.post("/advances/:userId/request", requestAdvance);
router.post("/advances/:id/repayment-result", repaymentResult);

router.get("/advances/:userId/history", getAdvanceHistory);

export default router;
