// models/schollegeMod.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const schollegeUserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

userType: {
        type: String,
        enum: ['school', 'college', 'counsellor'],
        required: true
    },

    institutionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Institution',   // Institution name correct here
        required: true
    },

    date: {
        type: Date,
        default: Date.now
    }
});

// Hash password before saving
schollegeUserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);

    next();
});

// Compare password method
schollegeUserSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password);
};

const SchollegeUser = mongoose.model('SchollegeUser', schollegeUserSchema);

export default SchollegeUser;
