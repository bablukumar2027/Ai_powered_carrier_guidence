import BankScheme from "../Models/BankLoan.js";

export const getBankSchemes = async (req, res) => {
  try {
    const schemes = await BankScheme.find().sort({ createdAt: -1 });
    res.json(schemes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBankSchemeById = async (req, res) => {
  try {
    const scheme = await BankScheme.findById(req.params.id);
    if (!scheme) return res.status(404).json({ message: "Not found" });
    res.json(scheme);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addBankScheme = async (req, res) => {
  try {
    const scheme = await BankScheme.create(req.body);
    res.status(201).json(scheme);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBankScheme = async (req, res) => {
  try {
    const scheme = await BankScheme.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!scheme) return res.status(404).json({ message: "Not found" });
    res.json(scheme);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBankScheme = async (req, res) => {
  try {
    const scheme = await BankScheme.findByIdAndDelete(req.params.id);
    if (!scheme) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted successfully", scheme });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};