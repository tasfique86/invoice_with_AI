const { GoogleGenAI } = require("@google/genai");
const Invoice = require("../models/Invoice");

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-3.6-flash";

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in backend/.env");
  }
  return new GoogleGenAI({ apiKey });
};

const extractJsonObject = (rawText) => {
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw new Error("Empty response from AI");
  }
  const cleaned = rawText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Invalid JSON returned by AI");
  }
};

const buildFallbackInsights = ({
  totalInvoices,
  paidInvoices,
  unpaidInvoices,
  totalRevenue,
  totalOutstanding,
}) => {
  const insights = [];

  if (paidInvoices.length > 0) {
    insights.push(
      `You have collected ৳${totalRevenue.toFixed(2)} across ${paidInvoices.length} paid ${paidInvoices.length === 1 ? "invoice" : "invoices"} out of ${totalInvoices} total.`,
    );
  } else {
    insights.push(
      `You currently have ${totalInvoices} ${totalInvoices === 1 ? "invoice" : "invoices"} created, with no paid invoices recorded yet.`,
    );
  }

  if (unpaidInvoices.length > 0) {
    insights.push(
      `৳${totalOutstanding.toFixed(2)} is still outstanding across ${unpaidInvoices.length} unpaid ${unpaidInvoices.length === 1 ? "invoice" : "invoices"}. Consider sending payment reminders to speed up collections.`,
    );
  } else {
    insights.push("All of your invoices are paid—great job staying on top of collections!");
  }

  return insights;
};

const parseInvoiceFromText = async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ message: "Text is required" });
  }
  try {
    const ai = getAiClient();
    const prompt = `You are an invoice data extraction AI. Analyze the following text and extract the relevant information to create an invoice.
        The output MUST be a valid JSON object.

        The JSON object should have the following structure:
        {
         "clientName": string,
         "email": "string (if available)",
         "address": "string (if available)",
         "items": [
            {
                "name": string,
                "quantity": number,
                "unitPrice": number
            }
         ]
        }

        Here is the text to parse:
        ---- TEXT START ----
        ${text}
        ---- TEXT END ----

        Extract the data and provide only the JSON object.
        `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    let responseText = response.text;
    if (typeof responseText !== "string") {
      if (typeof response.text === "function") {
        responseText = response.text();
      } else {
        throw new Error("Unexpected response format from AI");
      }
    }

    const parsedData = extractJsonObject(responseText);

    res.status(200).json({
      success: true,
      data: parsedData,
    });
  } catch (error) {
    console.error("Error parsing invoice:", error);
    res
      .status(500)
      .json({ message: "Error parsing invoice", error: error.message });
  }
};

const generateReminderEmail = async (req, res) => {
  const { invoiceId } = req.body;

  if (!invoiceId) {
    return res.status(400).json({ message: "Invoice ID is required" });
  }
  try {
    const ai = getAiClient();
    const invoice = await Invoice.findById(invoiceId);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const dueDateLine = invoice.dueDate
      ? `- Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`
      : "";

    const prompt = `You are a professional and polite accounting assistant. Write a friendly reminder email to a client about an overdue or upcoming invoice payment.

    Use the following details to personalize the email:

    - Client Name: ${invoice.billTo?.clientName || "Valued Client"}
    - Invoice Number: ${invoice.invoiceNumber}
    - Amount Due: ৳${Number(invoice.total || 0).toFixed(2)} (BDT)
    ${dueDateLine}

    The tone should be friendly but clear. Keep it concise. Start the email with "Subject:"
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    res.status(200).json({
      reminderText: response.text,
    });
  } catch (error) {
    console.error("Error generating reminder:", error);
    res
      .status(500)
      .json({ message: "Error generating reminder", error: error.message });
  }
};

const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const invoices = await Invoice.find({ user: userId });
    if (invoices.length === 0) {
      return res.status(200).json({
        insights: ["No invoice data available to generate insights."],
      });
    }

    const totalInvoices = invoices.length;
    const paidInvoices = invoices.filter((inv) => inv.status === "Paid");
    const unpaidInvoices = invoices.filter((inv) => inv.status !== "Paid");
    const totalRevenue = paidInvoices.reduce(
      (acc, inv) => acc + Number(inv.total || 0),
      0,
    );
    const totalOutstanding = unpaidInvoices.reduce(
      (acc, inv) => acc + Number(inv.total || 0),
      0,
    );

    const dataSummary = `
    - Total Number of Invoices: ${totalInvoices}
    - Total Paid Invoices: ${paidInvoices.length}
    - Total Unpaid/Pending Invoices: ${unpaidInvoices.length}
    - Total Revenue from paid invoices: ৳${totalRevenue.toFixed(2)}
    - Total Outstanding amount from unpaid/pending invoices: ৳${totalOutstanding.toFixed(2)}
    - Recent invoices (last 5): ${invoices
      .slice(0, 5)
      .map(
        (inv) =>
          `Invoice #${inv.invoiceNumber} for ৳${Number(inv.total || 0).toFixed(2)} with status ${inv.status}`,
      )
      .join(", ")}
    `;

    const prompt = `
    You are a friendly and insightful financial analyst for a small business owner.
    Based on the following summary of their invoice data, provide 2-3 concise and actionable insights.
    Each insight should be a short string in a JSON array.
    The insights should be encouraging and helpful. Don't just repeat the data.
    For example, if there is a high outstanding amount, suggest sending reminders. If revenue is high, be encouraging.

    Summary:
    ${dataSummary}

    Return your response as a valid JSON object with a single key "insights" which is an array of strings.

    Example:
    {
        "insights": [
            "Your revenue is looking strong this month!",
            "You have 5 unpaid invoices. Consider sending reminders to get paid faster."
        ]
    }
    `;

    try {
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsedData = extractJsonObject(response.text);
      const insights = Array.isArray(parsedData?.insights)
        ? parsedData.insights
        : buildFallbackInsights({
            totalInvoices,
            paidInvoices,
            unpaidInvoices,
            totalRevenue,
            totalOutstanding,
          });

      return res.status(200).json({
        success: true,
        insights,
        data: { insights },
      });
    } catch (aiError) {
      console.error("AI summary generation failed, using fallback:", aiError?.message || aiError);
      const fallbackInsights = buildFallbackInsights({
        totalInvoices,
        paidInvoices,
        unpaidInvoices,
        totalRevenue,
        totalOutstanding,
      });

      return res.status(200).json({
        success: true,
        insights: fallbackInsights,
        data: { insights: fallbackInsights },
        source: "fallback",
      });
    }
  } catch (error) {
    console.error("Error generating summary:", error);
    res
      .status(500)
      .json({ message: "Error generating summary", error: error.message });
  }
};

module.exports = {
  parseInvoiceFromText,
  generateReminderEmail,
  getDashboardSummary,
};
