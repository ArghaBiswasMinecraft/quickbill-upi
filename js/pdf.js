/**
 * QuickBill UPI — High-Resolution A4 PDF Export & WhatsApp Share
 */
window.QuickBill = window.QuickBill || {};

window.QuickBill.Export = (function () {
  async function downloadInvoicePdf(sheetEl, invoiceNumber) {
    if (!sheetEl) {
      throw new Error('Invoice sheet element not found.');
    }
    if (typeof window.html2pdf !== 'function') {
      throw new Error('PDF library is still loading. Please try again in a moment.');
    }

    const { sanitizeFilename } = window.QuickBill.Utils;
    const filename = `${sanitizeFilename(invoiceNumber || 'Invoice')}.pdf`;

    const scalerEl = sheetEl.parentElement;
    const prevTransform = sheetEl.style.transform;
    const prevMarginBottom = sheetEl.style.marginBottom;
    const prevScalerHeight = scalerEl ? scalerEl.style.height : '';

    // Temporarily reset responsive preview transform so html2canvas captures crisp unscaled A4
    sheetEl.classList.add('pdf-exporting');
    sheetEl.style.transform = 'none';
    sheetEl.style.marginBottom = '0';
    if (scalerEl) {
      scalerEl.style.height = 'auto';
    }

    // Give browser one frame to settle layout before rasterizing
    await new Promise((resolve) => window.requestAnimationFrame(resolve));

    const options = {
      margin: 0,
      filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        windowWidth: 794,
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    };

    try {
      await window.html2pdf().set(options).from(sheetEl).save();
      return filename;
    } finally {
      sheetEl.classList.remove('pdf-exporting');
      sheetEl.style.transform = prevTransform;
      sheetEl.style.marginBottom = prevMarginBottom;
      if (scalerEl) {
        scalerEl.style.height = prevScalerHeight;
      }
    }
  }

  function buildWhatsAppShareUrl(state, totals) {
    const { formatINR, formatDateDisplay } = window.QuickBill.Utils;
    const clientGreeting = state.client.name ? `Hi ${state.client.name},` : 'Hello,';
    const bizName = state.business.name || 'Us';
    const invNum = state.invoice.number || 'INV-001';
    const totalStr = formatINR(totals.grandTotal);
    const dueStr = state.invoice.dueDate ? formatDateDisplay(state.invoice.dueDate) : 'on receipt';
    const upiLine = state.business.upiId
      ? `\nUPI ID: ${state.business.upiId}\n(You can scan the UPI QR on the attached invoice PDF or pay directly to the UPI ID above.)`
      : '';

    const message =
      `${clientGreeting}\n\n` +
      `Please find your invoice *${invNum}* from *${bizName}*.\n` +
      `Amount Payable: *${totalStr}*\n` +
      `Due Date: ${dueStr}` +
      `${upiLine}\n\n` +
      `Thank you for your business!`;

    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  return {
    downloadInvoicePdf,
    buildWhatsAppShareUrl,
  };
})();
