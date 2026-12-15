import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";
import {
  Check,
  Clock,
  FileClock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import { formatCurrency } from "../../utils/helper";
import {
  DRAFTS_UPDATED_EVENT,
  calculateDraftSummary,
  deleteDraft,
  getDraftStorageKey,
  getDrafts,
} from "../../utils/invoiceDrafts";

const DraftInvoices = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [drafts, setDrafts] = useState(() => getDrafts(user));
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const syncDrafts = () => {
      setDrafts(getDrafts(user));
    };

    syncDrafts();

    const handleStorage = (event) => {
      if (!event.key || event.key === getDraftStorageKey(user)) {
        syncDrafts();
      }
    };

    window.addEventListener(DRAFTS_UPDATED_EVENT, syncDrafts);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(DRAFTS_UPDATED_EVENT, syncDrafts);
      window.removeEventListener("storage", handleStorage);
    };
  }, [user]);

  const filteredDrafts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return drafts;

    return drafts.filter((draft) => {
      const clientName = draft.data?.billTo?.clientName?.toLowerCase() || "";
      const clientEmail = draft.data?.billTo?.email?.toLowerCase() || "";
      const notes = draft.data?.notes?.toLowerCase() || "";
      const itemNames = (draft.data?.items || [])
        .map((item) => item?.name?.toLowerCase() || "")
        .join(" ");

      return (
        clientName.includes(query) ||
        clientEmail.includes(query) ||
        itemNames.includes(query) ||
        notes.includes(query)
      );
    });
  }, [drafts, searchTerm]);

  const handleOpenDraft = (draftId) => {
    navigate("/invoices/new", { state: { draftId } });
  };

  const handleConfirmDelete = (e, draftId) => {
    e.stopPropagation();
    deleteDraft(user, draftId);
    setConfirmDeleteId(null);
    toast.success("Draft deleted");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Invoice Drafts
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Unfinished invoices auto-saved on this browser. Click any draft to
            continue editing.
          </p>
        </div>

        <Button onClick={() => navigate("/invoices/new")} icon={Plus}>
          Create Invoice
        </Button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="p-4 sm:p-6 border-b border-slate-200">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search drafts by client or item..."
              className="w-full h-10 pl-10 pr-4 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {filteredDrafts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <FileClock className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {drafts.length === 0
                ? "No drafts saved yet"
                : "No matching drafts"}
            </h3>
            <p className="text-sm text-slate-500 mb-6 max-w-md">
              {drafts.length === 0
                ? "When you add items or fill details in Create Invoice and switch screens, your progress is saved here automatically."
                : "Try a different search term to find your saved draft."}
            </p>
            {drafts.length === 0 && (
              <Button onClick={() => navigate("/invoices/new")} icon={Plus}>
                Start New Invoice
              </Button>
            )}
          </div>
        ) : (
          <div className="w-[90vw] md:w-auto overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Estimated Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Last Saved
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredDrafts.map((draft) => {
                  const summary = calculateDraftSummary(draft.data);
                  const clientName =
                    draft.data?.billTo?.clientName?.trim() || "Untitled Draft";
                  const clientEmail = draft.data?.billTo?.email?.trim();
                  const isConfirming = confirmDeleteId === draft.id;

                  return (
                    <tr
                      key={draft.id}
                      onClick={() => handleOpenDraft(draft.id)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">
                          {clientName}
                        </div>
                        {clientEmail && (
                          <div className="text-xs text-slate-500">
                            {clientEmail}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 max-w-xs">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-800 shrink-0">
                            {summary.itemCount}{" "}
                            {summary.itemCount === 1 ? "item" : "items"}
                          </span>
                          {summary.itemPreview && (
                            <span className="text-sm text-slate-600 truncate">
                              {summary.itemPreview}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-800">
                        {formatCurrency(summary.total)}
                      </td>

                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm text-slate-500"
                        title={moment(draft.updatedAt).format(
                          "MMM D, YYYY h:mm A",
                        )}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {moment(draft.updatedAt).fromNow()}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div
                          className="flex items-center justify-end gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            size="small"
                            variant="secondary"
                            onClick={() => handleOpenDraft(draft.id)}
                          >
                            <Pencil className="w-3.5 h-3.5 mr-1.5" />
                            Continue
                          </Button>

                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleConfirmDelete(e, draft.id)
                                }
                                className="p-1.5 rounded-md bg-red-600 text-white hover:bg-red-700"
                                title="Confirm delete"
                                aria-label="Confirm delete draft"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteId(null);
                                }}
                                className="p-1.5 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200"
                                title="Cancel delete"
                                aria-label="Cancel delete draft"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <Button
                              size="small"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(draft.id);
                              }}
                              title="Delete draft"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DraftInvoices;
