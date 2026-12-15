import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPath";
import Button from "../ui/Button";
import QuickItemModal from "./QuickItemModal";
import { formatCurrency } from "../../utils/helper";

function QuickAddItemsSection({ onAddItem }) {
  const [quickItems, setQuickItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchQuickItems = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(API_PATHS.QUICK_ITEMS.GET_ALL);
        setQuickItems(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Failed to fetch quick items:", error);
        toast.error("Failed to load quick add items.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuickItems();
  }, []);

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return quickItems;
    return quickItems.filter((item) =>
      item.name?.toLowerCase().includes(query),
    );
  }, [quickItems, searchTerm]);

  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setConfirmDeleteId(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, item) => {
    e.stopPropagation();
    setEditingItem(item);
    setConfirmDeleteId(null);
    setIsModalOpen(true);
  };

  const handleSaveQuickItem = async (payload) => {
    try {
      if (editingItem) {
        const response = await axiosInstance.put(
          API_PATHS.QUICK_ITEMS.UPDATE(editingItem._id),
          payload,
        );
        setQuickItems((prev) =>
          prev.map((item) =>
            item._id === editingItem._id ? response.data : item,
          ),
        );
        toast.success("Quick item updated.");
      } else {
        const response = await axiosInstance.post(
          API_PATHS.QUICK_ITEMS.CREATE,
          payload,
        );
        setQuickItems((prev) => [response.data, ...prev]);
        toast.success("Quick item added to list.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to save quick item.",
      );
      throw error;
    }
  };

  const handleRequestDelete = (e, id) => {
    e.stopPropagation();
    setConfirmDeleteId(id);
  };

  const handleCancelDelete = (e) => {
    e.stopPropagation();
    setConfirmDeleteId(null);
  };

  const handleConfirmDelete = async (e, id) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await axiosInstance.delete(API_PATHS.QUICK_ITEMS.DELETE(id));
      setQuickItems((prev) => prev.filter((item) => item._id !== id));
      toast.success("Quick item deleted.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete quick item.",
      );
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleSelectItem = (item) => {
    if (confirmDeleteId === item._id) return;
    onAddItem(item);
  };

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm shadow-gray-100 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 bg-blue-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-700" />
              Quick Add Items
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Click any saved item to add it to this invoice instantly.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {quickItems.length > 0 && (
              <div className="relative flex-1 sm:w-52">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.preventDefault();
                  }}
                  placeholder="Search quick items..."
                  className="w-full h-9 pl-9 pr-3 text-sm border border-slate-200 rounded-md bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}

            <Button
              type="button"
              variant="secondary"
              size="small"
              icon={Plus}
              onClick={handleOpenCreateModal}
            >
              New Quick Item
            </Button>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center py-6 text-slate-500 text-sm gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading quick items...
            </div>
          ) : quickItems.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
              <p className="text-sm text-slate-600 mb-3">
                No quick items saved yet. Create reusable products or services
                to fill invoices faster.
              </p>
              <Button
                type="button"
                variant="primary"
                size="small"
                icon={Plus}
                onClick={handleOpenCreateModal}
              >
                Create First Quick Item
              </Button>
            </div>
          ) : filteredItems.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">
              No quick items match "{searchTerm}".
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredItems.map((item) => {
                const isConfirmingDelete = confirmDeleteId === item._id;
                const isDeleting = deletingId === item._id;

                return (
                  <div
                    key={item._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectItem(item)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectItem(item);
                      }
                    }}
                    className="group flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/40 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <Plus className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {item.name}
                        </p>
                      </div>
                      <div className="flex items-center flex-wrap gap-x-2.5 gap-y-0.5 mt-1 pl-5 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">
                          {formatCurrency(item.unitPrice)}
                        </span>
                        {Number(item.defaultQuantity || 1) > 1 && (
                          <span>Qty: {item.defaultQuantity}</span>
                        )}
                        {Number(item.taxPercent || 0) > 0 && (
                          <span>Tax: {item.taxPercent}%</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={(e) => handleConfirmDelete(e, item._id)}
                            className="p-1.5 rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                            title="Confirm delete"
                            aria-label="Confirm delete"
                          >
                            {isDeleting ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={handleCancelDelete}
                            className="p-1.5 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200"
                            title="Cancel delete"
                            aria-label="Cancel delete"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={(e) => handleOpenEditModal(e, item)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-blue-700 hover:bg-blue-100/70 transition-colors"
                            title="Edit quick item"
                            aria-label={`Edit ${item.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleRequestDelete(e, item._id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete quick item"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <QuickItemModal
          key={editingItem?._id || "new"}
          onClose={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSaveQuickItem}
          editingItem={editingItem}
        />
      )}
    </>
  );
}

export default QuickAddItemsSection;
