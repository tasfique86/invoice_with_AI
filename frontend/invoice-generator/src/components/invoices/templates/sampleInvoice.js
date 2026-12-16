export const buildSampleInvoice = (user) => ({
  invoiceNumber: "INV-2026-042",
  invoiceDate: new Date().toISOString(),
  dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
  status: "Paid",
  paymentTerms: "Net 15",
  billFrom: {
    businessName: user?.businessName || "Acme Studio Ltd.",
    businessDescription:
      user?.businessDescription || "Official Tax Invoice & Receipt",
    address: user?.address || "House 24, Road 7, Dhanmondi, Dhaka",
    email: user?.email || "billing@acmestudio.com",
    phone: user?.phone || "+880 1711-000000",
  },
  billTo: {
    clientName: "Northwind Traders",
    address: "420 Gulshan Avenue, Dhaka 1212",
    email: "accounts@northwind.co",
    phone: "+880 1819-223344",
  },
  items: [
    {
      _id: "sample-1",
      name: "UI/UX Design & Brand System",
      quantity: 1,
      unitPrice: 1200,
      taxPercent: 10,
      total: 1320,
    },
    {
      _id: "sample-2",
      name: "Frontend Development Sprint",
      quantity: 2,
      unitPrice: 850,
      taxPercent: 10,
      total: 1870,
    },
    {
      _id: "sample-3",
      name: "Cloud Deployment & QA Setup",
      quantity: 1,
      unitPrice: 400,
      taxPercent: 5,
      total: 420,
    },
  ],
  subTotal: 3300,
  taxTotal: 310,
  total: 3610,
  notes:
    "Thank you for your business! Please include the invoice number in your payment reference.",
});
