import ClassicTemplate from "./ClassicTemplate";
import StructuredTemplate from "./StructuredTemplate";
import ModernTemplate from "./ModernTemplate";

export const DEFAULT_TEMPLATE_ID = "classic";
export const DEFAULT_PAPER_SIZE = "A4";

export const INVOICE_TEMPLATES = [
  {
    id: "classic",
    name: "Classic Minimal",
    badge: "Default",
    description:
      "Clean, airy header with business subtitle, subtle borders, and right-aligned invoice metadata.",
    highlights: ["Minimalist header", "Soft divider lines", "A4 & A5 ready"],
    component: ClassicTemplate,
  },
  {
    id: "structured",
    name: "Structured Executive",
    badge: "Formal",
    description:
      "Bold top rule with a 4-column divided billing and date strip for quick scanning and crisp printing.",
    highlights: [
      "Bold 2px header border",
      "4-column metadata strip",
      "Crisp table hierarchy",
    ],
    component: StructuredTemplate,
  },
  {
    id: "modern",
    name: "Modern Accent",
    badge: "Bold",
    description:
      "High-contrast dark header banner, boxed metadata cards, striped rows, and a highlighted total bar.",
    highlights: [
      "Dark slate banner",
      "Carded client details",
      "Highlighted total box",
    ],
    component: ModernTemplate,
  },
];

export const getInvoiceTemplate = (templateId) => {
  return (
    INVOICE_TEMPLATES.find((template) => template.id === templateId) ||
    INVOICE_TEMPLATES[0]
  );
};
