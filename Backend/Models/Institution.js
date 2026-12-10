// Institution.js
import mongoose from 'mongoose';

const institutionSchema = new mongoose.Schema({
    institutionId: { type: String, required: true, unique: true },
    institutionName: { type: String, required: true },
    institutionType: { type: String, enum: ['school', 'college'], required: true },

    address: {
        street: { type: String, required: true },
        city:   { type: String, required: true },
        state:  { type: String, required: true },
        pincode:{ type: String, required: true }
    },

    principalName: { type: String, required: true },
    principalContact: { type: String, required: true },

    adminEmail: { type: String, required: true, unique: true },
    adminPassword: { type: String, required: true },   // ❗Do NOT auto-hash here
    website: { type: String }, // Optional website field

    classes: {
        primary: { type: Boolean, default: false },
        middle: { type: Boolean, default: false },
        secondary: { type: Boolean, default: false },
        higherSecondary: { type: Boolean, default: false }
    },

    degrees: [{
        type: String,
        enum: ['BA','BSc','BCom','BBA','BCA','BE','B.Tech','MA','MSc','MCom','MBA','MCA','ME','M.Tech','PhD']
    }],

    counsellors: [
        {
            name: { type: String, required: true },
            phoneNumber: { type: String, required: true },
            email: { type: String, required: true },
            password: { type: String, required: true },
            date: { type: Date, default: Date.now },
            // Access control for missing students
            hasAccessToMissingStudents: { type: Boolean, default: true },
            assignedSchools: [{ type: String }], // For multi-school counsellors
            lastLogin: { type: Date },
            isActive: { type: Boolean, default: true }
        }
    ],

    date: { type: Date, default: Date.now }
});

export default mongoose.models.Institution ||
  mongoose.model('Institution', institutionSchema);
