const QuickItem = require("../models/QuickItem");

//@desc Get all quick items of logged in user
//@route GET /api/quick-items
//@access Private
exports.getQuickItems = async (req, res) => {
  try {
    const items = await QuickItem.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

//@desc Create new quick item
//@route POST /api/quick-items
//@access Private
exports.createQuickItem = async (req, res) => {
  try {
    const { name, defaultQuantity = 1, unitPrice = 0, taxPercent = 0 } =
      req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Item name is required" });
    }

    const parsedQuantity = Number(defaultQuantity);
    const parsedUnitPrice = Number(unitPrice);
    const parsedTaxPercent = Number(taxPercent);

    if (Number.isNaN(parsedQuantity) || parsedQuantity < 1) {
      return res
        .status(400)
        .json({ message: "Default quantity must be at least 1" });
    }

    if (Number.isNaN(parsedUnitPrice) || parsedUnitPrice < 0) {
      return res
        .status(400)
        .json({ message: "Unit price must be a non-negative number" });
    }

    if (Number.isNaN(parsedTaxPercent) || parsedTaxPercent < 0) {
      return res
        .status(400)
        .json({ message: "Tax percent must be a non-negative number" });
    }

    const quickItem = await QuickItem.create({
      user: req.user.id,
      name: name.trim(),
      defaultQuantity: parsedQuantity,
      unitPrice: parsedUnitPrice,
      taxPercent: parsedTaxPercent,
    });

    res.status(201).json(quickItem);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

//@desc Update quick item
//@route PUT /api/quick-items/:id
//@access Private
exports.updateQuickItem = async (req, res) => {
  try {
    const quickItem = await QuickItem.findById(req.params.id);

    if (!quickItem) {
      return res.status(404).json({ message: "Quick item not found" });
    }

    if (quickItem.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const { name, defaultQuantity, unitPrice, taxPercent } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ message: "Item name cannot be empty" });
      }
      quickItem.name = name.trim();
    }

    if (defaultQuantity !== undefined) {
      const parsedQuantity = Number(defaultQuantity);
      if (Number.isNaN(parsedQuantity) || parsedQuantity < 1) {
        return res
          .status(400)
          .json({ message: "Default quantity must be at least 1" });
      }
      quickItem.defaultQuantity = parsedQuantity;
    }

    if (unitPrice !== undefined) {
      const parsedUnitPrice = Number(unitPrice);
      if (Number.isNaN(parsedUnitPrice) || parsedUnitPrice < 0) {
        return res
          .status(400)
          .json({ message: "Unit price must be a non-negative number" });
      }
      quickItem.unitPrice = parsedUnitPrice;
    }

    if (taxPercent !== undefined) {
      const parsedTaxPercent = Number(taxPercent);
      if (Number.isNaN(parsedTaxPercent) || parsedTaxPercent < 0) {
        return res
          .status(400)
          .json({ message: "Tax percent must be a non-negative number" });
      }
      quickItem.taxPercent = parsedTaxPercent;
    }

    const updatedItem = await quickItem.save();
    res.status(200).json(updatedItem);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

//@desc Delete quick item
//@route DELETE /api/quick-items/:id
//@access Private
exports.deleteQuickItem = async (req, res) => {
  try {
    const quickItem = await QuickItem.findById(req.params.id);

    if (!quickItem) {
      return res.status(404).json({ message: "Quick item not found" });
    }

    if (quickItem.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await quickItem.deleteOne();
    res.status(200).json({ message: "Quick item deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
