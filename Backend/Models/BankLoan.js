import mongoose from "mongoose";

const BankSchemeSchema = new mongoose.Schema(
  {
    bankName: { type: String, required: true },
    schemeName: { type: String, required: true },
    interestRate: { type: String, required: true },
    maxAmount: { type: String, required: true },
    website: { type: String, required: true },
    logo: { type: String, default: "🏦" },
  },
  { timestamps: true }
);

const BankScheme = mongoose.model("BankScheme", BankSchemeSchema);

export default BankScheme;