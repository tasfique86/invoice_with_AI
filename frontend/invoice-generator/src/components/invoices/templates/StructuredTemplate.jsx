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
  if (status === "Paid") return "bg-emerald-100 text-emerald-800";
  if (status === "Pending") return "bg-amber-100 text-amber-800";
  if (status === "Partial") return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
};

const StructuredTemplate = ({ invoice, paperSize = "A4" }) => {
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
  const detailGridCols =
    hasValidDueDate && hasPaymentTerms
      ? "sm:grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr]"
      : hasValidDueDate || hasPaymentTerms
        ? "sm:grid-cols-[1.8fr_1fr_1fr]"
        : "sm:grid-cols-[2fr_1fr]";

  return (
    <div
      className={`bg-white rounded-lg shadow-md border border-slate-200 invoice-sheet invoice-${paperSize.toLowerCase()} ${
        isA5 ? "p-5 sm:p-6 text-xs" : "p-6 sm:p-8 md:p-12"
      }`}
    >
      {/* ================= HEADER ================= */}
      <div
        className={`grid grid-cols-[1fr_auto] items-start gap-4 border-b-2 border-slate-900 ${
          isA5 ? "pb-4" : "pb-6"
        }`}
      >
        {/* Company Information */}
        <div className="min-w-0">
          <h2
            className={`font-bold tracking-tight text-slate-900 uppercase ${
              isA5 ? "text-lg" : "text-xl sm:text-2xl"
            }`}
          >
            {billFrom.businessName}
          </h2>
          {billFrom.businessDescription && (
            <p
              className={`font-medium text-slate-600 mt-1 ${
                isA5 ? "text-xs" : "text-sm"
              }`}
            >
              {billFrom.businessDescription}
            </p>
          )}

          <div
            className={`mt-2 space-y-1 text-slate-500 ${
              isA5 ? "text-[11px]" : "text-xs sm:text-sm"
            }`}
          >
            {billFrom.address && <p>{billFrom.address}</p>}
            {billFrom.email && <p>{billFrom.email}</p>}
            {billFrom.phone && <p>{billFrom.phone}</p>}
          </div>
        </div>

        {/* Invoice Information */}
        <div className="text-right">
          <h1
            className={`font-extrabold tracking-wider text-slate-900 ${
              isA5 ? "text-2xl" : "text-3xl sm:text-4xl"
            }`}
          >
            INVOICE
          </h1>

          <p
            className={`mt-2 font-medium text-slate-500 whitespace-nowrap ${
              isA5 ? "text-xs" : "text-sm sm:text-base"
            }`}
          >
            # {invoice.invoiceNumber}
          </p>

          <span
            className={`inline-flex mt-3 items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClasses(
              invoice.status,
            )}`}
          >
            {invoice.status}
          </span>
        </div>
      </div>

      {/* ================= BILL TO + INVOICE DETAILS ================= */}
      <div
        className={`grid grid-cols-1 ${detailGridCols} gap-5 sm:gap-0 border-b border-slate-200 ${
          isA5 ? "py-4" : "py-6"
        }`}
      >
        {/* Bill To */}
        <div className={isA5 ? "sm:pr-3" : "sm:pr-5"}>
          <h3
            className={`font-bold text-slate-600 uppercase tracking-wide ${
              isA5 ? "text-[11px] mb-2" : "text-sm mb-3"
            }`}
          >
            Bill To
          </h3>

          <p
            className={`font-bold text-slate-900 ${
              isA5 ? "text-xs" : "text-base"
            }`}
          >
            {billTo.clientName}
          </p>

          {billTo.address && (
            <p
              className={`text-slate-700 mt-1 ${
                isA5 ? "text-[11px]" : "text-sm"
              }`}
            >
              {billTo.address}
            </p>
          )}

          {billTo.email && (
            <p
              className={`text-slate-700 mt-1 ${
                isA5 ? "text-[11px]" : "text-sm"
              }`}
            >
              {billTo.email}
            </p>
          )}

          {billTo.phone && (
            <p className={`text-slate-700 ${isA5 ? "text-[11px]" : "text-sm"}`}>
              {billTo.phone}
            </p>
          )}
        </div>

        {/* Invoice Date */}
        <div
          className={`sm:border-l border-slate-300 ${
            isA5 ? "sm:px-3" : "sm:px-5"
          }`}
        >
          <h3
            className={`font-semibold text-slate-600 uppercase tracking-wide ${
              isA5 ? "text-[10px] mb-1.5" : "text-xs sm:text-sm mb-3"
            }`}
          >
            Invoice Date
          </h3>

          <p
            className={`font-medium text-slate-900 whitespace-nowrap ${
              isA5 ? "text-xs" : "text-sm sm:text-base"
            }`}
          >
            {formatDate(invoice.invoiceDate || invoice.createdAt)}
          </p>
        </div>

        {/* Due Date */}
        {hasValidDueDate && (
          <div
            className={`sm:border-l border-slate-300 ${
              isA5 ? "sm:px-3" : "sm:px-5"
            }`}
          >
            <h3
              className={`font-semibold text-slate-600 uppercase tracking-wide ${
                isA5 ? "text-[10px] mb-1.5" : "text-xs sm:text-sm mb-3"
              }`}
            >
              Due Date
            </h3>

            <p
              className={`font-medium text-slate-900 whitespace-nowrap ${
                isA5 ? "text-xs" : "text-sm sm:text-base"
              }`}
            >
              {formatDate(invoice.dueDate)}
            </p>
          </div>
        )}

        {/* Payment Terms */}
        {hasPaymentTerms && (
          <div
            className={`sm:border-l border-slate-300 ${
              isA5 ? "sm:pl-3" : "sm:pl-5"
            }`}
          >
            <h3
              className={`font-semibold text-slate-600 uppercase tracking-wide ${
                isA5 ? "text-[10px] mb-1.5" : "text-xs sm:text-sm mb-3"
              }`}
            >
              Payment Terms
            </h3>

            <p
              className={`font-medium text-slate-900 whitespace-nowrap ${
                isA5 ? "text-xs" : "text-sm sm:text-base"
              }`}
            >
              {invoice.paymentTerms}
            </p>
          </div>
        )}
      </div>

      {/* ================= ITEMS TABLE ================= */}
      <div
        className={`bg-white border border-slate-200 rounded-lg overflow-hidden ${
          isA5 ? "mt-4" : "mt-6"
        }`}
      >
        <table className="w-full divide-y divide-slate-200">
          <thead className="bg-slate-100">
            <tr>
              <th
                className={`${
                  isA5 ? "px-2.5 py-2" : "px-3 sm:px-6 py-3"
                } text-left text-xs font-bold text-slate-700 uppercase tracking-wider`}
              >
                Item
              </th>

              <th
                className={`${
                  isA5 ? "px-2 py-2" : "px-3 sm:px-6 py-3"
                } text-center text-xs font-bold text-slate-700 uppercase tracking-wider`}
              >
                Qty
              </th>

              <th
                className={`${
                  isA5 ? "px-2.5 py-2" : "px-3 sm:px-6 py-3"
                } text-right text-xs font-bold text-slate-700 uppercase tracking-wider`}
              >
                Price
              </th>

              <th
                className={`${
                  isA5 ? "px-2.5 py-2" : "px-3 sm:px-6 py-3"
                } text-right text-xs font-bold text-slate-700 uppercase tracking-wider`}
              >
                Total
              </th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-slate-200">
            {invoice.items?.map((item, index) => (
              <tr key={item._id || index}>
                <td
                  className={`${
                    isA5 ? "px-2.5 py-2.5 text-xs" : "px-3 sm:px-6 py-4 text-sm"
                  } font-medium text-slate-900`}
                >
                  {item.name}
                </td>

                <td
                  className={`${
                    isA5 ? "px-2 py-2.5 text-xs" : "px-3 sm:px-6 py-4 text-sm"
                  } text-center font-medium text-slate-900`}
                >
                  {item.quantity}
                </td>

                <td
                  className={`${
                    isA5 ? "px-2.5 py-2.5 text-xs" : "px-3 sm:px-6 py-4 text-sm"
                  } text-right font-medium text-slate-900 whitespace-nowrap`}
                >
                  {formatCurrency(item.unitPrice)}
                </td>

                <td
                  className={`${
                    isA5 ? "px-2.5 py-2.5 text-xs" : "px-3 sm:px-6 py-4 text-sm"
                  } text-right font-medium text-slate-900 whitespace-nowrap`}
                >
                  {formatCurrency(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= TOTALS ================= */}
      <div className={`flex justify-end ${isA5 ? "mt-5" : "mt-8"}`}>
        <div
          className={`w-full ${
            isA5 ? "max-w-[210px] space-y-2" : "max-w-sm space-y-3"
          }`}
        >
          <div
            className={`flex text-slate-600 justify-between ${
              isA5 ? "text-xs" : "text-sm"
            }`}
          >
            <span>SubTotal</span>
            <span>{formatCurrency(invoice.subTotal)}</span>
          </div>

          <div
            className={`flex text-slate-600 justify-between ${
              isA5 ? "text-xs" : "text-sm"
            }`}
          >
            <span>Tax</span>
            <span>{formatCurrency(invoice.taxTotal)}</span>
          </div>

          <div
            className={`flex font-bold text-slate-900 border-t border-slate-300 justify-between ${
              isA5 ? "text-sm pt-2 mt-2" : "text-lg pt-3 mt-3"
            }`}
          >
            <span>Total</span>
            <span>{formatCurrency(invoice.total)}</span>
          </div>
        </div>
      </div>

      {/* ================= NOTES ================= */}
      {invoice.notes && (
        <div
          className={`border-t border-slate-300 ${
            isA5 ? "mt-5 pt-4" : "mt-8 pt-6"
          }`}
        >
          <h3
            className={`font-bold text-slate-600 uppercase tracking-wide ${
              isA5 ? "text-xs mb-2" : "text-sm mb-3"
            }`}
          >
            Notes
          </h3>

          <p className={`text-slate-600 ${isA5 ? "text-xs" : "text-sm"}`}>
            {invoice.notes}
          </p>
        </div>
      )}
    </div>
  );
};

export default StructuredTemplate;
