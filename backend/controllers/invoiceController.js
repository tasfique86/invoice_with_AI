const Invoice = require("../models/Invoice");

//@desc Create new invoice
//@route POST /api/invoices
//@access Private

exports.createInvoice = async (req, res) => {
  try {
    const user = req.user;

    const {
      invoiceNumber,
      invoiceDate,
      dueDate,
      billFrom,
      billTo,
      items,
      notes,
      paymentTerms,
      template,
    } = req.body;

    let subTotal = 0;
    let taxTotal = 0;
    items.forEach((item) => {
      const itemTotal = item.unitPrice * item.quantity;
      subTotal += itemTotal;
      taxTotal += (itemTotal * (item.taxPercent || 0)) / 100;
    });

    const total = subTotal + taxTotal;

    const invoice = await Invoice.create({
      user,
      invoiceNumber,
      invoiceDate,
      dueDate,
      billFrom,
      billTo,
      items,
      notes,
      paymentTerms,
      subTotal,
      taxTotal,
      total,
      template: template || user?.invoiceTemplate || "classic",
    });

    await invoice.save();

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

//@desc Get all invoices of logged in user
//@route GET /api/invoices
//@access Private

exports.getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user.id }).populate(
      "user",
      "name email",
    );
    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

//@desc Get invoice by ID
//@route GET /api/invoices/:id
//@access Private

exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate(
      "user",
      "name email",
    );

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    //check if the invoice belongs to the user
    if (invoice.user._id.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

//@desc Update invoice
//@route PUT /api/invoices/:id
//@access Private

exports.updateInvoice = async (req, res) => {
  try {
    const {
      invoiceNumber,
      invoiceDate,
      dueDate,
      billFrom,
      billTo,
      items,
      notes,
      paymentTerms,
      status,
      template,
    } = req.body;
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    let subTotal = 0;
    let taxTotal = 0;
    items.forEach((item) => {
      const itemTotal = item.quantity * item.unitPrice;
      subTotal += itemTotal;
      taxTotal += (itemTotal * (item.taxPercent || 0)) / 100;
    });

    const total = subTotal + taxTotal;

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      {
        invoiceNumber,
        invoiceDate,
        dueDate,
        billFrom,
        billTo,
        items,
        notes,
        paymentTerms,
        status,
        subTotal,
        taxTotal,
        total,
        template: template !== undefined ? template : invoice.template || "",
      },
      { new: true },
    );

    if (!updatedInvoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.status(200).json(updatedInvoice);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

//@desc Delete invoice
//@route DELETE /api/invoices/:id
//@access Private

exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.status(200).json({ message: "Invoice deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
