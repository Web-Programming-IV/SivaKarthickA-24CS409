import express from "express";
import {
  createItem,
  getItems,
  getItemStats,
  getItemById,
  updateItem,
  deleteItem,
} from "../controllers/itemController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Live database statistics (must be defined before /:id)
router.get("/stats", getItemStats);

// Public read routes; protected write routes (owner checked inside controller)
router.route("/").get(getItems).post(protect, createItem);

router
  .route("/:id")
  .get(getItemById)
  .put(protect, updateItem)
  .delete(protect, deleteItem);

export default router;
