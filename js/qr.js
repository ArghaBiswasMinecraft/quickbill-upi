/**
 * QuickBill UPI — Dynamic UPI QR Code Generator (qrcodejs)
 */
window.QuickBill = window.QuickBill || {};

window.QuickBill.QR = (function () {
  let lastUri = '';

  function buildUpiUri({ upiId, bizName, amount, invoiceNumber }) {
    const pa = (upiId || '').trim();
    const pn = (bizName || 'QuickBill Merchant').trim();
    const am = Math.max(0, Number(amount) || 0).toFixed(2);
    const tn = (invoiceNumber || 'Invoice').trim();

    return (
      `upi://pay?pa=${encodeURIComponent(pa)}` +
      `&pn=${encodeURIComponent(pn)}` +
      `&am=${encodeURIComponent(am)}` +
      `&cu=INR` +
      `&tn=${encodeURIComponent(tn)}`
    );
  }

  function renderUpiQr(containerEl, emptyEl, statusPillEl, params) {
    if (!containerEl) return '';

    const pa = (params.upiId || '').trim();
    if (!pa) {
      lastUri = '';
      containerEl.innerHTML = '';
      if (emptyEl) emptyEl.classList.remove('hidden');
      if (statusPillEl) {
        statusPillEl.textContent = 'Enter UPI ID for QR';
        statusPillEl.className =
          'px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 font-mono text-[11px]';
      }
      return '';
    }

    const uri = buildUpiUri(params);
    if (uri === lastUri && containerEl.childElementCount > 0) {
      return uri;
    }

    lastUri = uri;
    containerEl.innerHTML = '';
    if (emptyEl) emptyEl.classList.add('hidden');

    if (typeof window.QRCode !== 'function') {
      if (emptyEl) {
        emptyEl.textContent = 'QR library loading...';
        emptyEl.classList.remove('hidden');
      }
      return uri;
    }

    new window.QRCode(containerEl, {
      text: uri,
      width: 216,
      height: 216,
      colorDark: '#09090b',
      colorLight: '#ffffff',
      correctLevel: window.QRCode.CorrectLevel.M,
    });

    if (statusPillEl) {
      statusPillEl.textContent = 'UPI QR Ready';
      statusPillEl.className =
        'px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono text-[11px]';
    }

    return uri;
  }

  return {
    buildUpiUri,
    renderUpiQr,
  };
})();
