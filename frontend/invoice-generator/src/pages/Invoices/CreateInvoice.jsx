import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPath";
import { useAuth } from "../../context/AuthContext";
import {
  deleteDraft,
  getDraftById,
  hasMeaningfulDraftData,
  upsertDraft,
} from "../../utils/invoiceDrafts";

import InputField from "../../components/ui/InputField";
import TextAreaField from "../../components/ui/TextAreaField";
import Button from "../../components/ui/Button";
import { Plus, Trash2 } from "lucide-react";
import SelectedField from "../../components/ui/SelectedField";
import QuickAddItemsSection from "../../components/invoices/QuickAddItemsSection";
import { DEFAULT_TEMPLATE_ID } from "../../components/invoices/templates";
import { formatCurrency } from "../../utils/helper";

const DEFAULT_ITEM = {
  name: "",
  quantity: 1,
  unitPrice: 0,
  taxPercent: 0,
};

const buildEmptyFormData = (currentUser, invoiceNumber = "") => ({
  invoiceNumber,
  invoiceDate: new Date().toISOString().split("T")[0],
  dueDate: "",
  billFrom: {
    businessName: currentUser?.businessName || "",
    businessDescription: currentUser?.businessDescription || "",
    email: currentUser?.email || "",
    address: currentUser?.address || "",
    phone: currentUser?.phone || "",
  },
  billTo: { clientName: "", email: "", address: "", phone: "" },
  items: [{ ...DEFAULT_ITEM }],
  notes: "",
  paymentTerms: "None",
  template: currentUser?.invoiceTemplate || DEFAULT_TEMPLATE_ID,
});

const getInitialInvoiceState = (existingInvoice, user, locationState) => {
  if (existingInvoice) {
    return {
      formData: {
        ...existingInvoice,
        billFrom: {
          businessName: "",
          businessDescription: "",
          email: "",
          address: "",
          phone: "",
          ...(existingInvoice.billFrom || {}),
        },
        invoiceDate: existingInvoice.invoiceDate
          ? moment(existingInvoice.invoiceDate).format("YYYY-MM-DD")
          : "",
        dueDate: existingInvoice.dueDate
          ? moment(existingInvoice.dueDate).format("YYYY-MM-DD")
          : "",
        paymentTerms: existingInvoice.paymentTerms || "None",
      },
      draftId: null,
      shouldAutoSaveOnMount: false,
    };
  }

  const draftId = locationState?.draftId;
  if (draftId) {
    const savedDraft = getDraftById(user, draftId);
    if (savedDraft) {
      return {
        formData: {
          ...buildEmptyFormData(user),
          ...savedDraft.data,
          invoiceNumber: "",
          billFrom: {
            businessName:
              savedDraft.data.billFrom?.businessName ||
              user?.businessName ||
              "",
            businessDescription:
              savedDraft.data.billFrom?.businessDescription ||
              user?.businessDescription ||
              "",
            email: savedDraft.data.billFrom?.email || user?.email || "",
            address: savedDraft.data.billFrom?.address || user?.address || "",
            phone: savedDraft.data.billFrom?.phone || user?.phone || "",
          },
          billTo: {
            clientName: savedDraft.data.billTo?.clientName || "",
            email: savedDraft.data.billTo?.email || "",
            address: savedDraft.data.billTo?.address || "",
            phone: savedDraft.data.billTo?.phone || "",
          },
          items: savedDraft.data.items?.length
            ? savedDraft.data.items
            : [{ ...DEFAULT_ITEM }],
        },
        draftId: savedDraft.id,
        shouldAutoSaveOnMount: false,
      };
    }
  }

  const rawAiData = locationState?.aiData;
  const aiData = rawAiData?.data || rawAiData;
  if (aiData) {
    const newDraftId = `draft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    return {
      formData: {
        ...buildEmptyFormData(user),
        billTo: {
          clientName: aiData.clientName || "",
          email: aiData.email || "",
          address: aiData.address || "",
          phone: aiData.phone || "",
        },
        items: aiData.items?.length
          ? aiData.items.map((item) => ({
              name: item.name || "",
              quantity: Number(item.quantity) || 1,
              unitPrice: Number(item.unitPrice) || 0,
              taxPercent: Number(item.taxPercent) || 0,
            }))
          : [{ ...DEFAULT_ITEM }],
      },
      draftId: newDraftId,
      shouldAutoSaveOnMount: true,
    };
  }

  return {
    formData: buildEmptyFormData(user),
    draftId: null,
    shouldAutoSaveOnMount: false,
  };
};

const CreateInvoiceForm = ({ existingInvoice, onSave }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [initialState] = useState(() =>
    getInitialInvoiceState(existingInvoice, user, location.state),
  );
  const [formData, setFormData] = useState(initialState.formData);
  const [loading, setLoading] = useState(false);
  const [isGeneratingNumber, setIsGeneratingNumber] =
    useState(!existingInvoice);
  const [activeDraftId, setActiveDraftId] = useState(initialState.draftId);

  const activeDraftIdRef = useRef(initialState.draftId);

  useEffect(() => {
    if (
      !existingInvoice &&
      user &&
      initialState.shouldAutoSaveOnMount &&
      hasMeaningfulDraftData(initialState.formData)
    ) {
      upsertDraft(user, initialState.draftId, initialState.formData);
    }
  }, [existingInvoice, user, initialState]);

  useEffect(() => {
    if (existingInvoice) return;

    let isCancelled = false;

    const generateNewInvoiceNumber = async () => {
      setIsGeneratingNumber(true);
      try {
        const response = await axiosInstance.get(API_PATHS.INVOICE.GET_ALL);
        const invoices = response?.data || [];
        let maxNum = 0;

        invoices.forEach((inv) => {
          const num = Number.parseInt(
            inv.invoiceNumber?.split("-")[1] || "0",
            10,
          );
          if (!Number.isNaN(num) && num > maxNum) maxNum = num;
        });

        const newInvoiceNumber = `INV-${String(maxNum + 1).padStart(3, "0")}`;
        if (!isCancelled) {
          setFormData((prev) => ({ ...prev, invoiceNumber: newInvoiceNumber }));
        }
      } catch (error) {
        console.error("Failed to generate invoice number", error);
        const fallbackNumber = `INV-${Date.now().toString().slice(-5)}`;
        if (!isCancelled) {
          setFormData((prev) => ({
            ...prev,
            invoiceNumber: fallbackNumber,
          }));
        }
      } finally {
        if (!isCancelled) {
          setIsGeneratingNumber(false);
        }
      }
    };

    generateNewInvoiceNumber();

    return () => {
      isCancelled = true;
    };
  }, [existingInvoice]);

  const syncDraft = (nextFormData) => {
    if (existingInvoice || !user) return;

    if (hasMeaningfulDraftData(nextFormData)) {
      const savedDraft = upsertDraft(
        user,
        activeDraftIdRef.current,
        nextFormData,
      );
      if (activeDraftIdRef.current !== savedDraft.id) {
        activeDraftIdRef.current = savedDraft.id;
        setActiveDraftId(savedDraft.id);
      }
    } else if (activeDraftIdRef.current) {
      deleteDraft(user, activeDraftIdRef.current);
      activeDraftIdRef.current = null;
      setActiveDraftId(null);
    }
  };

  const updateFormAndDraft = (updater) => {
    const next = typeof updater === "function" ? updater(formData) : updater;
    setFormData(next);
    syncDraft(next);
  };

  const handleInputChange = (e, section, index) => {
    const { name, value } = e.target;

    if (section) {
      updateFormAndDraft((prev) => ({
        ...prev,
        [section]: {
          ...prev[section],
          [name]: value,
        },
      }));
    } else if (index !== undefined) {
      updateFormAndDraft((prev) => {
        const newItems = [...prev.items];
        newItems[index] = { ...newItems[index], [name]: value };
        return { ...prev, items: newItems };
      });
    } else {
      updateFormAndDraft((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddItem = () => {
    updateFormAndDraft((prev) => ({
      ...prev,
      items: [...prev.items, { ...DEFAULT_ITEM }],
    }));
  };

  const handleRemoveItem = (index) => {
    updateFormAndDraft((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleQuickAddItem = (quickItem) => {
    const quantityToAdd = Number(quickItem.defaultQuantity) || 1;
    const unitPrice = Number(quickItem.unitPrice) || 0;
    const taxPercent = Number(quickItem.taxPercent) || 0;
    const itemName = quickItem.name?.trim() || "";

    updateFormAndDraft((prev) => {
      const currentItems = prev.items || [];

      // If the only row is the initial blank placeholder row, replace it
      if (
        currentItems.length === 1 &&
        !currentItems[0].name?.trim() &&
        Number(currentItems[0].unitPrice || 0) === 0 &&
        Number(currentItems[0].taxPercent || 0) === 0
      ) {
        return {
          ...prev,
          items: [
            {
              name: itemName,
              quantity: quantityToAdd,
              unitPrice,
              taxPercent,
            },
          ],
        };
      }

      // If an identical item already exists, increment its quantity
      const existingIndex = currentItems.findIndex(
        (item) =>
          item.name?.trim().toLowerCase() === itemName.toLowerCase() &&
          Number(item.unitPrice || 0) === unitPrice &&
          Number(item.taxPercent || 0) === taxPercent,
      );

      if (existingIndex !== -1) {
        const updatedItems = [...currentItems];
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity:
            Number(updatedItems[existingIndex].quantity || 0) + quantityToAdd,
        };
        return { ...prev, items: updatedItems };
      }

      return {
        ...prev,
        items: [
          ...currentItems,
          {
            name: itemName,
            quantity: quantityToAdd,
            unitPrice,
            taxPercent,
          },
        ],
      };
    });

    toast.success(`Added "${itemName}" to invoice`);
  };

  // const subtotal = formData.items.reduce((sum, item) => {
  //   return sum + Number(item.quantity || 0) * Number(item.unitPrice || 0);
  // }, 0);

  const { subtotal, taxTotal, total } = (() => {
    let subtotal = 0,
      taxTotal = 0;
    formData.items.forEach((item) => {
      const itemTotal = (item.quantity || 0) * (item.unitPrice || 0);
      subtotal += itemTotal;
      taxTotal += itemTotal * ((item.taxPercent || 0) / 100);
    });
    return { subtotal, taxTotal, total: subtotal + taxTotal };
  })();

  // const taxTotal = formData.items.reduce((sum, item) => {
  //   const itemTotal = Number(item.quantity || 0) * Number(item.unitPrice || 0);
  //   return sum + itemTotal * (Number(item.taxPercent || 0) / 100 || 0);
  // }, 0);

  // const total = subtotal + taxTotal;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const itemsWithTotal = formData.items.map((item) => ({
      ...item,
      total:
        (item.quantity || 0) *
        (item.unitPrice || 0) *
        (1 + (item.taxPercent || 0) / 100),
    }));
    const finalFormData = {
      ...formData,
      dueDate: formData.dueDate || null,
      template:
        formData.template ||
        existingInvoice?.template ||
        user?.invoiceTemplate ||
        DEFAULT_TEMPLATE_ID,
      items: itemsWithTotal,
      subtotal,
      taxTotal,
      total,
    };

    if (onSave) {
      await onSave(finalFormData);
    } else {
      try {
        await axiosInstance.post(API_PATHS.INVOICE.CREATE, finalFormData);
        if (activeDraftIdRef.current) {
          deleteDraft(user, activeDraftIdRef.current);
          activeDraftIdRef.current = null;
          setActiveDraftId(null);
        }
        toast.success("Invoice created successfully");
        navigate("/invoices");
      } catch (error) {
        toast.error("Failed to create invoice.");
        console.error(error);
      }
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-[100vh]">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            {existingInvoice ? "Edit Invoice" : "Create Invoice"}
          </h2>
          {!existingInvoice && activeDraftId && (
            <p className="text-xs text-slate-500 mt-0.5">
              Auto-saved to Drafts
            </p>
          )}
        </div>
        <Button type="submit" isLoading={loading || isGeneratingNumber}>
          {existingInvoice ? "Save Changes" : "Save Invoice"}
        </Button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm shadow-gray-100 border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InputField
            label="Invoice Number"
            name="invoiceNumber"
            readOnly
            value={formData.invoiceNumber}
            placeholder={isGeneratingNumber ? "Generating..." : ""}
          />
          <InputField
            label="Invoice Date"
            type="date"
            name="invoiceDate"
            value={formData.invoiceDate}
            onChange={handleInputChange}
          />
          <InputField
            label="Due Date"
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm shadow-gray-100 border border-slate-200 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Bill From
          </h3>
          <InputField
            label="Business Name"
            name="businessName"
            value={formData.billFrom.businessName}
            onChange={(e) => handleInputChange(e, "billFrom")}
          />
          <InputField
            label="Business Description"
            name="businessDescription"
            value={formData.billFrom.businessDescription || ""}
            onChange={(e) => handleInputChange(e, "billFrom")}
            placeholder="e.g., Official Tax Invoice & Receipt"
          />
          <InputField
            label="Email"
            type="email"
            name="email"
            value={formData.billFrom.email}
            onChange={(e) => handleInputChange(e, "billFrom")}
          />
          <TextAreaField
            label="Address"
            name="address"
            value={formData.billFrom.address}
            onChange={(e) => handleInputChange(e, "billFrom")}
          />
          <InputField
            label="Phone"
            name="phone"
            value={formData.billFrom.phone}
            onChange={(e) => handleInputChange(e, "billFrom")}
          />
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm shadow-gray-100 border border-slate-200 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Bill To</h3>
          <InputField
            label="Client Name"
            name="clientName"
            value={formData.billTo.clientName}
            onChange={(e) => handleInputChange(e, "billTo")}
          />
          <InputField
            label="Client Email"
            type="email"
            name="email"
            value={formData.billTo.email}
            onChange={(e) => handleInputChange(e, "billTo")}
          />
          <TextAreaField
            label="Client Address"
            name="address"
            value={formData.billTo.address}
            onChange={(e) => handleInputChange(e, "billTo")}
          />
          <InputField
            label="Client Phone"
            name="phone"
            value={formData.billTo.phone}
            onChange={(e) => handleInputChange(e, "billTo")}
          />
        </div>
      </div>

      <QuickAddItemsSection onAddItem={handleQuickAddItem} />

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm shadow-gray-100 overflow-hidden ">
        <div className="p-4 sm:p-6 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg font-semibold text-slate-900">Items</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-2 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="px-2 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Qty
                </th>
                <th className="px-2 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-2 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Tax (%)
                </th>
                <th className="px-2 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Total{" "}
                </th>
                <th className="px-2 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  {" "}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {formData.items.map((item, index) => (
                <tr key={index} className="hover:bg-slate-50">
                  <td className="px-2 sm:px-6 py-4">
                    <input
                      type="text"
                      name="name"
                      value={item.name}
                      onChange={(e) => handleInputChange(e, null, index)}
                      className="w-full h-10 px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent "
                      placeholder="Item name"
                    />
                  </td>
                  <td className="px-2 sm:px-6 py-4">
                    <input
                      type="number"
                      name="quantity"
                      value={item.quantity}
                      onChange={(e) => handleInputChange(e, null, index)}
                      className="w-full h-10 px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent "
                      placeholder="1"
                    />
                  </td>
                  <td className="px-2 sm:px-6 py-4">
                    <input
                      type="number"
                      name="unitPrice"
                      value={item.unitPrice}
                      onChange={(e) => handleInputChange(e, null, index)}
                      className="w-full h-10 px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent "
                      placeholder="00.0"
                    />
                  </td>
                  <td className="px-2 sm:px-6 py-4">
                    <input
                      type="number"
                      name="taxPercent"
                      value={item.taxPercent}
                      onChange={(e) => handleInputChange(e, null, index)}
                      className="w-full h-10 px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent "
                      placeholder="0"
                    />
                  </td>
                  <td className="px-2 sm:px-6 py-4 text-sm text-slate-500">
                    {formatCurrency(
                      (item.quantity || 0) *
                        (item.unitPrice || 0) *
                        (1 + (item.taxPercent || 0) / 100),
                    )}
                  </td>
                  <td className="px-2 sm:px-6 py-4">
                    <Button
                      type="button"
                      variant="ghost"
                      size="small"
                      onClick={() => handleRemoveItem(index)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 sm:p-6 border-t border-slate-200">
          <Button
            type="button"
            variant="secondary"
            onClick={handleAddItem}
            icon={Plus}
          >
            Add Item
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm shadow-gray-100 border border-slate-200 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Notes & Terms
          </h3>
          <TextAreaField
            label="Notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
          />
          <SelectedField
            label="Payment Terms"
            name="paymentTerms"
            value={formData.paymentTerms}
            onChange={handleInputChange}
            options={["None", "Net 15", "Net 30", "Net 60", "Due on receipt"]}
          />
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm shadow-gray-100 border border-slate-200 flex flex-col justify-center">
          <div className="space-y-4">
            <div className="flex justify-between text-sm text-slate-600">
              <p>SubTotal: </p>
              <p>{formatCurrency(subtotal)}</p>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <p>Tax: </p>
              <p>{formatCurrency(taxTotal)}</p>
            </div>
            <div className="flex justify-between text-lg font-semibold  text-slate-900 border-t border-slate-200 pt-4 mt-4">
              <p>Total: </p>
              <p>{formatCurrency(total)}</p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

const CreateInvoice = ({ existingInvoice, onSave } = {}) => {
  const location = useLocation();
  const formKey = existingInvoice
    ? `edit-${existingInvoice._id || "existing"}`
    : `new-${location.key}`;

  return (
    <CreateInvoiceForm
      key={formKey}
      existingInvoice={existingInvoice}
      onSave={onSave}
    />
  );
};

export default CreateInvoice;
