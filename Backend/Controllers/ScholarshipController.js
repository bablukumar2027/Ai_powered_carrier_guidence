import Scholarship from "../Models/scholarship.js";

export const addScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.create(req.body);
    res.status(201).json(scholarship);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getScholarships = async (req, res) => {
  try {
    const scholarships = await Scholarship.find();

    const normalized = scholarships.map((sch) => {
      let originalCategories = [];

      if (Array.isArray(sch.category)) {
        originalCategories = sch.category;
      } else if (typeof sch.category === "string") {
        originalCategories = [sch.category];
      } else {
        originalCategories = ["general"];
      }

      const normalizedCategories = originalCategories.map((cat) => {
        if (!cat) return "general";

        const categoryLower = String(cat).toLowerCase();

        if (
          categoryLower.includes("girl") ||
          categoryLower.includes("female") ||
          categoryLower.includes("woman")
        ) {
          return "girls";
        } else if (
          categoryLower.includes("sc") ||
          categoryLower.includes("scheduled caste")
        ) {
          return "sc";
        } else if (
          categoryLower.includes("st") ||
          categoryLower.includes("scheduled tribe")
        ) {
          return "st";
        } else if (
          categoryLower.includes("obc") ||
          categoryLower.includes("other backward")
        ) {
          return "obc";
        } else if (
          categoryLower.includes("ebc") ||
          categoryLower.includes("economically backward")
        ) {
          return "ebc";
        } else if (categoryLower.includes("general")) {
          return "general";
        }

        return "general";
      });

      const uniqueCategories = [...new Set(normalizedCategories)];

      return {
        ...sch._doc,
        categories: uniqueCategories,
        category: uniqueCategories[0],
        expiryDate: sch.expiryDate
          ? new Date(sch.expiryDate)
          : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      };
    });

    res.json(normalized);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};