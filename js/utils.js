/**
 * QuickBill UPI — Shared Utilities
 */
window.QuickBill = window.QuickBill || {};

window.QuickBill.Utils = (function () {
  const inrFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  function round2(num) {
    return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
  }

  function formatINR(value) {
    const num = Number(value);
    const safe = Number.isFinite(num) ? num : 0;
    return inrFormatter.format(safe);
  }

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(baseISO, days) {
    const date = baseISO ? new Date(`${baseISO}T00:00:00`) : new Date();
    if (Number.isNaN(date.getTime())) return todayISO();
    date.setDate(date.getDate() + days);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDateDisplay(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(`${isoStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  function incrementInvoiceNumber(current) {
    const raw = (current || 'INV-001').trim();
    const match = raw.match(/^(.*?)(\d+)$/);
    if (!match) {
      return `${raw}-002`;
    }
    const prefix = match[1];
    const numStr = match[2];
    const nextNum = String(parseInt(numStr, 10) + 1).padStart(numStr.length, '0');
    return `${prefix}${nextNum}`;
  }

  function calculateTotals(items, gstRate, discountInput) {
    const safeItems = Array.isArray(items) ? items : [];
    const subtotal = round2(
      safeItems.reduce((sum, item) => {
        const qty = Math.max(0, Number(item.qty) || 0);
        const rate = Math.max(0, Number(item.rate) || 0);
        return sum + qty * rate;
      }, 0)
    );

    const rawDiscount = Math.max(0, Number(discountInput) || 0);
    const discount = round2(Math.min(rawDiscount, subtotal));
    const taxable = round2(Math.max(0, subtotal - discount));
    const safeGstRate = Math.max(0, Number(gstRate) || 0);
    const gstAmount = round2((taxable * safeGstRate) / 100);
    const grandTotal = round2(taxable + gstAmount);

    return {
      subtotal,
      discount,
      taxable,
      gstRate: safeGstRate,
      gstAmount,
      grandTotal,
    };
  }

  function sanitizeFilename(name) {
    const cleaned = (name || 'Invoice')
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, '-');
    return cleaned || 'Invoice';
  }

  function validateLicenseKey(rawKey) {
    const normalized = (rawKey || '').trim().toUpperCase();
    if (!normalized) return { valid: false, normalized };
    if (normalized === 'PRO299') return { valid: true, normalized };
    if (/^QB-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) {
      return { valid: true, normalized };
    }
    return { valid: false, normalized };
  }

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `id_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  return {
    round2,
    formatINR,
    todayISO,
    addDaysISO,
    formatDateDisplay,
    incrementInvoiceNumber,
    calculateTotals,
    sanitizeFilename,
    validateLicenseKey,
    createId,
  };
})();
