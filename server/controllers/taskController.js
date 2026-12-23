import mongoose from 'mongoose';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';

const ALLOWED_SORT_FIELDS = ['createdAt', 'updatedAt', 'dueDate', 'title', 'priority', 'status'];
const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getStartOfTodayUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function parseDueDate(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return null;
  }

  const parsed = new Date(rawValue);
  if (Number.isNaN(parsed.getTime())) {
    throw createHttpError(400, 'Due date must be a valid date');
  }
  return parsed;
}

function validateTaskId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `Invalid task ID format: ${id}`);
  }
}

/**
 * @desc    Retrieve tasks with search, filtering, sorting, and pagination
 * @route   GET /api/tasks
 */
export const getTasks = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    priority,
    overdue,
    dueWithinDays,
    sortBy = 'createdAt',
    order = 'desc',
    page = '1',
    limit = '10',
  } = req.query;

  const filter = {};

  // When authenticated, show the user's own tasks plus any legacy unowned tasks
  if (req.user) {
    filter.$or = [{ owner: req.user._id }, { owner: null }];
  }

  if (search && typeof search === 'string' && search.trim()) {
    const safePattern = escapeRegex(search.trim());
    const searchClause = {
      $or: [
        { title: { $regex: safePattern, $options: 'i' } },
        { description: { $regex: safePattern, $options: 'i' } },
      ],
    };
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, searchClause];
      delete filter.$or;
    } else {
      filter.$or = searchClause.$or;
    }
  }

  if (status) {
    if (!TASK_STATUSES.includes(status)) {
      throw createHttpError(400, `Invalid status filter. Allowed values: ${TASK_STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (priority) {
    if (!TASK_PRIORITIES.includes(priority)) {
      throw createHttpError(400, `Invalid priority filter. Allowed values: ${TASK_PRIORITIES.join(', ')}`);
    }
    filter.priority = priority;
  }

  const startOfToday = getStartOfTodayUTC();

  if (overdue === 'true') {
    filter.status = { $ne: 'Completed' };
    filter.dueDate = { $ne: null, $lt: startOfToday };
  }

  if (dueWithinDays !== undefined) {
    const days = Number.parseInt(dueWithinDays, 10);
    if (Number.isNaN(days) || days < 1 || days > 90) {
      throw createHttpError(400, 'dueWithinDays must be an integer between 1 and 90');
    }
    const windowEnd = new Date(startOfToday);
    windowEnd.setUTCDate(windowEnd.getUTCDate() + days + 1);
    filter.status = { $ne: 'Completed' };
    filter.dueDate = { $ne: null, $lt: windowEnd };
  }

  if (!ALLOWED_SORT_FIELDS.includes(sortBy)) {
    throw createHttpError(400, `Invalid sortBy field. Allowed values: ${ALLOWED_SORT_FIELDS.join(', ')}`);
  }

  if (order !== 'asc' && order !== 'desc') {
    throw createHttpError(400, 'order must be either "asc" or "desc"');
  }

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;
  const sortDirection = order === 'asc' ? 1 : -1;

  let tasks;
  let total;

  // Use aggregation for logical priority ranking and null-last dueDate sorting
  if (sortBy === 'priority') {
    const [result] = await Task.aggregate([
      { $match: filter },
      {
        $addFields: {
          priorityRank: {
            $switch: {
              branches: [
                { case: { $eq: ['$priority', 'High'] }, then: PRIORITY_RANK.High },
                { case: { $eq: ['$priority', 'Medium'] }, then: PRIORITY_RANK.Medium },
                { case: { $eq: ['$priority', 'Low'] }, then: PRIORITY_RANK.Low },
              ],
              default: 0,
            },
          },
        },
      },
      { $sort: { priorityRank: sortDirection, createdAt: -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limitNum }, { $project: { priorityRank: 0 } }],
          meta: [{ $count: 'total' }],
        },
      },
    ]);

    tasks = result.data;
    total = result.meta[0]?.total || 0;
  } else if (sortBy === 'dueDate') {
    const [result] = await Task.aggregate([
      { $match: filter },
      {
        $addFields: {
          hasDueDate: { $cond: [{ $eq: ['$dueDate', null] }, 1, 0] },
        },
      },
      { $sort: { hasDueDate: 1, dueDate: sortDirection, createdAt: -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limitNum }, { $project: { hasDueDate: 0 } }],
          meta: [{ $count: 'total' }],
        },
      },
    ]);

    tasks = result.data;
    total = result.meta[0]?.total || 0;
  } else {
    [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ [sortBy]: sortDirection, _id: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Task.countDocuments(filter),
    ]);
  }

  const totalPages = Math.ceil(total / limitNum) || 0;

  res.status(200).json({
    success: true,
    data: tasks,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

/**
 * @desc    Retrieve aggregated dashboard statistics computed from MongoDB
 * @route   GET /api/tasks/stats
 */
export const getTaskStats = asyncHandler(async (req, res) => {
  const startOfToday = getStartOfTodayUTC();
  const matchOwner = req.user ? { $or: [{ owner: req.user._id }, { owner: null }] } : {};

  const [aggregated] = await Task.aggregate([
    { $match: matchOwner },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              pending: {
                $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
              },
              inProgress: {
                $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
              },
              completed: {
                $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
              },
              overdue: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $ne: ['$status', 'Completed'] },
                        { $ne: ['$dueDate', null] },
                        { $lt: ['$dueDate', startOfToday] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        priorities: [
          {
            $group: {
              _id: '$priority',
              count: { $sum: 1 },
            },
          },
        ],
        recentTasks: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              title: 1,
              priority: 1,
              status: 1,
              dueDate: 1,
              createdAt: 1,
              updatedAt: 1,
            },
          },
        ],
        upcomingDeadlines: [
          {
            $match: {
              status: { $ne: 'Completed' },
              dueDate: { $ne: null },
            },
          },
          { $sort: { dueDate: 1 } },
          { $limit: 5 },
          {
            $project: {
              title: 1,
              priority: 1,
              status: 1,
              dueDate: 1,
              createdAt: 1,
            },
          },
        ],
      },
    },
  ]);

  const counts = aggregated.totals[0] || {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
  };

  const priorityMap = { Low: 0, Medium: 0, High: 0 };
  for (const item of aggregated.priorities) {
    if (Object.prototype.hasOwnProperty.call(priorityMap, item._id)) {
      priorityMap[item._id] = item.count;
    }
  }

  const completionPercentage =
    counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      total: counts.total,
      pending: counts.pending,
      inProgress: counts.inProgress,
      completed: counts.completed,
      overdue: counts.overdue,
      completionPercentage,
      priorityDistribution: priorityMap,
      statusDistribution: [
        { name: 'Pending', value: counts.pending },
        { name: 'In Progress', value: counts.inProgress },
        { name: 'Completed', value: counts.completed },
      ],
      recentTasks: aggregated.recentTasks,
      upcomingDeadlines: aggregated.upcomingDeadlines,
    },
  });
});

/**
 * @desc    Retrieve a single task by MongoDB ID
 * @route   GET /api/tasks/:id
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateTaskId(id);

  const task = await Task.findById(id).lean();
  if (!task) {
    throw createHttpError(404, 'Task not found');
  }
  if (req.user && task.owner && String(task.owner) !== String(req.user._id)) {
    throw createHttpError(403, 'You do not have permission to view this task');
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 */
export const createTask = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    throw createHttpError(400, 'Request body must be a valid JSON object');
  }

  const { title, description, priority, status, dueDate } = req.body;

  if (title !== undefined && typeof title !== 'string') {
    throw createHttpError(400, 'Task title must be a string');
  }

  if (description !== undefined && typeof description !== 'string') {
    throw createHttpError(400, 'Description must be a string');
  }

  const payload = {
    title,
    description: description ?? '',
    dueDate: parseDueDate(dueDate),
    owner: req.user ? req.user._id : null,
  };

  if (priority !== undefined) payload.priority = priority;
  if (status !== undefined) payload.status = status;

  const task = await Task.create(payload);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

/**
 * @desc    Update an existing task
 * @route   PUT /api/tasks/:id
 */
export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateTaskId(id);

  if (!req.body || typeof req.body !== 'object') {
    throw createHttpError(400, 'Request body must be a valid JSON object');
  }

  const allowedFields = ['title', 'description', 'priority', 'status', 'dueDate'];
  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      if (field === 'dueDate') {
        updates.dueDate = parseDueDate(req.body.dueDate);
      } else if (field === 'title' && typeof req.body.title !== 'string') {
        throw createHttpError(400, 'Task title must be a string');
      } else if (field === 'description' && typeof req.body.description !== 'string') {
        throw createHttpError(400, 'Description must be a string');
      } else {
        updates[field] = req.body[field];
      }
    }
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'Provide at least one valid field to update');
  }

  const existing = await Task.findById(id).lean();
  if (!existing) {
    throw createHttpError(404, 'Task not found');
  }
  if (req.user && existing.owner && String(existing.owner) !== String(req.user._id)) {
    throw createHttpError(403, 'You do not have permission to update this task');
  }

  const task = await Task.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
});

/**
 * @desc    Delete an existing task
 * @route   DELETE /api/tasks/:id
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateTaskId(id);

  const existing = await Task.findById(id).lean();
  if (!existing) {
    throw createHttpError(404, 'Task not found');
  }
  if (req.user && existing.owner && String(existing.owner) !== String(req.user._id)) {
    throw createHttpError(403, 'You do not have permission to delete this task');
  }

  const task = await Task.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: { _id: task._id },
  });
});
