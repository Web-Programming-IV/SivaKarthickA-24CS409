import mongoose from "mongoose";
import Item from "../models/Item.js";

/**
 * Helper to validate MongoDB ObjectId strings.
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * @desc    Add a new lost or found item
 * @route   POST /api/items
 * @access  Public (protected in Experiment 4)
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
 * @desc    Retrieve all reported items (supports optional ?type=lost|found and ?status=)
 * @route   GET /api/items
 * @access  Public
 */
export const getItems = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.type) {
      const typeValue = String(req.query.type).toLowerCase();
      if (!["lost", "found"].includes(typeValue)) {
        return res.status(400).json({
          success: false,
          message: "Invalid type filter. Allowed values: 'lost' or 'found'.",
        });
      }
      filter.type = typeValue;
    }

    if (req.query.status) {
      const statusValue = String(req.query.status).toLowerCase();
      if (!["open", "claimed", "returned"].includes(statusValue)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid status filter. Allowed values: 'open', 'claimed', or 'returned'.",
        });
      }
      filter.status = statusValue;
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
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
 * @desc    Update an existing item by its ID
 * @route   PUT /api/items/:id
 * @access  Public (owner-protected in Experiment 4)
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

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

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
 * @desc    Delete an item by its ID
 * @route   DELETE /api/items/:id
 * @access  Public (owner-protected in Experiment 4)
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

    const item = await Item.findByIdAndDelete(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Item deleted successfully",
      data: { id: item._id },
    });
  } catch (error) {
    next(error);
  }
};
