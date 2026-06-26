const Joi = require("joi");

const taskSchema = Joi.object({
    title: Joi.string().min(3).required(),
    description: Joi.string().allow("").optional(),
    
    status: Joi.string().valid("pending", "in-progress", "completed").optional(),

    priority: Joi.string().valid("low", "medium", "high").optional(),

    category: Joi.string().min(2).required(),

    dueDate: Joi.date().optional()
});

module.exports = taskSchema;