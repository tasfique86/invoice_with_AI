export const DRAFTS_UPDATED_EVENT = "invoice-drafts-updated";

export const getDraftStorageKey = (user) => {
  const identifier = user?._id || user?.id || user?.email || "guest";
  return `invoice_drafts_${identifier}`;
};

const notifyDraftsUpdated = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DRAFTS_UPDATED_EVENT));
  }
};

const readDraftsFromStorage = (user) => {
  try {
    const raw = localStorage.getItem(getDraftStorageKey(user));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((draft) => draft && typeof draft === "object" && draft.id && draft.data)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch (error) {
    console.error("Failed to read invoice drafts from localStorage:", error);
    return [];
  }
};

const writeDraftsToStorage = (user, drafts) => {
  try {
    localStorage.setItem(getDraftStorageKey(user), JSON.stringify(drafts));
    notifyDraftsUpdated();
  } catch (error) {
    console.error("Failed to save invoice drafts to localStorage:", error);
  }
};

export const getDrafts = (user) => {
  return readDraftsFromStorage(user);
};

export const getDraftById = (user, draftId) => {
  if (!draftId) return null;
  const drafts = readDraftsFromStorage(user);
  return drafts.find((draft) => draft.id === draftId) || null;
};

export const hasMeaningfulDraftData = (formData) => {
  if (!formData) return false;

  const billTo = formData.billTo || {};
  const hasBillTo = Boolean(
    billTo.clientName?.trim() ||
      billTo.email?.trim() ||
      billTo.address?.trim() ||
      billTo.phone?.trim(),
  );

  const items = Array.isArray(formData.items) ? formData.items : [];
  const hasItems =
    items.length > 1 ||
    items.some(
      (item) =>
        Boolean(item?.name?.trim()) ||
        Number(item?.unitPrice || 0) > 0 ||
        Number(item?.taxPercent || 0) > 0 ||
        Number(item?.quantity ?? 1) !== 1,
    );

  const hasMeta = Boolean(
    formData.dueDate?.trim() ||
      formData.notes?.trim() ||
      (formData.paymentTerms && formData.paymentTerms !== "None"),
  );

  return hasBillTo || hasItems || hasMeta;
};

export const upsertDraft = (user, draftId, formData) => {
  const drafts = readDraftsFromStorage(user);
  const resolvedId =
    draftId ||
    `draft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const payload = {
    id: resolvedId,
    updatedAt: Date.now(),
    data: {
      invoiceDate:
        formData.invoiceDate || new Date().toISOString().split("T")[0],
      dueDate: formData.dueDate || "",
      billFrom: {
        businessName: formData.billFrom?.businessName || "",
        businessDescription: formData.billFrom?.businessDescription || "",
        email: formData.billFrom?.email || "",
        address: formData.billFrom?.address || "",
        phone: formData.billFrom?.phone || "",
      },
      billTo: {
        clientName: formData.billTo?.clientName || "",
        email: formData.billTo?.email || "",
        address: formData.billTo?.address || "",
        phone: formData.billTo?.phone || "",
      },
      items: Array.isArray(formData.items)
        ? formData.items.map((item) => ({
            name: item?.name || "",
            quantity: item?.quantity ?? 1,
            unitPrice: item?.unitPrice ?? 0,
            taxPercent: item?.taxPercent ?? 0,
          }))
        : [],
      notes: formData.notes || "",
      paymentTerms: formData.paymentTerms || "None",
    },
  };

  const existingIndex = drafts.findIndex((draft) => draft.id === resolvedId);
  const nextDrafts =
    existingIndex !== -1
      ? drafts.map((draft, idx) => (idx === existingIndex ? payload : draft))
      : [payload, ...drafts];

  nextDrafts.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  writeDraftsToStorage(user, nextDrafts);

  return payload;
};

export const deleteDraft = (user, draftId) => {
  if (!draftId) return;
  const drafts = readDraftsFromStorage(user);
  const nextDrafts = drafts.filter((draft) => draft.id !== draftId);
  if (nextDrafts.length !== drafts.length) {
    writeDraftsToStorage(user, nextDrafts);
  }
};

export const calculateDraftSummary = (draftData) => {
  const items = Array.isArray(draftData?.items) ? draftData.items : [];
  let subtotal = 0;
  let taxTotal = 0;

  items.forEach((item) => {
    const qty = Number(item?.quantity) || 0;
    const price = Number(item?.unitPrice) || 0;
    const tax = Number(item?.taxPercent) || 0;
    const itemTotal = qty * price;
    subtotal += itemTotal;
    taxTotal += itemTotal * (tax / 100);
  });

  const namedItems = items
    .map((item) => item?.name?.trim())
    .filter(Boolean);

  return {
    subtotal,
    taxTotal,
    total: subtotal + taxTotal,
    itemCount: namedItems.length || items.length,
    itemPreview: namedItems.join(", "),
  };
};
