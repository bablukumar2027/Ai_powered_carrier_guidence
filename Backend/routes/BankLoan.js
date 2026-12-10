import express from "express";
const router = express.Router();

import {
  addBankScheme,
  getBankSchemes,
  getBankSchemeById,
  updateBankScheme,
  deleteBankScheme,
} from "../Controllers/BankLoan.js";

router.get("/", getBankSchemes);
router.get("/:id", getBankSchemeById);
router.post("/", addBankScheme);
router.put("/:id", updateBankScheme);
router.delete("/:id", deleteBankScheme);

export default router;