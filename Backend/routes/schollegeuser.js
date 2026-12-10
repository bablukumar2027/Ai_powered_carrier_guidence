// routes/schollegeuser.js
import express from 'express';
import auth from '../middleware/schollegeauth.js';
import SchollegeUser from '../Models/schollegeMod.js';

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await SchollegeUser.findById(req.user.id).select('-password');
        res.json(user);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server error');
    }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        const userFields = {};
        if (name) userFields.name = name;
        if (phone) userFields.phone = phone;
        if (address) userFields.address = address;

        let user = await SchollegeUser.findById(req.user.id);

        if (!user) return res.status(404).json({ message: 'User not found' });

        user = await SchollegeUser.findByIdAndUpdate(
            req.user.id,
            { $set: userFields },
            { new: true }
        ).select('-password');

        res.json(user);

    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server error');
    }
});

export default router;
