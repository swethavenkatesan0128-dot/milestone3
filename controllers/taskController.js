const mongoose = require("mongoose");
const Task = require("../models/taskModel");

const allowedStatuses = ["Pending", "In Progress", "Completed"];
const allowedPriorities = ["Low", "Medium", "High"];

function validateTaskInput(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate && (!body.title || !String(body.title).trim())) {
    errors.push("Title is required");
  }
  if (body.status !== undefined && !allowedStatuses.includes(body.status)) {
    errors.push("Status must be Pending, In Progress or Completed");
  }
  if (body.priority !== undefined && !allowedPriorities.includes(body.priority)) {
    errors.push("Priority must be Low, Medium or High");
  }
  if (body.dueDate !== undefined && body.dueDate !== null &&
      (Number.isNaN(Date.parse(body.dueDate)))) {
    errors.push("dueDate must be a valid date");
  }
  if (isUpdate) {
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    if (!Object.keys(body).some((key) => allowed.includes(key))) {
      errors.push("Provide at least one valid field to update");
    }
    for (const key of Object.keys(body)) {
      if (!allowed.includes(key)) errors.push(`Unknown field: ${key}`);
    }
  }
  return errors;
}

// POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const errors = validateTaskInput(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });

    const task = await Task.create({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      dueDate: req.body.dueDate || null
    });
    res.status(201).json({ success: true, message: "Task created successfully", data: task });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks
exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort = "latest", page = "1", limit = "10" } = req.query;
    const filter = {};

    if (status) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status filter" });
      }
      filter.status = status;
    }
    if (priority) {
      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({ success: false, message: "Invalid priority filter" });
      }
      filter.priority = priority;
    }
    if (search) filter.title = { $regex: search, $options: "i" };

    const sortOptions = {
      latest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      dueDate: { dueDate: 1 }
    };
    if (!sortOptions[sort]) {
      return res.status(400).json({ success: false, message: "sort must be latest, oldest or dueDate" });
    }

    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const total = await Task.countDocuments(filter);
    const tasks = await Task.find(filter)
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / pageSize),
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
exports.getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const errors = validateTaskInput(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });

    const update = {};
    ["title", "description", "status", "priority", "dueDate"].forEach((key) => {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    });
    if (typeof update.title === "string") update.title = update.title.trim();

    const task = await Task.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task updated successfully", data: task });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task deleted successfully", data: task });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/stats
exports.getTaskStats = async (req, res, next) => {
  try {
    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "In Progress" }),
      Task.countDocuments({ status: "Completed" })
    ]);
    res.status(200).json({
      success: true,
      data: { total, pending, inProgress, completed }
    });
  } catch (error) {
    next(error);
  }
};
