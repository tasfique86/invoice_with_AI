const express = require("express");
const {
  getQuickItems,
  createQuickItem,
  updateQuickItem,
  deleteQuickItem,
} = require("../controllers/quickItemController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.route("/").get(protect, getQuickItems).post(protect, createQuickItem);

router
  .route("/:id")
  .put(protect, updateQuickItem)
  .delete(protect, deleteQuickItem);

module.exports = router;
