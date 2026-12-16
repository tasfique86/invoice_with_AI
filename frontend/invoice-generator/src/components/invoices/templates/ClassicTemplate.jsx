import { formatCurrency } from "../../../utils/helper";

const getStatusBadgeClasses = (status) => {
  if (status === "Paid") return "bg-emerald-100 text-emerald-800";
  if (status === "Pending") return "bg-amber-100 text-amber-800";
  if (status === "Partial") return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
};

const ClassicTemplate = ({ invoice, paperSize = "A4" }) => {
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
      className={`bg-white rounded-lg shadow-md border border-slate-200 invoice-sheet invoice-${paperSize.toLowerCase()} ${
        isA5 ? "p-5 sm:p-6 text-xs" : "p-6 sm:p-8 md:p-12 text-sm"
      }`}
    >
      {/* CLASSIC MINIMAL HEADING */}
      <div
        className={`flex flex-col sm:flex-row justify-between items-start border-b border-slate-200 ${
          isA5 ? "pb-4" : "pb-7"
        }`}
      >
        {/* Left Top: Company Name & Title/Subtitle below */}
        <div>
          <h1
            className={`font-bold tracking-tight text-slate-900 ${
              isA5 ? "text-xl" : "text-2xl sm:text-3xl"
            }`}
          >
            {billFrom.businessName}
          </h1>
          {billFrom.businessDescription && (
            <p
              className={`font-medium text-slate-500 mt-1 ${
                isA5 ? "text-xs" : "text-sm"
              }`}
            >
              {billFrom.businessDescription}
            </p>
          )}
          <div
            className={`text-slate-500 mt-2 space-y-0.5 ${
              isA5 ? "text-[11px]" : "text-xs"
            }`}
          >
            {billFrom.address && <p>{billFrom.address}</p>}
            <p>
              {[billFrom.email, billFrom.phone].filter(Boolean).join(" • ")}
            </p>
          </div>
        </div>

        {/* Right Top: INVOICE & Invoice ID below */}
        <div className="text-left sm:text-right mt-4 sm:mt-0">
          <h2
            className={`font-extrabold tracking-widest text-slate-900 uppercase ${
              isA5 ? "text-xl" : "text-2xl sm:text-3xl"
            }`}
          >
            INVOICE
          </h2>
          <p
            className={`font-mono font-medium text-slate-500 mt-1 ${
              isA5 ? "text-xs" : "text-sm"
            }`}
          >
            # {invoice.invoiceNumber}
          </p>
          <div className="mt-2.5">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClasses(
                invoice.status,
              )}`}
            >
              {invoice.status}
            </span>
          </div>
        </div>
      </div>

      {/* Bill To & Invoice Metadata */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 gap-6 ${
          isA5 ? "my-4" : "my-7"
        }`}
      >
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Bill To
          </h3>
          <p
            className={`font-semibold text-slate-800 ${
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

        <div className="sm:text-right flex flex-col sm:items-end justify-center space-y-1.5">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">
              Invoice Date:
            </span>
            <span className="font-medium text-slate-700">
              {new Date(
                invoice.invoiceDate || invoice.createdAt || invoice.dueDate,
              ).toLocaleDateString()}
            </span>
          </div>
          {hasValidDueDate && (
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">
                Due Date:
              </span>
              <span className="font-medium text-slate-700">
                {new Date(invoice.dueDate).toLocaleDateString()}
              </span>
            </div>
          )}
          {hasPaymentTerms && (
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">
                Terms:
              </span>
              <span className="font-medium text-slate-700">
                {invoice.paymentTerms}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th
                className={`${
                  isA5 ? "px-3 py-2" : "px-4 sm:px-6 py-3"
                } text-left text-xs font-semibold text-slate-500 uppercase tracking-wider`}
              >
                Item
              </th>
              <th
                className={`${
                  isA5 ? "px-2 py-2" : "px-4 sm:px-6 py-3"
                } text-center text-xs font-semibold text-slate-500 uppercase tracking-wider`}
              >
                Qty
              </th>
              <th
                className={`${
                  isA5 ? "px-3 py-2" : "px-4 sm:px-6 py-3"
                } text-right text-xs font-semibold text-slate-500 uppercase tracking-wider`}
              >
                Price
              </th>
              <th
                className={`${
                  isA5 ? "px-3 py-2" : "px-4 sm:px-6 py-3"
                } text-right text-xs font-semibold text-slate-500 uppercase tracking-wider`}
              >
                Total
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-slate-200 divide-y">
            {invoice.items?.map((item, index) => (
              <tr key={item._id || index}>
                <td
                  className={`${
                    isA5 ? "px-3 py-2.5 text-xs" : "px-4 py-4 sm:px-6 text-sm"
                  } font-medium text-slate-900`}
                >
                  {item.name}
                </td>
                <td
                  className={`${
                    isA5 ? "px-2 py-2.5 text-xs" : "px-4 py-4 sm:px-6 text-sm"
                  } text-center font-medium text-slate-900`}
                >
                  {item.quantity}
                </td>
                <td
                  className={`${
                    isA5 ? "px-3 py-2.5 text-xs" : "px-4 py-4 sm:px-6 text-sm"
                  } text-right font-medium text-slate-900 whitespace-nowrap`}
                >
                  {formatCurrency(item.unitPrice)}
                </td>
                <td
                  className={`${
                    isA5 ? "px-3 py-2.5 text-xs" : "px-4 py-4 sm:px-6 text-sm"
                  } text-right font-medium text-slate-900 whitespace-nowrap`}
                >
                  {formatCurrency(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className={`flex justify-end ${isA5 ? "mt-5" : "mt-8"}`}>
        <div
          className={`w-full ${
            isA5 ? "max-w-[210px] space-y-2" : "max-w-sm space-y-3"
          }`}
        >
          <div className="flex text-slate-600 justify-between">
            <span>SubTotal</span>
            <span>{formatCurrency(invoice.subTotal)}</span>
          </div>
          <div className="flex text-slate-600 justify-between">
            <span>Tax</span>
            <span>{formatCurrency(invoice.taxTotal)}</span>
          </div>
          <div
            className={`flex font-semibold text-slate-900 border-t border-slate-300 justify-between ${
              isA5 ? "text-sm pt-2 mt-2" : "text-lg pt-3 mt-3"
            }`}
          >
            <span>Total</span>
            <span>{formatCurrency(invoice.total)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {invoice.notes && (
        <div
          className={`border-t border-slate-200 ${
            isA5 ? "mt-5 pt-4" : "mt-8 pt-6"
          }`}
        >
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Notes
          </h3>
          <p className="text-slate-600">{invoice.notes}</p>
        </div>
      )}
    </div>
  );
};

export default ClassicTemplate;
