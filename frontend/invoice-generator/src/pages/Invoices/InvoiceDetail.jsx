import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPath";
import { useAuth } from "../../context/AuthContext";
import {
  Loader2,
  Trash2,
  Mail,
  Printer,
  AlertCircle,
  ArrowLeft,
  Edit,
  Check,
  Palette,
} from "lucide-react";
import CreateInvoice from "./CreateInvoice";
import Button from "../../components/ui/Button";
import ReminderModal from "../../components/invoices/ReminderModal";
import {
  DEFAULT_PAPER_SIZE,
  DEFAULT_TEMPLATE_ID,
  INVOICE_TEMPLATES,
  getInvoiceTemplate,
} from "../../components/invoices/templates";

const InvoiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [paperSizeOverride, setPaperSizeOverride] = useState(null);
  const [templateOverride, setTemplateOverride] = useState(null);
  const invoiceRef = useRef();

  const paperSize =
    paperSizeOverride ?? user?.invoicePaperSize ?? DEFAULT_PAPER_SIZE;
  const effectiveSavedTemplate =
    invoice?.template || user?.invoiceTemplate || DEFAULT_TEMPLATE_ID;
  const selectedTemplateId = templateOverride ?? effectiveSavedTemplate;

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await axiosInstance.get(
          API_PATHS.INVOICE.GET_INVOICE_BY_ID(id),
        );
        setInvoice(response.data);
        setTemplateOverride(null);
      } catch (error) {
        toast.error("Failed to fetch invoice");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchInvoice();
    }
  }, [id]);

  const handleUpdate = async (formData) => {
    try {
      const response = await axiosInstance.put(
        API_PATHS.INVOICE.UPDATE_INVOICE(id),
        {
          ...formData,
          template: formData.template || selectedTemplateId,
        },
      );
      setInvoice(response.data);
      setTemplateOverride(null);
      setIsEditing(false);
      toast.success("Invoice updated successfully");
    } catch (error) {
      toast.error("Failed to update invoice");
      console.error(error);
    }
  };

  const handleSaveTemplateForInvoice = async () => {
    if (!invoice) return;
    setSavingTemplate(true);
    try {
      const response = await axiosInstance.put(
        API_PATHS.INVOICE.UPDATE_INVOICE(invoice._id),
        {
          ...invoice,
          template: selectedTemplateId,
        },
      );
      setInvoice(response.data);
      setTemplateOverride(null);
      toast.success("Invoice format saved");
    } catch (error) {
      toast.error("Failed to save invoice format");
      console.error(error);
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this invoice?")) {
      try {
        await axiosInstance.delete(API_PATHS.INVOICE.DELETE_INVOICE(id));
        toast.success("Invoice deleted successfully");
        navigate("/invoices");
      } catch (error) {
        toast.error("Failed to delete invoice");
        console.error(error);
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50 rounded-lg">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-2">
          Invoice Not Found
        </h3>
        <p className="text-slate-500 mb-6 max-w-md">
          The invoice you are looking for does not exist or could not be loaded.
        </p>

        <Button onClick={() => navigate("/invoices")}>
          Back to All Invoices
        </Button>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="secondary"
            size="small"
            icon={ArrowLeft}
            onClick={() => setIsEditing(false)}
          >
            Cancel & Back to Details
          </Button>
        </div>
        <CreateInvoice existingInvoice={invoice} onSave={handleUpdate} />
      </div>
    );
  }

  const isA5 = paperSize === "A5";
  const activeTemplate = getInvoiceTemplate(selectedTemplateId);
  const ActiveTemplateComponent = activeTemplate.component;
  const isTemplateModified = selectedTemplateId !== effectiveSavedTemplate;

  return (
    <>
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        invoiceId={id}
      />

      {/* Top Action Bar */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-6 gap-4 print:hidden">
        <h1 className="text-2xl font-semibold text-slate-900">
          Invoice{" "}
          <span className="font-mono text-slate-500">
            {invoice.invoiceNumber}
          </span>
        </h1>

        <div className="flex flex-wrap gap-2 items-center">
          {/* Template Switcher */}
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 h-9">
            <Palette className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              aria-label="Invoice format"
              value={selectedTemplateId}
              onChange={(e) => setTemplateOverride(e.target.value)}
              className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none pr-1 cursor-pointer"
            >
              {INVOICE_TEMPLATES.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>

          {isTemplateModified && (
            <button
              type="button"
              onClick={handleSaveTemplateForInvoice}
              disabled={savingTemplate}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition disabled:opacity-60"
            >
              {savingTemplate ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              Save Format
            </button>
          )}

          {/* A4 / A5 Toggle */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            {["A4", "A5"].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setPaperSizeOverride(size)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                  paperSize === size
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          {invoice.status !== "Paid" && (
            <Button
              variant="secondary"
              onClick={() => setIsReminderModalOpen(true)}
              icon={Mail}
            >
              Generate Reminder
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => setIsEditing(true)}
            icon={Edit}
          >
            Edit
          </Button>
          <Button variant="secondary" onClick={handleDelete} icon={Trash2}>
            Delete
          </Button>
          <Button variant="primary" onClick={handlePrint} icon={Printer}>
            Print or Download
          </Button>
        </div>
      </div>

      {/* Invoice Container */}
      <div
        id="invoice-content-wrapper"
        className={`mx-auto transition-all duration-200 ${
          isA5 ? "max-w-[148mm]" : "max-w-[210mm]"
        }`}
      >
        <div
          ref={invoiceRef}
          id="invoice-preview"
          className={`invoice-${paperSize.toLowerCase()}`}
        >
          <ActiveTemplateComponent invoice={invoice} paperSize={paperSize} />
        </div>
      </div>

      {/* Print Styles supporting both A4 & A5 across all templates */}
      <style>
        {`
          @page {
            size: ${paperSize} portrait;
            margin: ${isA5 ? "8mm" : "10mm"};
          }
          @media print {
            body * {
              visibility: hidden;
            }
            #invoice-content-wrapper,
            #invoice-content-wrapper * {
              visibility: visible;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            #invoice-content-wrapper {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              max-width: 100% !important;
            }
            #invoice-preview,
            #invoice-preview .invoice-sheet {
              box-shadow: none !important;
              border: none !important;
              border-radius: 0 !important;
              width: 100%;
              margin: 0;
            }
            #invoice-preview .invoice-sheet:not(.overflow-hidden) {
              padding: 0 !important;
            }
            #invoice-preview table {
              page-break-inside: auto;
            }
            #invoice-preview tr {
              page-break-inside: avoid;
            }
            #invoice-preview .grid {
              break-inside: avoid;
            }
            #invoice-preview.invoice-a5 .invoice-sheet {
              font-size: 10px;
            }
            #invoice-preview.invoice-a5 th,
            #invoice-preview.invoice-a5 td {
              padding: 7px 6px;
            }
          }
        `}
      </style>
    </>
  );
};

export default InvoiceDetail;
