import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Check, CheckCircle2, Eye, Loader2, Palette, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPath";
import {
  DEFAULT_PAPER_SIZE,
  DEFAULT_TEMPLATE_ID,
  INVOICE_TEMPLATES,
  getInvoiceTemplate,
} from "../../components/invoices/templates";
import { buildSampleInvoice } from "../../components/invoices/templates/sampleInvoice";

const InvoiceDesignPage = () => {
  const { user, loading, updateUser } = useAuth();

  const savedTemplateId = user?.invoiceTemplate || DEFAULT_TEMPLATE_ID;
  const savedPaperSize = user?.invoicePaperSize || DEFAULT_PAPER_SIZE;

  const [draftTemplateId, setDraftTemplateId] = useState(null);
  const [draftPaperSize, setDraftPaperSize] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const selectedTemplateId = draftTemplateId ?? savedTemplateId;
  const selectedPaperSize = draftPaperSize ?? savedPaperSize;

  const sampleInvoice = useMemo(() => buildSampleInvoice(user), [user]);
  const activeTemplate = useMemo(
    () => getInvoiceTemplate(selectedTemplateId),
    [selectedTemplateId],
  );
  const ActiveTemplateComponent = activeTemplate.component;

  const hasUnsavedChanges =
    selectedTemplateId !== savedTemplateId ||
    selectedPaperSize !== savedPaperSize;

  const handleSaveDesign = async () => {
    try {
      setIsSaving(true);
      const response = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, {
        invoiceTemplate: selectedTemplateId,
        invoicePaperSize: selectedPaperSize,
      });
      await updateUser(response.data);
      setDraftTemplateId(null);
      setDraftPaperSize(null);
      toast.success("Default invoice design saved");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save invoice design");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
            <Palette className="h-5 w-5 text-blue-900" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">
              Invoice Design
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Choose your default invoice layout and paper size. Newly created
              invoices automatically record their format ID so past invoices
              stay consistent.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Default Paper Size Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Paper Size
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              {["A4", "A5"].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setDraftPaperSize(size)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                    selectedPaperSize === size
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveDesign}
            disabled={isSaving || !hasUnsavedChanges}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 h-10 bg-blue-900 hover:bg-blue-800 text-white text-sm font-medium rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {isSaving
              ? "Saving..."
              : hasUnsavedChanges
                ? "Save Default Design"
                : "Saved as Default"}
          </button>
        </div>
      </div>

      {/* Main Content: Format Cards + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-6 items-start">
        {/* Left: Template Picker Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
              Available Formats ({INVOICE_TEMPLATES.length})
            </h2>
            {hasUnsavedChanges && (
              <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                Unsaved changes
              </span>
            )}
          </div>

          <div className="space-y-3.5">
            {INVOICE_TEMPLATES.map((template) => {
              const PreviewComponent = template.component;
              const isSelected = selectedTemplateId === template.id;
              const isSavedDefault = savedTemplateId === template.id;

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setDraftTemplateId(template.id)}
                  className={`w-full text-left rounded-xl border bg-white overflow-hidden transition-all duration-200 focus:outline-none ${
                    isSelected
                      ? "border-blue-900 ring-2 ring-blue-900/15 shadow-md"
                      : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                  }`}
                >
                  {/* Mini Live Thumbnail */}
                  <div className="relative h-36 bg-slate-100 border-b border-slate-200 overflow-hidden pointer-events-none select-none">
                    <div className="origin-top-left scale-[0.34] w-[210mm] p-3">
                      <PreviewComponent invoice={sampleInvoice} paperSize="A4" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/95 to-transparent" />

                    {/* Status Pill */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      {isSavedDefault && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-xs">
                          <Sparkles className="h-3 w-3" />
                          Active Default
                        </span>
                      )}
                      {isSelected && (
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-900 text-white shadow-sm">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {template.name}
                      </h3>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {template.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                      {template.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {template.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Large Live Preview */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden xl:sticky xl:top-20">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-800">
                Live Preview: {activeTemplate.name}
              </span>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {selectedPaperSize === "A5"
                ? "A5 Portrait (148 × 210 mm)"
                : "A4 Portrait (210 × 297 mm)"}
            </span>
          </div>

          <div className="p-4 sm:p-6 bg-slate-100/80 overflow-x-auto">
            <div
              className={`mx-auto transition-all duration-200 ${
                selectedPaperSize === "A5"
                  ? "max-w-[148mm]"
                  : "max-w-[210mm]"
              }`}
            >
              <ActiveTemplateComponent
                invoice={sampleInvoice}
                paperSize={selectedPaperSize}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDesignPage;
