const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const taskSchema = require("../validation/taskSchema");
const router = express.Router();

router.post(
    "/",
    auth,
    validate(taskSchema),
    async (req, res) => {

        try {
            const task = new Task({
                ...req.body,
                user: req.user.userId
            });

            await task.save();

            res.status(201).json({
                message: "Task created",
                task
            });

        } catch (err) {
            res.status(500).json({
                message: err.message
            });
        }
    }
);

router.get("/", auth, async (req, res) => {

    try {

        const filter = {
            user: req.user.userId
        };

        // FILTER by status
        if (req.query.status) {
            filter.status = req.query.status;
        }

        // FILTER by priority
        if (req.query.priority) {
            filter.priority = req.query.priority;
        }

        // FILTER by category
        if (req.query.category) {
            filter.category = req.query.category;
        }

        // SEARCH by title or description (partial match)
        if (req.query.search) {
            filter.$or = [
                { title: { $regex: req.query.search, $options: "i" } },
                { description: { $regex: req.query.search, $options: "i" } }
            ];
        }

        // SORT
        const sortBy = req.query.sort || "createdAt";
        const sortOrder = req.query.order === "asc" ? 1 : -1;

        // PAGINATION
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const tasks = await Task.find(filter)
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(limit);

        const total = await Task.countDocuments(filter);

        res.json({
            page,
            totalPages: Math.ceil(total / limit),
            totalTasks: total,
            tasks
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

router.put("/:id", auth, async (req, res) => {

    try {

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.userId
            },
            req.body,
            { new: true }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task updated",
            task
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});
router.delete("/:id", auth, async (req, res) => {

    try {

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted"
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

module.exports = router;