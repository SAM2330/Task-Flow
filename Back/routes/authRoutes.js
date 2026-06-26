const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();



router.post("/register", async (req, res) => {

    try {
        const hashedPassword = await bcrypt.hash(
            req.body.password,
            10
        );

        const user = new User({
            username: req.body.username,
            password: hashedPassword
        });

        await user.save();

        res.json({
            message: "User registered"
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

router.post("/login", async (req, res) => {

    try {
        const user = await User.findOne({
            username: req.body.username
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid username"
            });
        }

        const match = await bcrypt.compare(
            req.body.password,
            user.password
        );

        if (!match) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id
            },
            process.env.JWT_SECRET
        );

        res.json({
            message: "Login successful",
            token
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

module.exports = router;