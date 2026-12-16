import mongoose from "mongoose";
import Item from "../models/Item.js";
import { emitItemEvent, emitNotification } from "../config/socket.js";

/**
 * Helper to validate MongoDB ObjectId strings.
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Escapes special RegExp characters to prevent ReDoS / unsafe regex queries.
 */
const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ALLOWED_TYPES = ["lost", "found"];
const ALLOWED_STATUSES = ["open", "claimed", "returned"];
const ALLOWED_CATEGORIES = [
  "Electronics",
  "ID Card / Documents",
  "Books & Notes",
  "Accessories",
  "Keys",
  "Bags & Wallets",
  "Clothing",
  "Other",
];
const ALLOWED_SORT_FIELDS = ["createdAt", "title", "category", "date"];
const MAX_LIMIT = 50;

/**
 * Builds a public-safe item payload for Socket.IO broadcasts.
 */
const toPublicItem = (item) => ({
  _id: item._id,
  title: item.title,
  type: item.type,
  category: item.category,
  description: item.description,
  location: item.location,
  date: item.date,
  contactInfo: item.contactInfo,
  status: item.status,
  createdBy: item.createdBy,
  createdByName: item.createdByName,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

/**
 * @desc    Add a new lost or found item
 * @route   POST /api/items
 * @access  Private
 */
export const createItem = async (req, res, next) => {
  try {
    const { title, type, category, description, location, date, contactInfo } =
      req.body;

    const item = await Item.create({
      title,
      type,
      category,
      description,
      location,
      date,
      contactInfo,
      createdBy: req.user._id,
      createdByName: req.user.name,
    });

    const publicItem = toPublicItem(item);
    emitItemEvent("newItem", publicItem);
    emitNotification({
      type: "info",
      message: `New ${publicItem.type} item reported: ${publicItem.title}`,
      itemId: publicItem._id,
      itemType: publicItem.type,
    });

    res.status(201).json({
      success: true,
      message: "Item reported successfully",
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get live item statistics calculated directly from MongoDB
 * @route   GET /api/items/stats
 * @access  Public
 */
export const getItemStats = async (req, res, next) => {
  try {
    const [total, lost, found, resolved] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ type: "lost" }),
      Item.countDocuments({ type: "found" }),
      Item.countDocuments({ status: { $in: ["claimed", "returned"] } }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        lost,
        found,
        resolved,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve reported items with search, multi-field filters, sorting, and pagination
 * @route   GET /api/items
 * @access  Public
 */
export const getItems = async (req, res, next) => {
  try {
    const filter = {};

    // 1. Keyword search across title, description, category, and location
    if (req.query.search !== undefined) {
      const search = String(req.query.search).trim();
      if (search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search query cannot exceed 100 characters.",
        });
      }
      if (search.length > 0) {
        const regex = new RegExp(escapeRegex(search), "i");
        filter.$or = [
          { title: regex },
          { description: regex },
          { category: regex },
          { location: regex },
        ];
      }
    }

    // 2. Multi-field filters
    if (req.query.type !== undefined && String(req.query.type).trim() !== "") {
      const typeValue = String(req.query.type).trim().toLowerCase();
      if (!ALLOWED_TYPES.includes(typeValue)) {
        return res.status(400).json({
          success: false,
          message: "Invalid type filter. Allowed values: 'lost' or 'found'.",
        });
      }
      filter.type = typeValue;
    }

    if (
      req.query.status !== undefined &&
      String(req.query.status).trim() !== ""
    ) {
      const statusValue = String(req.query.status).trim().toLowerCase();
      if (!ALLOWED_STATUSES.includes(statusValue)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid status filter. Allowed values: 'open', 'claimed', or 'returned'.",
        });
      }
      filter.status = statusValue;
    }

    if (
      req.query.category !== undefined &&
      String(req.query.category).trim() !== ""
    ) {
      const categoryValue = String(req.query.category).trim();
      if (!ALLOWED_CATEGORIES.includes(categoryValue)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter.",
        });
      }
      filter.category = categoryValue;
    }

    if (
      req.query.location !== undefined &&
      String(req.query.location).trim() !== ""
    ) {
      const locationValue = String(req.query.location).trim();
      if (locationValue.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Location filter cannot exceed 100 characters.",
        });
      }
      filter.location = new RegExp(escapeRegex(locationValue), "i");
    }

    // Date range filter (dateFrom / dateTo)
    const hasDateFrom =
      req.query.dateFrom !== undefined &&
      String(req.query.dateFrom).trim() !== "";
    const hasDateTo =
      req.query.dateTo !== undefined && String(req.query.dateTo).trim() !== "";

    if (hasDateFrom || hasDateTo) {
      const dateQuery = {};
      if (hasDateFrom) {
        const from = new Date(String(req.query.dateFrom).trim());
        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid dateFrom value. Expected YYYY-MM-DD format.",
          });
        }
        from.setUTCHours(0, 0, 0, 0);
        dateQuery.$gte = from;
      }

      if (hasDateTo) {
        const to = new Date(String(req.query.dateTo).trim());
        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid dateTo value. Expected YYYY-MM-DD format.",
          });
        }
        to.setUTCHours(23, 59, 59, 999);
        dateQuery.$lte = to;
      }

      if (dateQuery.$gte && dateQuery.$lte && dateQuery.$gte > dateQuery.$lte) {
        return res.status(400).json({
          success: false,
          message: "dateFrom cannot be later than dateTo.",
        });
      }

      filter.date = dateQuery;
    }

    // 3. Sorting (whitelisted fields + stable secondary sort)
    const sortBy = req.query.sortBy
      ? String(req.query.sortBy).trim()
      : "createdAt";
    if (!ALLOWED_SORT_FIELDS.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: `Invalid sortBy field. Allowed values: ${ALLOWED_SORT_FIELDS.join(", ")}.`,
      });
    }

    const sortOrder = req.query.sortOrder
      ? String(req.query.sortOrder).trim().toLowerCase()
      : "desc";
    if (!["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sortOrder. Allowed values: 'asc' or 'desc'.",
      });
    }

    const sortDir = sortOrder === "asc" ? 1 : -1;
    const sortOptions =
      sortBy === "createdAt"
        ? { createdAt: sortDir, _id: sortDir }
        : { [sortBy]: sortDir, createdAt: -1, _id: -1 };

    // 4. Pagination
    let currentPage = 1;
    if (req.query.page !== undefined && String(req.query.page).trim() !== "") {
      const parsedPage = Number(req.query.page);
      if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid page number. Must be a positive integer.",
        });
      }
      currentPage = parsedPage;
    }

    let limit = 10;
    if (
      req.query.limit !== undefined &&
      String(req.query.limit).trim() !== ""
    ) {
      const parsedLimit = Number(req.query.limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid limit value. Must be a positive integer.",
        });
      }
      limit = Math.min(parsedLimit, MAX_LIMIT);
    }

    const totalItems = await Item.countDocuments(filter);
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
    const skip = (currentPage - 1) * limit;

    const items = await Item.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
      pagination: {
        currentPage,
        limit,
        totalItems,
        totalPages,
        hasNextPage: totalPages > 0 && currentPage < totalPages,
        hasPreviousPage: currentPage > 1 && totalPages > 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve a single item by its ID
 * @route   GET /api/items/:id
 * @access  Public
 */
export const getItemById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID format",
      });
    }

    const item = await Item.findById(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing item by its ID (owner only)
 * @route   PUT /api/items/:id
 * @access  Private (owner only)
 */
export const updateItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID format",
      });
    }

    const existingItem = await Item.findById(id);

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (
      !existingItem.createdBy ||
      existingItem.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only update items that you reported",
      });
    }

    const allowedFields = [
      "title",
      "type",
      "category",
      "description",
      "location",
      "date",
      "contactInfo",
      "status",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one valid field to update",
      });
    }

    const item = await Item.findByIdAndUpdate(id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    const publicItem = toPublicItem(item);
    emitItemEvent("itemUpdated", publicItem);
    emitNotification({
      type: "info",
      message: `Item updated: ${publicItem.title} (Status: ${publicItem.status})`,
      itemId: publicItem._id,
      itemType: publicItem.type,
    });

    res.status(200).json({
      success: true,
      message: "Item updated successfully",
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an item by its ID (owner only)
 * @route   DELETE /api/items/:id
 * @access  Private (owner only)
 */
export const deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID format",
      });
    }

    const existingItem = await Item.findById(id);

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (
      !existingItem.createdBy ||
      existingItem.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only delete items that you reported",
      });
    }

    const deletedPayload = {
      id: existingItem._id.toString(),
      type: existingItem.type,
      title: existingItem.title,
    };

    await existingItem.deleteOne();

    emitItemEvent("itemDeleted", deletedPayload);
    emitNotification({
      type: "info",
      message: `Item removed: ${deletedPayload.title}`,
      itemId: deletedPayload.id,
      itemType: deletedPayload.type,
    });

    res.status(200).json({
      success: true,
      message: "Item deleted successfully",
      data: { id: existingItem._id },
    });
  } catch (error) {
    next(error);
  }
};
