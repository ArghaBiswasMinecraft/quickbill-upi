/**
 * QuickBill UPI — LocalStorage Persistence Layer
 * Zero-backend storage for Pro license, business profile, presets, and invoice history.
 */
window.QuickBill = window.QuickBill || {};

window.QuickBill.Storage = (function () {
  const KEYS = {
    PRO: 'quickbill_upi_pro_v1',
    BUSINESS: 'quickbill_upi_business_v1',
    PRESETS: 'quickbill_upi_presets_v1',
    HISTORY: 'quickbill_upi_history_v1',
    LAST_INVOICE_NUM: 'quickbill_upi_last_inv_num_v1',
  };

  function safeRead(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('QuickBill Storage read failed:', key, err);
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('QuickBill Storage write failed:', key, err);
      return false;
    }
  }

  function getProStatus() {
    const data = safeRead(KEYS.PRO, { isPro: false, licenseKey: '' });
    return Boolean(data && data.isPro);
  }

  function setProStatus(licenseKey) {
    return safeWrite(KEYS.PRO, {
      isPro: true,
      licenseKey,
      unlockedAt: new Date().toISOString(),
    });
  }

  function getBusinessProfile() {
    return safeRead(KEYS.BUSINESS, null);
  }

  function saveBusinessProfile(profile) {
    return safeWrite(KEYS.BUSINESS, {
      name: profile.name || '',
      contact: profile.contact || '',
      gstin: profile.gstin || '',
      upiId: profile.upiId || '',
      logoDataUrl: profile.logoDataUrl || '',
      signatureDataUrl: profile.signatureDataUrl || '',
      signatureLabel: profile.signatureLabel || 'Authorized Signatory',
      updatedAt: new Date().toISOString(),
    });
  }

  function getPresets() {
    const list = safeRead(KEYS.PRESETS, []);
    return Array.isArray(list) ? list : [];
  }

  function savePreset(preset) {
    const presets = getPresets();
    const cleanName = (preset.name || '').trim();
    if (!cleanName) return presets;

    const existingIdx = presets.findIndex(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase() && p.upiId.toLowerCase() === (preset.upiId || '').trim().toLowerCase()
    );

    const record = {
      id: existingIdx >= 0 ? presets[existingIdx].id : window.QuickBill.Utils.createId(),
      name: cleanName,
      contact: preset.contact || '',
      gstin: preset.gstin || '',
      upiId: (preset.upiId || '').trim(),
      logoDataUrl: preset.logoDataUrl || '',
      updatedAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      presets[existingIdx] = record;
    } else {
      presets.unshift(record);
    }

    safeWrite(KEYS.PRESETS, presets.slice(0, 20));
    return getPresets();
  }

  function deletePreset(id) {
    const next = getPresets().filter((p) => p.id !== id);
    safeWrite(KEYS.PRESETS, next);
    return next;
  }

  function getHistory() {
    const list = safeRead(KEYS.HISTORY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveToHistory(entry) {
    const history = getHistory();
    const invNum = (entry.invoiceNumber || '').trim();
    const existingIdx = history.findIndex((h) => h.invoiceNumber === invNum && invNum !== '');

    const record = {
      id: existingIdx >= 0 ? history[existingIdx].id : window.QuickBill.Utils.createId(),
      invoiceNumber: invNum || 'INV-001',
      clientName: entry.clientName || 'Walk-in Client',
      invoiceDate: entry.invoiceDate || '',
      dueDate: entry.dueDate || '',
      grandTotal: Number(entry.grandTotal) || 0,
      savedAt: new Date().toISOString(),
      snapshot: entry.snapshot,
    };

    if (existingIdx >= 0) {
      history[existingIdx] = record;
    } else {
      history.unshift(record);
    }

    safeWrite(KEYS.HISTORY, history.slice(0, 50));
    return getHistory();
  }

  function deleteHistoryItem(id) {
    const next = getHistory().filter((h) => h.id !== id);
    safeWrite(KEYS.HISTORY, next);
    return next;
  }

  function clearHistory() {
    safeWrite(KEYS.HISTORY, []);
    return [];
  }

  function getLastInvoiceNumber() {
    return safeRead(KEYS.LAST_INVOICE_NUM, '');
  }

  function setLastInvoiceNumber(num) {
    return safeWrite(KEYS.LAST_INVOICE_NUM, num || '');
  }

  return {
    getProStatus,
    setProStatus,
    getBusinessProfile,
    saveBusinessProfile,
    getPresets,
    savePreset,
    deletePreset,
    getHistory,
    saveToHistory,
    deleteHistoryItem,
    clearHistory,
    getLastInvoiceNumber,
    setLastInvoiceNumber,
  };
})();
