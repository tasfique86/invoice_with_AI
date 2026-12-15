import { useState } from "react";
import { PackagePlus, Pencil, X } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../ui/Button";
import InputField from "../ui/InputField";
import { CURRENCY_SYMBOL } from "../../utils/helper";

function getInitialFormState(editingItem) {
  if (editingItem) {
    return {
      name: editingItem.name ?? "",
      defaultQuantity: editingItem.defaultQuantity ?? 1,
      unitPrice: editingItem.unitPrice ?? 0,
      taxPercent: editingItem.taxPercent ?? 0,
    };
  }
  return {
    name: "",
    defaultQuantity: 1,
    unitPrice: "",
    taxPercent: 0,
  };
}

function QuickItemModal({ onClose, onSave, editingItem }) {
  const [formData, setFormData] = useState(() =>
    getInitialFormState(editingItem),
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const trimmedName = formData.name.trim();
    const defaultQuantity = Number(formData.defaultQuantity || 1);
    const unitPrice = Number(formData.unitPrice === "" ? 0 : formData.unitPrice);
    const taxPercent = Number(formData.taxPercent === "" ? 0 : formData.taxPercent);

    if (!trimmedName) {
      toast.error("Please enter an item name.");
      return;
    }

    if (Number.isNaN(defaultQuantity) || defaultQuantity < 1) {
      toast.error("Default quantity must be at least 1.");
      return;
    }

    if (Number.isNaN(unitPrice) || unitPrice < 0) {
      toast.error("Unit price must be 0 or greater.");
      return;
    }

    if (Number.isNaN(taxPercent) || taxPercent < 0) {
      toast.error("Tax percent must be 0 or greater.");
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        name: trimmedName,
        defaultQuantity,
        unitPrice,
        taxPercent,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  const isEditing = Boolean(editingItem);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center justify-center min-h-screen px-4 text-center">
        <div
          className="fixed inset-0 bg-black/30 transition-opacity"
          onClick={onClose}
        />

        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative text-left transform transition-all border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center">
              {isEditing ? (
                <Pencil className="w-5 h-5 mr-2 text-blue-700" />
              ) : (
                <PackagePlus className="w-5 h-5 mr-2 text-blue-700" />
              )}
              {isEditing ? "Edit Quick Item" : "New Quick Item"}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            <InputField
              label="Item Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Website Design, Consulting Hour"
              autoFocus
            />

            <div className="grid grid-cols-3 gap-3">
              <InputField
                label="Default Qty"
                name="defaultQuantity"
                type="number"
                min="1"
                step="1"
                value={formData.defaultQuantity}
                onChange={handleChange}
                placeholder="1"
              />
              <InputField
                label={`Price (${CURRENCY_SYMBOL})`}
                name="unitPrice"
                type="number"
                min="0"
                step="0.01"
                value={formData.unitPrice}
                onChange={handleChange}
                placeholder="0.00"
              />
              <InputField
                label="Tax (%)"
                name="taxPercent"
                type="number"
                min="0"
                step="0.1"
                value={formData.taxPercent}
                onChange={handleChange}
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} isLoading={isSaving}>
              {isEditing ? "Update Item" : "Save Quick Item"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickItemModal;
