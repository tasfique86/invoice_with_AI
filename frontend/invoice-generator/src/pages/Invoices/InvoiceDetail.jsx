import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPath";
import {
  Loader2,
  Trash2,
  Mail,
  Printer,
  AlertCircle,
  ArrowLeft,
  Edit,
} from "lucide-react";
import CreateInvoice from "./CreateInvoice";
import Button from "../../components/ui/Button";
import ReminderModal from "../../components/invoices/ReminderModal";
import { formatCurrency } from "../../utils/helper";

const InvoiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const invoiceRef = useRef();

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await axiosInstance.get(
          API_PATHS.INVOICE.GET_INVOICE_BY_ID(id),
        );
        setInvoice(response.data);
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
        formData,
      );
      setInvoice(response.data);
      setIsEditing(false);
      toast.success("Invoice updated successfully");
    } catch (error) {
      toast.error("Failed to update invoice");
      console.error(error);
    }
  };

  const handleStatusChange = async () => {
    if (!invoice) return;
    setStatusLoading(true);
    try {
      const newStatus = invoice.status === "Paid" ? "Unpaid" : "Paid";
      const updatedInvoice = { ...invoice, status: newStatus };
      const response = await axiosInstance.put(
        API_PATHS.INVOICE.UPDATE_INVOICE(invoice._id),
        updatedInvoice,
      );
      setInvoice(response.data);
      toast.success(`Invoice marked as ${newStatus}`);
    } catch (error) {
      toast.error("Failed to update status");
      console.error(error);
    } finally {
      setStatusLoading(false);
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

  return (
    <>
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        invoiceId={id}
      />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 print:hidden">
        <h1 className="text-2xl font-semibold text-slate-900 mb-4 sm:mb-0">
          Invoice{" "}
          <span className="text-mono text-slate-500">
            {invoice.invoiceNumber}
          </span>
        </h1>
        <div className="flex gap-2 items-center">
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
          <Button variant="primary" onClick={handlePrint} icon={Printer}>
            Print or Download
          </Button>
        </div>
      </div>

      <div id="invoice-content-wrapper">
        <div
          ref={invoiceRef}
          id="invoice-preview"
          className="bg-white p-6 sm:p-8 md:p-12 rounded-lg shadow-md border border-slate-200"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start pb-8 border-b border-slate-200">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">INVOICE</h2>
              <p className="text-sm text-slate-500 mt-2">
                # {invoice.invoiceNumber}
              </p>
            </div>

            <div className="text-left sm:text-right mt-4 sm:mt-0">
              <p className="text-sm text-slate-500">Status</p>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  invoice.status === "Paid"
                    ? "bg-emerald-100 text-800"
                    : invoice.status === "Pending"
                      ? "bg-amber-100 text-amber-800"
                      : invoice.status === "Partial"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                } `}
              >
                {invoice.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 my-8">
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Bill From
              </h3>
              <p className=" font-semibold text-slate-800">
                {invoice.billFrom.businessName}
              </p>
              <p className=" text-slate-600">{invoice.billFrom.address}</p>
              <p className=" text-slate-600">{invoice.billFrom.email}</p>
              <p className=" text-slate-600">{invoice.billFrom.phone}</p>
            </div>

            <div className="sm:text-right">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Bill To
              </h3>
              <p className="font-semibold text-slate-800">
                {invoice.billTo.clientName}
              </p>
              <p className="text-slate-600">{invoice.billTo.address}</p>
              <p className="text-slate-600">{invoice.billTo.email}</p>
              <p className="text-slate-600">{invoice.billTo.phone}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 my-8">
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Invoice Date
              </h3>
              <p className="font-medium text-slate-600">
                {new Date(invoice.dueDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Due Date
              </h3>
              <p className="font-medium text-slate-600">
                {new Date(invoice.dueDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Payment Terms
              </h3>
              <p className="font-medium text-slate-600">
                {invoice.paymentTerms}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden ">
            <table className="w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Item
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Qty
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-slate-200 divide-y">
                {invoice.items?.map((item, index) => {
                  return (
                    <tr key={index}>
                      <td className="px-4 py-4 sm:px-6 text-sm font-medium text-slate-900">
                        {item.name}
                      </td>
                      <td className="px-4 py-4 sm:px-6 text-center  font-medium text-slate-900">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-4 sm:px-6 text-right  font-medium text-slate-900">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-4 py-4 sm:px-6 text-right font-medium text-slate-900">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-8">
            <div className="w-full max-w-sm space-y-3 ">
              <div className="flex text-sm text-slate-600 justify-between ">
                <span>SubTotal</span>
                <span>{formatCurrency(invoice.subTotal)}</span>
              </div>
              <div className="flex text-sm text-slate-600 justify-between ">
                <span>Tax</span>
                <span>{formatCurrency(invoice.taxTotal)}</span>
              </div>
              <div className="flex font-semibold text-slate-900 text-lg border-t border-slate-300 pt-3 mt-3 justify-between">
                <span>Total</span>
                <span>{formatCurrency(invoice.total)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="mt-8 pt-8 border-t border-slate-300">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 ">
                Notes
              </h3>
              <p className="text-sm text-slate-600">{invoice.notes}</p>
            </div>
          )}
        </div>
      </div>

      <style>
        {`
        @page {
        padding: 10px;
        }
        @media print {
         body * {
          visibility: hidden;  
         }
         #invoice-content-wrapper,#invoice-content-wrapper * {
          visibility: visible;  
         } 
          #invoice-content-wrapper {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
         }
          #invoice-preview{
          box-shadow: none;
          border: none;
          border-radius:0;
          padding:0;
          }
        }
        `}
      </style>
    </>
  );
};

export default InvoiceDetail;
