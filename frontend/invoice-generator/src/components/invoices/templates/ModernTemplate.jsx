import { formatCurrency } from "../../../utils/helper";

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getStatusBadgeClasses = (status) => {
  if (status === "Paid") return "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30";
  if (status === "Pending") return "bg-amber-500/20 text-amber-200 border border-amber-400/30";
  if (status === "Partial") return "bg-yellow-500/20 text-yellow-200 border border-yellow-400/30";
  return "bg-rose-500/20 text-rose-200 border border-rose-400/30";
};

const ModernTemplate = ({ invoice, paperSize = "A4" }) => {
  const isA5 = paperSize === "A5";
  const billFrom = invoice?.billFrom || {};
  const billTo = invoice?.billTo || {};
  const hasValidDueDate = Boolean(
    invoice?.dueDate && !Number.isNaN(new Date(invoice.dueDate).getTime()),
  );
  const hasPaymentTerms = Boolean(
    invoice?.paymentTerms &&
      invoice.paymentTerms.trim() !== "" &&
      invoice.paymentTerms.toLowerCase() !== "none",
  );

  return (
    <div
      className={`bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden invoice-sheet invoice-${paperSize.toLowerCase()} ${
        isA5 ? "text-xs" : "text-sm"
      }`}
    >
      {/* Accent Header Banner */}
      <div
        className={`bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start gap-4 ${
          isA5 ? "px-5 py-4" : "px-6 sm:px-10 py-7"
        }`}
      >
        <div>
          <h1
            className={`font-bold tracking-tight ${
              isA5 ? "text-xl" : "text-2xl sm:text-3xl"
            }`}
          >
            {billFrom.businessName}
          </h1>
          {billFrom.businessDescription && (
            <p
              className={`font-medium text-blue-300 mt-1 ${
                isA5 ? "text-xs" : "text-sm"
              }`}
            >
              {billFrom.businessDescription}
            </p>
          )}
          <div
            className={`text-slate-300 mt-2 space-y-0.5 ${
              isA5 ? "text-[11px]" : "text-xs"
            }`}
          >
            {billFrom.address && <p>{billFrom.address}</p>}
            <p>
              {[billFrom.email, billFrom.phone].filter(Boolean).join(" • ")}
            </p>
          </div>
        </div>

        <div className="sm:text-right">
          <h2
            className={`font-extrabold tracking-widest uppercase ${
              isA5 ? "text-xl" : "text-2xl sm:text-3xl"
            }`}
          >
            INVOICE
          </h2>
          <p className="font-mono text-slate-300 mt-1">
            # {invoice.invoiceNumber}
          </p>
          <div className="mt-2.5">
            <span
              className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold ${getStatusBadgeClasses(
                invoice.status,
              )}`}
            >
              {invoice.status}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className={isA5 ? "p-5 space-y-5" : "p-6 sm:p-10 space-y-7"}>
        {/* Bill To + Metadata Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <h3 className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-1.5">
              Billed To
            </h3>
            <p
              className={`font-bold text-slate-900 ${
                isA5 ? "text-sm" : "text-base"
              }`}
            >
              {billTo.clientName}
            </p>
            {billTo.address && (
              <p className="text-slate-600 mt-0.5">{billTo.address}</p>
            )}
            {billTo.email && <p className="text-slate-600">{billTo.email}</p>}
            {billTo.phone && <p className="text-slate-600">{billTo.phone}</p>}
          </div>

          <div
            className={`rounded-lg bg-slate-50 border border-slate-200 p-4 grid ${
              hasValidDueDate ? "grid-cols-2" : "grid-cols-1"
            } gap-3 content-center`}
          >
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Invoice Date
              </p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {formatDate(invoice.invoiceDate || invoice.createdAt)}
              </p>
            </div>
            {hasValidDueDate && (
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Due Date
                </p>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {formatDate(invoice.dueDate)}
                </p>
              </div>
            )}
            {hasPaymentTerms && (
              <div
                className={`${
                  hasValidDueDate ? "col-span-2" : ""
                } pt-2 border-t border-slate-200 flex items-center justify-between`}
              >
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Payment Terms
                </span>
                <span className="font-semibold text-slate-800">
                  {invoice.paymentTerms}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Items Table */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full divide-y divide-slate-200">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th
                  className={`${
                    isA5 ? "px-3 py-2" : "px-4 sm:px-6 py-3"
                  } text-left text-xs font-semibold uppercase tracking-wider`}
                >
                  Item Description
                </th>
                <th
                  className={`${
                    isA5 ? "px-2 py-2" : "px-4 sm:px-6 py-3"
                  } text-center text-xs font-semibold uppercase tracking-wider`}
                >
                  Qty
                </th>
                <th
                  className={`${
                    isA5 ? "px-3 py-2" : "px-4 sm:px-6 py-3"
                  } text-right text-xs font-semibold uppercase tracking-wider`}
                >
                  Unit Price
                </th>
                <th
                  className={`${
                    isA5 ? "px-3 py-2" : "px-4 sm:px-6 py-3"
                  } text-right text-xs font-semibold uppercase tracking-wider`}
                >
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoice.items?.map((item, index) => (
                <tr
                  key={item._id || index}
                  className={index % 2 === 1 ? "bg-slate-50/70" : "bg-white"}
                >
                  <td
                    className={`${
                      isA5 ? "px-3 py-2.5 text-xs" : "px-4 sm:px-6 py-3.5 text-sm"
                    } font-medium text-slate-900`}
                  >
                    {item.name}
                  </td>
                  <td
                    className={`${
                      isA5 ? "px-2 py-2.5 text-xs" : "px-4 sm:px-6 py-3.5 text-sm"
                    } text-center font-medium text-slate-700`}
                  >
                    {item.quantity}
                  </td>
                  <td
                    className={`${
                      isA5 ? "px-3 py-2.5 text-xs" : "px-4 sm:px-6 py-3.5 text-sm"
                    } text-right font-medium text-slate-700 whitespace-nowrap`}
                  >
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td
                    className={`${
                      isA5 ? "px-3 py-2.5 text-xs" : "px-4 sm:px-6 py-3.5 text-sm"
                    } text-right font-semibold text-slate-900 whitespace-nowrap`}
                  >
                    {formatCurrency(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Box */}
        <div className="flex justify-end">
          <div
            className={`w-full rounded-lg bg-slate-50 border border-slate-200 p-4 ${
              isA5 ? "max-w-[220px] space-y-2" : "max-w-sm space-y-2.5"
            }`}
          >
            <div className="flex justify-between text-slate-600">
              <span>SubTotal</span>
              <span className="font-medium text-slate-800">
                {formatCurrency(invoice.subTotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax</span>
              <span className="font-medium text-slate-800">
                {formatCurrency(invoice.taxTotal)}
              </span>
            </div>
            <div
              className={`flex justify-between font-bold text-white bg-blue-950 rounded-md px-3 py-2 mt-2 ${
                isA5 ? "text-sm" : "text-base"
              }`}
            >
              <span>Total Due</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-1.5">
              Notes
            </h3>
            <p className="text-slate-600">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModernTemplate;
