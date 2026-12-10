import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SchollegeUser from "../Models/schollegeMod.js";
import Institution from "../Models/Institution.js";
import School from "../Models/School.js";
import College from "../Models/College.js";

/* ---------------------------------------------------------
   REGISTER INSTITUTION
--------------------------------------------------------- */
export const registerInstitution = async (req, res) => {
  try {
    console.log("Received request body:", JSON.stringify(req.body, null, 2));
    
    const {
      userType,
      institutionId,
      institutionName,
      address,
      city,
      state,
      pincode,
      website,
      principalName,
      principalContact,
      adminEmail,
      adminPassword,
      classes,
      degrees,
    } = req.body;

    let institution = await Institution.findOne({ adminEmail });

    if (institution) {
      return res.status(400).json({
        message: "Institution with this admin email already exists",
      });
    }

    // Handle address properly - if address is an object, use its properties
    let addressData = {
      street: "",
      city: "",
      state: "",
      pincode: ""
    };

    if (typeof address === 'object' && address !== null) {
      addressData.street = address.street || "";
      addressData.city = address.city || city || "";
      addressData.state = address.state || state || "";
      addressData.pincode = address.pincode || pincode || "";
    } else {
      addressData.street = address || "";
      addressData.city = city || "";
      addressData.state = state || "";
      addressData.pincode = pincode || "";
    }

    // For School model, we need to extract state and district from address
    if (userType === "school") {
      addressData.state = addressData.state; // Use state for School model
      addressData.district = addressData.city; // Use city as district for School model
    } else {
      addressData.state = addressData.state; // For college, use state
      addressData.district = addressData.city; // For college, use city as district
    }

    console.log("Processed address data:", addressData);

    institution = new Institution({
      institutionId,
      institutionName,
      institutionType: userType,
      address: addressData,
      website,
      principalName,
      principalContact,
      adminEmail,
      adminPassword,
      classes:
        userType === "school"
          ? classes
          : { primary: false, middle: false, secondary: false, higherSecondary: false },
      degrees: userType === "college" ? degrees : [],
    });

    await institution.save();

    // Create SchollegeUser with proper institutionId reference
    const schollegeUser = new SchollegeUser({
      name: principalName,
      email: adminEmail,
      password: adminPassword, // Will be hashed by pre-save hook
      phone: principalContact,
      address: `${addressData.street}, ${addressData.city}, ${addressData.state} - ${addressData.pincode}`,
      userType: userType,
      institutionId: institution._id, // Reference to the Institution document
      date: new Date()
    });

    await schollegeUser.save();

    // Also save to main School/College collections for student search
    // Use the complete form data that matches government form structure
    if (userType === "school") {
      const school = new School({
        name: req.body.name || institutionName,
        state: req.body.state || state,
        district: req.body.district || city,
        category: req.body.category || (classes.primary ? "Primary" : classes.secondary ? "Secondary" : "Higher Secondary"),
        minClass: req.body.minClass || (classes.primary ? 1 : classes.middle ? 6 : classes.secondary ? 9 : 11),
        maxClass: req.body.maxClass || (classes.primary ? 5 : classes.middle ? 8 : classes.secondary ? 10 : 12),
        location: req.body.location || `${address}, ${city}, ${state}`,
        website: req.body.website || website || "",
        notes: req.body.notes || ""
      });
      await school.save();
    } else if (userType === "college") {
      const college = new College({
        name: req.body.name || institutionName,
        state: req.body.state || state,
        district: req.body.district || city,
        category: req.body.category || (classes.primary ? "Primary" : classes.secondary ? "Secondary" : "Higher Secondary"),
        minClass: req.body.minClass || (classes.primary ? 1 : classes.middle ? 6 : classes.secondary ? 9 : 11),
        maxClass: req.body.maxClass || (classes.primary ? 5 : classes.middle ? 8 : classes.secondary ? 10 : 12),
        location: req.body.location || `${address}, ${city}, ${state}`,
        website: req.body.website || website || "",
        notes: req.body.notes || ""
      });
      await college.save();
    }

    const token = jwt.sign({ 
      user: { 
        id: schollegeUser.id,
        institutionId: schollegeUser.institutionId,
        userType: schollegeUser.userType
      } 
    }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({
      token,
      user: {
        id: schollegeUser.id,
        name: schollegeUser.name,
        email: schollegeUser.email,
        userType: schollegeUser.userType,
        institutionId: schollegeUser.institutionId,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Duplicate field: Institution ID or Admin Email exists",
      });
    }

    res.status(500).json({ message: "Server error: " + error.message });
  }
};

/* ---------------------------------------------------------
   LOGIN INSTITUTION ADMIN
--------------------------------------------------------- */
export const loginInstitution = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Login attempt for email:", email);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const cleanPassword = password.trim();

    let schollegeUser = await SchollegeUser.findOne({ email });
    if (!schollegeUser) {
      console.log("SchollegeUser not found for email:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    console.log("SchollegeUser found:", schollegeUser.email, "UserType:", schollegeUser.userType);

    const isMatch = await schollegeUser.comparePassword(cleanPassword);

    if (!isMatch) {
      console.log("Password mismatch for email:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ 
      user: { 
        id: schollegeUser.id,
        institutionId: schollegeUser.institutionId,
        userType: schollegeUser.userType
      } 
    }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    console.log("Login successful for:", schollegeUser.email);

    res.json({
      success: true,
      token,
      user: {
        id: schollegeUser.id,
        name: schollegeUser.name,
        email: schollegeUser.email,
        userType: schollegeUser.userType,
        institutionId: schollegeUser.institutionId,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error: " + error.message });
  }
};

/* ---------------------------------------------------------
   COUNSELLOR LOGIN
--------------------------------------------------------- */
export const counsellorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Counsellor login attempt for email:", email);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // First try to find counsellor in SchollegeUser collection
    let schollegeUser = await SchollegeUser.findOne({ email, userType: "counsellor" });
    
    if (!schollegeUser) {
      // If not found in SchollegeUser collection, try Institution collection
      let institution = await Institution.findOne({ "counsellors.email": email });
      
      if (!institution) {
        console.log("Counsellor not found for email:", email);
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const counsellor = institution.counsellors.find(
        (c) => c.email === email
      );

      if (!counsellor) {
        console.log("Counsellor not found in institution for email:", email);
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, counsellor.password);

      if (!isMatch) {
        console.log("Password mismatch for counsellor email:", email);
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign(
        {
          user: {
            id: counsellor._id,
            email: counsellor.email,
            institutionId: institution._id,
            userType: "counsellor",
          },
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      console.log("Counsellor login successful for:", email);

      return res.json({
        success: true,
        token,
        user: {
          id: counsellor._id,
          name: counsellor.name,
          email: counsellor.email,
          userType: "counsellor",
          institutionId: institution._id,
        },
      });
    }

    // If found in SchollegeUser collection
    const isMatch = await schollegeUser.comparePassword(password);

    if (!isMatch) {
      console.log("Password mismatch for counsellor email:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ 
      user: { 
        id: schollegeUser.id,
        institutionId: schollegeUser.institutionId,
        userType: schollegeUser.userType
      } 
    }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    console.log("Counsellor login successful for:", email);

    res.json({
      success: true,
      token,
      user: {
        id: schollegeUser.id,
        name: schollegeUser.name,
        email: schollegeUser.email,
        userType: schollegeUser.userType,
        institutionId: schollegeUser.institutionId,
      },
    });
  } catch (error) {
    console.error("Counsellor login error:", error.message);
    res.status(500).json({ message: "Server error: " + error.message });
  }
};