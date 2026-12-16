import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Item title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    type: {
      type: String,
      required: [true, "Item type is required (lost or found)"],
      enum: {
        values: ["lost", "found"],
        message: "Type must be either 'lost' or 'found'",
      },
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: [
          "Electronics",
          "ID Card / Documents",
          "Books & Notes",
          "Accessories",
          "Keys",
          "Bags & Wallets",
          "Clothing",
          "Other",
        ],
        message: "Please select a valid category",
      },
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    location: {
      type: String,
      required: [true, "Campus location is required"],
      trim: true,
      maxlength: [150, "Location cannot exceed 150 characters"],
    },
    date: {
      type: Date,
      required: [true, "Date lost or found is required"],
    },
    contactInfo: {
      type: String,
      required: [true, "Contact email or phone number is required"],
      trim: true,
      maxlength: [120, "Contact info cannot exceed 120 characters"],
    },
    status: {
      type: String,
      enum: {
        values: ["open", "claimed", "returned"],
        message: "Status must be 'open', 'claimed', or 'returned'",
      },
      default: "open",
      lowercase: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Item reporter is required"],
    },
    createdByName: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for Experiment 9: search, multi-field filtering, sorting, and pagination
itemSchema.index({ type: 1, status: 1, createdAt: -1 });
itemSchema.index({ category: 1, createdAt: -1 });
itemSchema.index({ date: -1 });
itemSchema.index({
  title: "text",
  description: "text",
  category: "text",
  location: "text",
});

const Item = mongoose.model("Item", itemSchema);

export default Item;
