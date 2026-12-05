/**
 * QuickBill UPI — Main Application Controller
 */
(function () {
  const { Utils, Storage, Cloud, QR, Export, Signature } = window.QuickBill;

  // DOM References
  const el = {
    planBadge: document.getElementById('planBadge'),
    headerProBtn: document.getElementById('headerProBtn'),
    proPromoCard: document.getElementById('proPromoCard'),
    promoUpgradeBtn: document.getElementById('promoUpgradeBtn'),
    autoSaveNotice: document.getElementById('autoSaveNotice'),
    historyCountBadge: document.getElementById('historyCountBadge'),
    openHistoryBtn: document.getElementById('openHistoryBtn'),
    saveHistoryBtn: document.getElementById('saveHistoryBtn'),
    resetInvoiceBtn: document.getElementById('resetInvoiceBtn'),
    whatsappBtn: document.getElementById('whatsappBtn'),
    downloadPdfBtn: document.getElementById('downloadPdfBtn'),
    mobileWhatsappBtn: document.getElementById('mobileWhatsappBtn'),
    mobileDownloadPdfBtn: document.getElementById('mobileDownloadPdfBtn'),

    // Mobile Tabs
    mobileTabEditor: document.getElementById('mobileTabEditor'),
    mobileTabPreview: document.getElementById('mobileTabPreview'),
    editorPanel: document.getElementById('editorPanel'),
    previewPanel: document.getElementById('previewPanel'),

    // Business Inputs
    presetSelect: document.getElementById('presetSelect'),
    savePresetBtn: document.getElementById('savePresetBtn'),
    bizName: document.getElementById('bizName'),
    bizUpi: document.getElementById('bizUpi'),
    bizContact: document.getElementById('bizContact'),
    bizGstin: document.getElementById('bizGstin'),
    logoProTag: document.getElementById('logoProTag'),
    logoUploadTrigger: document.getElementById('logoUploadTrigger'),
    logoUploadLabel: document.getElementById('logoUploadLabel'),
    logoFileInput: document.getElementById('logoFileInput'),
    removeLogoBtn: document.getElementById('removeLogoBtn'),

    // Client & Invoice Inputs
    autoIncrementToggle: document.getElementById('autoIncrementToggle'),
    clientName: document.getElementById('clientName'),
    clientContact: document.getElementById('clientContact'),
    invoiceNumber: document.getElementById('invoiceNumber'),
    bumpInvoiceNumBtn: document.getElementById('bumpInvoiceNumBtn'),
    invoiceDate: document.getElementById('invoiceDate'),
    dueDate: document.getElementById('dueDate'),

    // Line Items & Tax
    addItemBtn: document.getElementById('addItemBtn'),
    lineItemsContainer: document.getElementById('lineItemsContainer'),
    gstRate: document.getElementById('gstRate'),
    discountAmount: document.getElementById('discountAmount'),
    invoiceNotes: document.getElementById('invoiceNotes'),
    editorSubtotal: document.getElementById('editorSubtotal'),
    editorDiscount: document.getElementById('editorDiscount'),
    editorGstLabel: document.getElementById('editorGstLabel'),
    editorGstAmount: document.getElementById('editorGstAmount'),
    editorGrandTotal: document.getElementById('editorGrandTotal'),

    // Signature Controls
    sigModeDrawBtn: document.getElementById('sigModeDrawBtn'),
    sigModeUploadBtn: document.getElementById('sigModeUploadBtn'),
    sigDrawPanel: document.getElementById('sigDrawPanel'),
    sigUploadPanel: document.getElementById('sigUploadPanel'),
    signaturePad: document.getElementById('signaturePad'),
    signaturePadPlaceholder: document.getElementById('signaturePadPlaceholder'),
    clearSignaturePadBtn: document.getElementById('clearSignaturePadBtn'),
    sigUploadTrigger: document.getElementById('sigUploadTrigger'),
    sigUploadLabel: document.getElementById('sigUploadLabel'),
    sigFileInput: document.getElementById('sigFileInput'),
    removeSigUploadBtn: document.getElementById('removeSigUploadBtn'),
    sigUploadPreviewBox: document.getElementById('sigUploadPreviewBox'),
    sigUploadPreviewImg: document.getElementById('sigUploadPreviewImg'),
    signatureLabelInput: document.getElementById('signatureLabelInput'),

    // Live Preview Elements
    a4PreviewScaler: document.getElementById('a4PreviewScaler'),
    invoiceSheet: document.getElementById('invoiceSheet'),
    previewLogoWrap: document.getElementById('previewLogoWrap'),
    previewLogoImg: document.getElementById('previewLogoImg'),
    previewBizName: document.getElementById('previewBizName'),
    previewBizContact: document.getElementById('previewBizContact'),
    previewBizGstinWrap: document.getElementById('previewBizGstinWrap'),
    previewBizGstin: document.getElementById('previewBizGstin'),
    previewInvoiceNumber: document.getElementById('previewInvoiceNumber'),
    previewClientName: document.getElementById('previewClientName'),
    previewClientContact: document.getElementById('previewClientContact'),
    previewInvoiceDate: document.getElementById('previewInvoiceDate'),
    previewDueDate: document.getElementById('previewDueDate'),
    previewItemsBody: document.getElementById('previewItemsBody'),
    upiQrContainer: document.getElementById('upiQrContainer'),
    upiQrEmpty: document.getElementById('upiQrEmpty'),
    qrStatusPill: document.getElementById('qrStatusPill'),
    previewUpiId: document.getElementById('previewUpiId'),
    previewQrAmount: document.getElementById('previewQrAmount'),
    previewNotesWrap: document.getElementById('previewNotesWrap'),
    previewNotes: document.getElementById('previewNotes'),
    previewSubtotal: document.getElementById('previewSubtotal'),
    previewDiscountRow: document.getElementById('previewDiscountRow'),
    previewDiscount: document.getElementById('previewDiscount'),
    previewTaxableRow: document.getElementById('previewTaxableRow'),
    previewTaxable: document.getElementById('previewTaxable'),
    previewGstRow: document.getElementById('previewGstRow'),
    previewGstLabel: document.getElementById('previewGstLabel'),
    previewGstAmount: document.getElementById('previewGstAmount'),
    previewGrandTotal: document.getElementById('previewGrandTotal'),
    previewWatermark: document.getElementById('previewWatermark'),
    previewProFooter: document.getElementById('previewProFooter'),
    previewSignatureImg: document.getElementById('previewSignatureImg'),
    previewSignatureLabel: document.getElementById('previewSignatureLabel'),
    previewSignatureBiz: document.getElementById('previewSignatureBiz'),

    // Pro Modal
    proModal: document.getElementById('proModal'),
    closeProModalBtn: document.getElementById('closeProModalBtn'),
    licenseForm: document.getElementById('licenseForm'),
    licenseKeyInput: document.getElementById('licenseKeyInput'),
    unlockSubmitBtn: document.getElementById('unlockSubmitBtn'),
    licenseErrorMsg: document.getElementById('licenseErrorMsg'),

    // History Modal
    historyModal: document.getElementById('historyModal'),
    closeHistoryModalBtn: document.getElementById('closeHistoryModalBtn'),
    presetsListContainer: document.getElementById('presetsListContainer'),
    historyListContainer: document.getElementById('historyListContainer'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),

    // Cloud Sync Modal
    cloudSyncBtn: document.getElementById('cloudSyncBtn'),
    cloudSyncDot: document.getElementById('cloudSyncDot'),
    cloudSyncLabel: document.getElementById('cloudSyncLabel'),
    cloudModal: document.getElementById('cloudModal'),
    closeCloudModalBtn: document.getElementById('closeCloudModalBtn'),
    cloudSignedInView: document.getElementById('cloudSignedInView'),
    cloudSignedOutView: document.getElementById('cloudSignedOutView'),
    cloudPlanStatus: document.getElementById('cloudPlanStatus'),
    cloudUserEmail: document.getElementById('cloudUserEmail'),
    cloudLastSyncText: document.getElementById('cloudLastSyncText'),
    cloudSyncNowBtn: document.getElementById('cloudSyncNowBtn'),
    cloudSignOutBtn: document.getElementById('cloudSignOutBtn'),
    googleSignInBtn: document.getElementById('googleSignInBtn'),
    magicLinkForm: document.getElementById('magicLinkForm'),
    magicLinkEmail: document.getElementById('magicLinkEmail'),
    magicLinkSubmitBtn: document.getElementById('magicLinkSubmitBtn'),
    magicLinkStatus: document.getElementById('magicLinkStatus'),
    cloudConfigPanel: document.getElementById('cloudConfigPanel'),
    cloudConfigSourceBadge: document.getElementById('cloudConfigSourceBadge'),
    cloudConfigForm: document.getElementById('cloudConfigForm'),
    supabaseUrlInput: document.getElementById('supabaseUrlInput'),
    supabaseKeyInput: document.getElementById('supabaseKeyInput'),
    clearCloudConfigBtn: document.getElementById('clearCloudConfigBtn'),

    toastContainer: document.getElementById('toastContainer'),
  };

  function createDefaultItems() {
    return [
      {
        id: Utils.createId(),
        description: 'UI/UX Design & Landing Page Consultation',
        qty: 1,
        rate: 4500,
      },
    ];
  }

  function createInitialState() {
    const today = Utils.todayISO();
    const due = Utils.addDaysISO(today, 7);
    const isPro = Storage.getProStatus();
    const savedBiz = isPro ? Storage.getBusinessProfile() : null;
    const lastInv = Storage.getLastInvoiceNumber();
    const startingInv = lastInv ? Utils.incrementInvoiceNumber(lastInv) : 'INV-001';

    return {
      isPro,
      business: {
        name: savedBiz?.name || 'Aarav Design Studio',
        upiId: savedBiz?.upiId || 'aarav@okicici',
        contact: savedBiz?.contact || '+91 98765 43210 • hello@aaravstudio.in',
        gstin: savedBiz?.gstin || '',
        logoDataUrl: isPro ? savedBiz?.logoDataUrl || '' : '',
      },
      client: {
        name: 'Rohan Mehta',
        contact: 'rohan@acmelabs.in • +91 98200 11223',
      },
      invoice: {
        number: startingInv,
        date: today,
        dueDate: due,
        gstRate: 18,
        discount: 0,
        notes: 'Thank you for your business! Please complete payment via UPI before the due date.',
      },
      signature: {
        mode: 'draw',
        drawDataUrl: '',
        uploadDataUrl: isPro ? savedBiz?.signatureDataUrl || '' : '',
        label: (isPro && savedBiz?.signatureLabel) || 'Authorized Signatory',
      },
      items: createDefaultItems(),
    };
  }

  let state = createInitialState();
  let signaturePadApi = null;

  function getActiveSignatureDataUrl() {
    return state.signature.mode === 'upload'
      ? state.signature.uploadDataUrl
      : state.signature.drawDataUrl;
  }

  function showToast(message, type = 'info') {
    const colors = {
      success: 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200',
      error: 'bg-rose-950/95 border-rose-500/40 text-rose-200',
      info: 'bg-zinc-900/95 border-zinc-700 text-zinc-100',
    };
    const toast = document.createElement('div');
    toast.className = `pointer-events-auto px-4 py-2.5 rounded-xl border shadow-xl text-xs font-medium backdrop-blur-md transition-all duration-200 ${colors[type] || colors.info}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-1');
      window.setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  let profileSyncTimer = 0;
  let lastCloudSyncAt = '';
  let cloudSyncInFlight = false;

  function buildCloudProfilePayload() {
    const proRecord = Storage.getProRecord();
    return {
      isPro: state.isPro || proRecord.isPro,
      licenseKey: proRecord.licenseKey || '',
      unlockedAt: proRecord.unlockedAt || null,
      businessName: state.business.name,
      upiId: state.business.upiId,
      contact: state.business.contact,
      gstin: state.business.gstin,
      logoDataUrl: state.isPro ? state.business.logoDataUrl : '',
      signatureDataUrl: getActiveSignatureDataUrl(),
      signatureLabel: state.signature.label,
    };
  }

  function scheduleCloudProfilePush() {
    if (!Cloud || !Cloud.getUser()) return;
    if (profileSyncTimer) window.clearTimeout(profileSyncTimer);
    profileSyncTimer = window.setTimeout(async () => {
      try {
        await Cloud.pushProfile(buildCloudProfilePayload());
        lastCloudSyncAt = new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        });
        updateCloudUI();
      } catch (err) {
        console.warn('Cloud profile sync failed:', err);
      }
    }, 800);
  }

  function persistBusinessIfPro() {
    if (state.isPro) {
      Storage.saveBusinessProfile({
        ...state.business,
        signatureDataUrl: getActiveSignatureDataUrl(),
        signatureLabel: state.signature.label,
      });
      scheduleCloudProfilePush();
    }
  }

  function syncInputsFromState() {
    el.bizName.value = state.business.name;
    el.bizUpi.value = state.business.upiId;
    el.bizContact.value = state.business.contact;
    el.bizGstin.value = state.business.gstin;

    el.clientName.value = state.client.name;
    el.clientContact.value = state.client.contact;

    el.invoiceNumber.value = state.invoice.number;
    el.invoiceDate.value = state.invoice.date;
    el.dueDate.value = state.invoice.dueDate;
    el.gstRate.value = String(state.invoice.gstRate);
    el.discountAmount.value = state.invoice.discount > 0 ? String(state.invoice.discount) : '';
    el.invoiceNotes.value = state.invoice.notes;
    el.signatureLabelInput.value = state.signature.label || 'Authorized Signatory';
    updateSignatureUI();
  }

  function updateSignatureUI() {
    const isUpload = state.signature.mode === 'upload';
    el.sigDrawPanel.classList.toggle('hidden', isUpload);
    el.sigUploadPanel.classList.toggle('hidden', !isUpload);

    el.sigModeDrawBtn.className = isUpload
      ? 'px-2.5 py-1 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors'
      : 'px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 text-white transition-colors';
    el.sigModeUploadBtn.className = isUpload
      ? 'px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 text-white transition-colors'
      : 'px-2.5 py-1 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors';

    const hasUpload = Boolean(state.signature.uploadDataUrl);
    el.sigUploadLabel.textContent = hasUpload ? 'Change Signature Image' : 'Upload Signature Image (PNG/JPG)';
    el.removeSigUploadBtn.classList.toggle('hidden', !hasUpload);
    el.sigUploadPreviewBox.classList.toggle('hidden', !hasUpload);
    if (hasUpload) {
      el.sigUploadPreviewImg.src = state.signature.uploadDataUrl;
    } else {
      el.sigUploadPreviewImg.removeAttribute('src');
    }

    if (!isUpload && signaturePadApi) {
      window.requestAnimationFrame(() => signaturePadApi.resize());
    }
  }

  function updateProUI() {
    if (state.isPro) {
      el.planBadge.textContent = 'PRO';
      el.planBadge.className =
        'hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0';
      el.headerProBtn.classList.add('hidden');
      el.proPromoCard.classList.add('hidden');
      el.autoSaveNotice.classList.remove('hidden');

      el.logoProTag.textContent = 'UNLOCKED';
      el.logoProTag.className =
        'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
      el.logoUploadLabel.textContent = state.business.logoDataUrl ? 'Change Logo' : 'Upload Logo (PNG/JPG)';
      el.removeLogoBtn.classList.toggle('hidden', !state.business.logoDataUrl);

      el.previewWatermark.classList.add('hidden');
      el.previewProFooter.classList.remove('hidden');
    } else {
      el.planBadge.textContent = 'Free';
      el.planBadge.className =
        'hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700 shrink-0';
      el.headerProBtn.classList.remove('hidden');
      el.proPromoCard.classList.remove('hidden');
      el.autoSaveNotice.classList.add('hidden');

      el.logoProTag.textContent = 'PRO';
      el.logoProTag.className =
        'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30';
      el.logoUploadLabel.textContent = 'Unlock Logo Upload';
      el.removeLogoBtn.classList.add('hidden');

      el.previewWatermark.classList.remove('hidden');
      el.previewProFooter.classList.add('hidden');
    }
  }

  function renderLineItemRows() {
    el.lineItemsContainer.innerHTML = '';

    state.items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'grid grid-cols-12 gap-2 items-end sm:items-center rounded-xl bg-zinc-950/70 sm:bg-transparent p-3 sm:p-0 border border-zinc-800/80 sm:border-0';
      row.dataset.index = String(index);

      const descWrap = document.createElement('div');
      descWrap.className = 'col-span-12 sm:col-span-6';
      const descLabel = document.createElement('label');
      descLabel.className = 'sm:hidden block text-[11px] font-medium text-zinc-400 mb-1';
      descLabel.textContent = 'Description';
      const descInput = document.createElement('input');
      descInput.type = 'text';
      descInput.value = item.description;
      descInput.placeholder = 'Service or item description';
      descInput.className =
        'w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors';
      descInput.addEventListener('input', (e) => {
        state.items[index].description = e.target.value;
        updatePreviewAndTotals();
      });
      descWrap.append(descLabel, descInput);

      const qtyWrap = document.createElement('div');
      qtyWrap.className = 'col-span-4 sm:col-span-2';
      const qtyLabel = document.createElement('label');
      qtyLabel.className = 'sm:hidden block text-[11px] font-medium text-zinc-400 mb-1';
      qtyLabel.textContent = 'Qty';
      const qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '0';
      qtyInput.step = 'any';
      qtyInput.value = String(item.qty);
      qtyInput.placeholder = 'Qty';
      qtyInput.className =
        'w-full rounded-xl bg-zinc-950 border border-zinc-800 px-2.5 py-2 text-sm font-mono text-right text-white focus:outline-none focus:border-emerald-500 transition-colors';
      qtyInput.addEventListener('input', (e) => {
        state.items[index].qty = Math.max(0, Number(e.target.value) || 0);
        updatePreviewAndTotals();
      });
      qtyWrap.append(qtyLabel, qtyInput);

      const rateWrap = document.createElement('div');
      rateWrap.className = 'col-span-6 sm:col-span-3';
      const rateLabel = document.createElement('label');
      rateLabel.className = 'sm:hidden block text-[11px] font-medium text-zinc-400 mb-1';
      rateLabel.textContent = 'Rate (₹)';
      const rateInput = document.createElement('input');
      rateInput.type = 'number';
      rateInput.min = '0';
      rateInput.step = 'any';
      rateInput.value = String(item.rate);
      rateInput.placeholder = 'Rate ₹';
      rateInput.className =
        'w-full rounded-xl bg-zinc-950 border border-zinc-800 px-2.5 py-2 text-sm font-mono text-right text-white focus:outline-none focus:border-emerald-500 transition-colors';
      rateInput.addEventListener('input', (e) => {
        state.items[index].rate = Math.max(0, Number(e.target.value) || 0);
        updatePreviewAndTotals();
      });
      rateWrap.append(rateLabel, rateInput);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'Delete item';
      delBtn.className =
        'col-span-2 sm:col-span-1 h-[38px] rounded-xl flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 border border-zinc-800 sm:border-transparent hover:border-rose-500/30 transition-colors';
      delBtn.innerHTML = `
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      `;
      delBtn.addEventListener('click', () => {
        if (state.items.length === 1) {
          state.items[0] = { id: Utils.createId(), description: '', qty: 1, rate: 0 };
        } else {
          state.items.splice(index, 1);
        }
        renderLineItemRows();
        updatePreviewAndTotals();
      });

      row.append(descWrap, qtyWrap, rateWrap, delBtn);
      el.lineItemsContainer.appendChild(row);
    });
  }

  function renderPreviewItems() {
    el.previewItemsBody.innerHTML = '';

    state.items.forEach((item, index) => {
      const qty = Math.max(0, Number(item.qty) || 0);
      const rate = Math.max(0, Number(item.rate) || 0);
      const lineAmount = Utils.round2(qty * rate);

      const tr = document.createElement('tr');

      const tdIndex = document.createElement('td');
      tdIndex.className = 'py-3 pr-3 font-mono text-zinc-400 align-top';
      tdIndex.textContent = String(index + 1);

      const tdDesc = document.createElement('td');
      tdDesc.className = 'py-3 pr-3 font-medium text-zinc-900 align-top break-words';
      tdDesc.textContent = item.description.trim() || 'Untitled item';

      const tdQty = document.createElement('td');
      tdQty.className = 'py-3 px-3 text-right font-mono text-zinc-700 align-top';
      tdQty.textContent = String(qty);

      const tdRate = document.createElement('td');
      tdRate.className = 'py-3 px-3 text-right font-mono text-zinc-700 align-top';
      tdRate.textContent = Utils.formatINR(rate);

      const tdAmt = document.createElement('td');
      tdAmt.className = 'py-3 pl-3 text-right font-mono font-semibold text-zinc-950 align-top';
      tdAmt.textContent = Utils.formatINR(lineAmount);

      tr.append(tdIndex, tdDesc, tdQty, tdRate, tdAmt);
      el.previewItemsBody.appendChild(tr);
    });
  }

  function updatePreviewAndTotals() {
    const totals = Utils.calculateTotals(state.items, state.invoice.gstRate, state.invoice.discount);

    // Editor summary
    el.editorSubtotal.textContent = Utils.formatINR(totals.subtotal);
    el.editorDiscount.textContent = `-${Utils.formatINR(totals.discount)}`;
    el.editorGstLabel.textContent = `GST (${totals.gstRate}%)`;
    el.editorGstAmount.textContent = Utils.formatINR(totals.gstAmount);
    el.editorGrandTotal.textContent = Utils.formatINR(totals.grandTotal);

    // Preview header & logo
    const hasLogo = state.isPro && Boolean(state.business.logoDataUrl);
    el.previewLogoWrap.classList.toggle('hidden', !hasLogo);
    if (hasLogo) {
      el.previewLogoImg.src = state.business.logoDataUrl;
    } else {
      el.previewLogoImg.removeAttribute('src');
    }

    el.previewBizName.textContent = state.business.name.trim() || 'Your Business Name';
    el.previewBizContact.textContent = state.business.contact.trim();

    const cleanGstin = state.business.gstin.trim().toUpperCase();
    el.previewBizGstinWrap.classList.toggle('hidden', !cleanGstin);
    el.previewBizGstin.textContent = cleanGstin;

    // Preview invoice metadata & client
    el.previewInvoiceNumber.textContent = state.invoice.number.trim() || 'INV-001';
    el.previewClientName.textContent = state.client.name.trim() || 'Client Name';
    el.previewClientContact.textContent = state.client.contact.trim();
    el.previewInvoiceDate.textContent = Utils.formatDateDisplay(state.invoice.date);
    el.previewDueDate.textContent = Utils.formatDateDisplay(state.invoice.dueDate);

    // Preview items
    renderPreviewItems();

    // Preview totals
    el.previewSubtotal.textContent = Utils.formatINR(totals.subtotal);
    el.previewDiscountRow.classList.toggle('hidden', totals.discount <= 0);
    el.previewDiscount.textContent = `-${Utils.formatINR(totals.discount)}`;

    const showTaxable = totals.discount > 0 && totals.gstRate > 0;
    el.previewTaxableRow.classList.toggle('hidden', !showTaxable);
    el.previewTaxable.textContent = Utils.formatINR(totals.taxable);

    el.previewGstLabel.textContent = `GST (${totals.gstRate}%)`;
    el.previewGstAmount.textContent = Utils.formatINR(totals.gstAmount);
    el.previewGrandTotal.textContent = Utils.formatINR(totals.grandTotal);

    // Preview notes
    const cleanNotes = state.invoice.notes.trim();
    el.previewNotesWrap.classList.toggle('hidden', !cleanNotes);
    el.previewNotes.textContent = cleanNotes;

    // Preview UPI metadata & QR
    el.previewUpiId.textContent = state.business.upiId.trim() || '—';
    el.previewQrAmount.textContent = Utils.formatINR(totals.grandTotal);

    QR.renderUpiQr(el.upiQrContainer, el.upiQrEmpty, el.qrStatusPill, {
      upiId: state.business.upiId,
      bizName: state.business.name,
      amount: totals.grandTotal,
      invoiceNumber: state.invoice.number,
    });

    // Preview signature
    const sigUrl = getActiveSignatureDataUrl();
    el.previewSignatureImg.classList.toggle('hidden', !sigUrl);
    if (sigUrl) {
      el.previewSignatureImg.src = sigUrl;
    } else {
      el.previewSignatureImg.removeAttribute('src');
    }
    el.previewSignatureLabel.textContent = (state.signature.label || '').trim() || 'Authorized Signatory';
    el.previewSignatureBiz.textContent = `For ${state.business.name.trim() || 'Your Business Name'}`;

    scalePreviewSheet();
    return totals;
  }

  function scalePreviewSheet() {
    if (!el.a4PreviewScaler || !el.invoiceSheet) return;
    if (window.getComputedStyle(el.previewPanel).display === 'none') return;

    const availableWidth = el.a4PreviewScaler.clientWidth;
    if (!availableWidth) return;

    const sheetWidth = 794;
    const scale = Math.min(1, availableWidth / sheetWidth);
    el.invoiceSheet.style.transform = scale < 1 ? `scale(${scale})` : 'none';

    const sheetHeight = el.invoiceSheet.offsetHeight || 1123;
    el.a4PreviewScaler.style.height = `${Math.ceil(sheetHeight * scale)}px`;
  }

  function refreshPresetsDropdown() {
    const presets = Storage.getPresets();
    el.presetSelect.innerHTML = '<option value="">Presets...</option>';
    presets.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.upiId ? `${p.name} (${p.upiId})` : p.name;
      el.presetSelect.appendChild(opt);
    });
  }

  function refreshHistoryBadge() {
    const history = Storage.getHistory();
    el.historyCountBadge.textContent = String(history.length);
  }

  function renderHistoryAndPresetsModal() {
    const presets = Storage.getPresets();
    const history = Storage.getHistory();

    // Render Presets
    el.presetsListContainer.innerHTML = '';
    if (presets.length === 0) {
      el.presetsListContainer.innerHTML =
        '<p class="text-xs text-zinc-500 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">No saved presets yet. Fill your Business &amp; UPI details and click "Save" to create a preset.</p>';
    } else {
      presets.forEach((preset) => {
        const card = document.createElement('div');
        card.className = 'flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3';

        const info = document.createElement('div');
        info.className = 'min-w-0';
        const title = document.createElement('div');
        title.className = 'text-xs font-semibold text-white truncate';
        title.textContent = preset.name;
        const meta = document.createElement('div');
        meta.className = 'text-[11px] font-mono text-zinc-400 truncate mt-0.5';
        meta.textContent = [preset.upiId, preset.gstin].filter(Boolean).join(' • ') || 'No UPI ID';
        info.append(title, meta);

        const actions = document.createElement('div');
        actions.className = 'flex items-center gap-2 shrink-0';

        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-colors';
        applyBtn.textContent = 'Apply';
        applyBtn.addEventListener('click', () => {
          applyPreset(preset);
          closeHistoryModal();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-rose-500/15 text-zinc-400 hover:text-rose-300 border border-zinc-800 transition-colors';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          Storage.deletePreset(preset.id);
          refreshPresetsDropdown();
          renderHistoryAndPresetsModal();
          showToast('Preset deleted.', 'info');
          if (Cloud && Cloud.getUser()) {
            Cloud.deletePreset(preset.id).catch((err) =>
              console.warn('Cloud preset delete failed:', err)
            );
          }
        });

        actions.append(applyBtn, delBtn);
        card.append(info, actions);
        el.presetsListContainer.appendChild(card);
      });
    }

    // Render Invoice History
    el.historyListContainer.innerHTML = '';
    if (history.length === 0) {
      el.historyListContainer.innerHTML =
        '<p class="text-xs text-zinc-500 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">No saved invoices yet. Invoices are automatically saved when you download a PDF, share via WhatsApp, or click "Save to History".</p>';
    } else {
      history.forEach((entry) => {
        const card = document.createElement('div');
        card.className = 'flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3';

        const info = document.createElement('div');
        info.className = 'min-w-0';
        const top = document.createElement('div');
        top.className = 'flex items-center gap-2';
        const invBadge = document.createElement('span');
        invBadge.className = 'text-xs font-mono font-bold text-emerald-400';
        invBadge.textContent = entry.invoiceNumber;
        const clientSpan = document.createElement('span');
        clientSpan.className = 'text-xs font-medium text-white truncate';
        clientSpan.textContent = entry.clientName || 'Walk-in Client';
        top.append(invBadge, clientSpan);

        const bottom = document.createElement('div');
        bottom.className = 'text-[11px] text-zinc-400 mt-0.5 flex items-center gap-2 font-mono';
        bottom.textContent = `${Utils.formatDateDisplay(entry.invoiceDate)} • ${Utils.formatINR(entry.grandTotal)}`;

        info.append(top, bottom);

        const actions = document.createElement('div');
        actions.className = 'flex items-center gap-2 shrink-0';

        const loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.className = 'px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors';
        loadBtn.textContent = 'Load';
        loadBtn.addEventListener('click', () => {
          if (entry.snapshot) {
            const loaded = JSON.parse(JSON.stringify(entry.snapshot));
            state = {
              ...loaded,
              isPro: state.isPro,
              signature: loaded.signature || {
                mode: 'draw',
                drawDataUrl: '',
                uploadDataUrl: '',
                label: 'Authorized Signatory',
              },
            };
            if (!state.isPro) {
              state.business.logoDataUrl = '';
            }
            if (signaturePadApi) {
              signaturePadApi.loadDataUrl(state.signature.drawDataUrl);
            }
            syncInputsFromState();
            renderLineItemRows();
            updateProUI();
            updatePreviewAndTotals();
            closeHistoryModal();
            showToast(`Loaded ${entry.invoiceNumber}`, 'success');
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-rose-500/15 text-zinc-400 hover:text-rose-300 border border-zinc-800 transition-colors';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          Storage.deleteHistoryItem(entry.id);
          refreshHistoryBadge();
          renderHistoryAndPresetsModal();
          if (Cloud && Cloud.getUser()) {
            Cloud.deleteInvoice(entry.invoiceNumber).catch((err) =>
              console.warn('Cloud invoice delete failed:', err)
            );
          }
        });

        actions.append(loadBtn, delBtn);
        card.append(info, actions);
        el.historyListContainer.appendChild(card);
      });
    }
  }

  function applyPreset(preset) {
    state.business.name = preset.name || '';
    state.business.contact = preset.contact || '';
    state.business.gstin = preset.gstin || '';
    state.business.upiId = preset.upiId || '';
    if (state.isPro && preset.logoDataUrl) {
      state.business.logoDataUrl = preset.logoDataUrl;
    }
    syncInputsFromState();
    persistBusinessIfPro();
    updateProUI();
    updatePreviewAndTotals();
    showToast(`Applied preset "${preset.name}"`, 'success');
  }

  function saveCurrentInvoiceToHistory(silent = false) {
    const totals = Utils.calculateTotals(state.items, state.invoice.gstRate, state.invoice.discount);
    Storage.setLastInvoiceNumber(state.invoice.number);
    const updatedList = Storage.saveToHistory({
      invoiceNumber: state.invoice.number,
      clientName: state.client.name,
      invoiceDate: state.invoice.date,
      dueDate: state.invoice.dueDate,
      grandTotal: totals.grandTotal,
      snapshot: JSON.parse(JSON.stringify(state)),
    });
    refreshHistoryBadge();
    if (Cloud && Cloud.getUser()) {
      const savedEntry = updatedList.find(
        (item) => item.invoiceNumber === (state.invoice.number || 'INV-001').trim()
      );
      if (savedEntry) {
        Cloud.upsertInvoice(savedEntry).catch((err) =>
          console.warn('Cloud invoice sync failed:', err)
        );
      }
    }
    if (!silent) {
      showToast(`Saved ${state.invoice.number || 'invoice'} to history.`, 'success');
    }
  }

  // Modal Controls
  function openProModal() {
    el.licenseErrorMsg.classList.add('hidden');
    el.licenseKeyInput.value = '';
    el.proModal.classList.remove('hidden');
    window.setTimeout(() => el.licenseKeyInput.focus(), 50);
  }

  function closeProModal() {
    el.proModal.classList.add('hidden');
  }

  function openHistoryModal() {
    renderHistoryAndPresetsModal();
    el.historyModal.classList.remove('hidden');
  }

  function closeHistoryModal() {
    el.historyModal.classList.add('hidden');
  }

  function updateCloudUI() {
    if (!Cloud) return;
    const cfg = Cloud.getConfig();
    const user = Cloud.getUser();

    if (el.cloudConfigSourceBadge) {
      if (cfg.source === 'file') {
        el.cloudConfigSourceBadge.textContent = 'Configured in js/supabase-config.js';
        el.cloudConfigSourceBadge.className = 'text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300';
      } else if (cfg.source === 'local') {
        el.cloudConfigSourceBadge.textContent = 'Connected locally';
        el.cloudConfigSourceBadge.className = 'text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300';
      } else {
        el.cloudConfigSourceBadge.textContent = 'Not connected';
        el.cloudConfigSourceBadge.className = 'text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400';
      }
    }

    if (el.clearCloudConfigBtn) {
      el.clearCloudConfigBtn.classList.toggle('hidden', cfg.source !== 'local');
    }
    if (el.cloudConfigPanel) {
      el.cloudConfigPanel.classList.toggle('hidden', cfg.source === 'file');
    }
    if (cfg.source === 'local') {
      el.supabaseUrlInput.value = cfg.url;
      el.supabaseKeyInput.value = cfg.key;
    }

    if (user) {
      el.cloudSyncDot.className = cloudSyncInFlight
        ? 'w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0'
        : 'w-2 h-2 rounded-full bg-emerald-400 shrink-0';
      el.cloudSyncLabel.textContent = cloudSyncInFlight ? 'Syncing...' : 'Synced';
      el.cloudSignedInView.classList.remove('hidden');
      el.cloudSignedOutView.classList.add('hidden');
      el.cloudUserEmail.textContent = user.email || user.id;
      el.cloudPlanStatus.textContent = state.isPro ? 'PRO Synced' : 'Free';
      el.cloudPlanStatus.className = state.isPro
        ? 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
        : 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300';
      el.cloudLastSyncText.textContent = lastCloudSyncAt
        ? `Last synced at ${lastCloudSyncAt}`
        : 'Connected to Supabase';
    } else {
      el.cloudSyncDot.className = cfg.url && cfg.key
        ? 'w-2 h-2 rounded-full bg-amber-400 shrink-0'
        : 'w-2 h-2 rounded-full bg-zinc-500 shrink-0';
      el.cloudSyncLabel.textContent = 'Sync';
      el.cloudSignedInView.classList.add('hidden');
      el.cloudSignedOutView.classList.toggle('hidden', !(cfg.url && cfg.key));
    }
  }

  function openCloudModal() {
    el.magicLinkStatus.classList.add('hidden');
    updateCloudUI();
    el.cloudModal.classList.remove('hidden');
  }

  function closeCloudModal() {
    el.cloudModal.classList.add('hidden');
  }

  async function performFullCloudSync(showNotice = false) {
    if (!Cloud || !Cloud.getUser() || cloudSyncInFlight) return;
    cloudSyncInFlight = true;
    updateCloudUI();

    try {
      const [cloudProfile, cloudPresets, cloudInvoices] = await Promise.all([
        Cloud.pullProfile(),
        Cloud.pullPresets(),
        Cloud.pullInvoices(),
      ]);

      // 1. Merge Pro status & Business profile
      const localPro = Storage.getProRecord();
      const cloudIsPro = Boolean(cloudProfile && cloudProfile.is_pro);
      const mergedIsPro = localPro.isPro || cloudIsPro;

      if (mergedIsPro && !localPro.isPro) {
        Storage.setProStatus(
          (cloudProfile && cloudProfile.pro_license_key) || 'CLOUD-PRO',
          cloudProfile && cloudProfile.pro_unlocked_at
        );
      }
      state.isPro = mergedIsPro;

      if (cloudProfile) {
        const localSavedBiz = Storage.getBusinessProfile();
        const shouldHydrateFromCloud =
          !localSavedBiz ||
          (!localSavedBiz.upiId && cloudProfile.upi_id) ||
          (cloudProfile.updated_at &&
            (!localSavedBiz.updatedAt ||
              new Date(cloudProfile.updated_at) > new Date(localSavedBiz.updatedAt)));

        if (shouldHydrateFromCloud) {
          if (cloudProfile.business_name) state.business.name = cloudProfile.business_name;
          if (cloudProfile.upi_id) state.business.upiId = cloudProfile.upi_id;
          if (cloudProfile.contact) state.business.contact = cloudProfile.contact;
          if (cloudProfile.gstin) state.business.gstin = cloudProfile.gstin;
          if (mergedIsPro && cloudProfile.logo_data_url) {
            state.business.logoDataUrl = cloudProfile.logo_data_url;
          }
          if (cloudProfile.signature_label) {
            state.signature.label = cloudProfile.signature_label;
          }
          if (cloudProfile.signature_data_url) {
            state.signature.mode = 'upload';
            state.signature.uploadDataUrl = cloudProfile.signature_data_url;
          }
          if (mergedIsPro) {
            Storage.saveBusinessProfile({
              ...state.business,
              signatureDataUrl: getActiveSignatureDataUrl(),
              signatureLabel: state.signature.label,
            });
          }
        }
      }

      await Cloud.pushProfile(buildCloudProfilePayload());

      // 2. Merge Presets (by name + upiId)
      const localPresets = Storage.getPresets();
      const presetMap = new Map();
      [...cloudPresets, ...localPresets].forEach((p) => {
        const key = `${(p.name || '').trim().toLowerCase()}|${(p.upiId || '').trim().toLowerCase()}`;
        const existing = presetMap.get(key);
        if (!existing || new Date(p.updatedAt || 0) > new Date(existing.updatedAt || 0)) {
          presetMap.set(key, p);
        }
      });
      const mergedPresets = Array.from(presetMap.values()).slice(0, 20);
      Storage.replacePresets(mergedPresets);
      await Promise.all(
        mergedPresets
          .filter((lp) => !cloudPresets.some((cp) => cp.id === lp.id))
          .map((lp) => Cloud.upsertPreset(lp))
      );

      // 3. Merge Invoice History (by invoiceNumber)
      const localHistory = Storage.getHistory();
      const invMap = new Map();
      [...cloudInvoices, ...localHistory].forEach((inv) => {
        const key = (inv.invoiceNumber || '').trim();
        if (!key) return;
        const existing = invMap.get(key);
        if (!existing || new Date(inv.savedAt || 0) > new Date(existing.savedAt || 0)) {
          invMap.set(key, inv);
        }
      });
      const mergedHistory = Array.from(invMap.values())
        .sort((a, b) => new Date(b.savedAt || 0) - new Date(a.savedAt || 0))
        .slice(0, 50);
      Storage.replaceHistory(mergedHistory);
      await Promise.all(
        mergedHistory
          .filter((lh) => !cloudInvoices.some((ci) => ci.invoiceNumber === lh.invoiceNumber))
          .map((lh) => Cloud.upsertInvoice(lh))
      );

      syncInputsFromState();
      updateProUI();
      refreshPresetsDropdown();
      refreshHistoryBadge();
      updatePreviewAndTotals();

      lastCloudSyncAt = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      if (showNotice) {
        showToast('Cloud sync complete!', 'success');
      }
    } catch (err) {
      console.error('Cloud sync failed:', err);
      if (showNotice) {
        showToast(err.message || 'Cloud sync failed.', 'error');
      }
    } finally {
      cloudSyncInFlight = false;
      updateCloudUI();
    }
  }

  // Event Binding
  function bindEvents() {
    // Business fields
    el.bizName.addEventListener('input', (e) => {
      state.business.name = e.target.value;
      persistBusinessIfPro();
      updatePreviewAndTotals();
    });
    el.bizUpi.addEventListener('input', (e) => {
      state.business.upiId = e.target.value;
      persistBusinessIfPro();
      updatePreviewAndTotals();
    });
    el.bizContact.addEventListener('input', (e) => {
      state.business.contact = e.target.value;
      persistBusinessIfPro();
      updatePreviewAndTotals();
    });
    el.bizGstin.addEventListener('input', (e) => {
      state.business.gstin = e.target.value.toUpperCase();
      persistBusinessIfPro();
      updatePreviewAndTotals();
    });

    // Presets
    el.savePresetBtn.addEventListener('click', () => {
      if (!state.business.name.trim()) {
        showToast('Enter a Business Name before saving a preset.', 'error');
        el.bizName.focus();
        return;
      }
      const nextPresets = Storage.savePreset(state.business);
      refreshPresetsDropdown();
      showToast(`Saved "${state.business.name.trim()}" preset!`, 'success');
      if (Cloud && Cloud.getUser() && nextPresets.length > 0) {
        const cleanName = state.business.name.trim().toLowerCase();
        const cleanUpi = (state.business.upiId || '').trim().toLowerCase();
        const savedPreset = nextPresets.find(
          (p) => p.name.toLowerCase() === cleanName && p.upiId.toLowerCase() === cleanUpi
        );
        if (savedPreset) {
          Cloud.upsertPreset(savedPreset).catch((err) =>
            console.warn('Cloud preset sync failed:', err)
          );
        }
      }
    });

    el.presetSelect.addEventListener('change', (e) => {
      const id = e.target.value;
      if (!id) return;
      const preset = Storage.getPresets().find((p) => p.id === id);
      if (preset) applyPreset(preset);
      e.target.value = '';
    });

    // Logo Upload (Pro-gated)
    el.logoUploadTrigger.addEventListener('click', () => {
      if (!state.isPro) {
        openProModal();
        return;
      }
      el.logoFileInput.click();
    });

    el.logoFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        showToast('Please choose a logo image under 2 MB.', 'error');
        e.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        state.business.logoDataUrl = String(reader.result || '');
        persistBusinessIfPro();
        updateProUI();
        updatePreviewAndTotals();
        showToast('Brand logo updated!', 'success');
      };
      reader.onerror = () => {
        showToast('Could not read the selected image file.', 'error');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    el.removeLogoBtn.addEventListener('click', () => {
      state.business.logoDataUrl = '';
      persistBusinessIfPro();
      updateProUI();
      updatePreviewAndTotals();
      showToast('Logo removed.', 'info');
    });

    // Client & Invoice Metadata
    el.clientName.addEventListener('input', (e) => {
      state.client.name = e.target.value;
      updatePreviewAndTotals();
    });
    el.clientContact.addEventListener('input', (e) => {
      state.client.contact = e.target.value;
      updatePreviewAndTotals();
    });
    el.invoiceNumber.addEventListener('input', (e) => {
      state.invoice.number = e.target.value;
      updatePreviewAndTotals();
    });
    el.bumpInvoiceNumBtn.addEventListener('click', () => {
      state.invoice.number = Utils.incrementInvoiceNumber(state.invoice.number);
      el.invoiceNumber.value = state.invoice.number;
      updatePreviewAndTotals();
    });
    el.invoiceDate.addEventListener('change', (e) => {
      state.invoice.date = e.target.value;
      updatePreviewAndTotals();
    });
    el.dueDate.addEventListener('change', (e) => {
      state.invoice.dueDate = e.target.value;
      updatePreviewAndTotals();
    });

    // Line items & Tax
    el.addItemBtn.addEventListener('click', () => {
      state.items.push({
        id: Utils.createId(),
        description: '',
        qty: 1,
        rate: 0,
      });
      renderLineItemRows();
      updatePreviewAndTotals();

      const lastRow = el.lineItemsContainer.lastElementChild;
      const firstInput = lastRow && lastRow.querySelector('input');
      if (firstInput) firstInput.focus();
    });

    el.gstRate.addEventListener('change', (e) => {
      state.invoice.gstRate = Math.max(0, Number(e.target.value) || 0);
      updatePreviewAndTotals();
    });
    el.discountAmount.addEventListener('input', (e) => {
      state.invoice.discount = Math.max(0, Number(e.target.value) || 0);
      updatePreviewAndTotals();
    });
    el.invoiceNotes.addEventListener('input', (e) => {
      state.invoice.notes = e.target.value;
      updatePreviewAndTotals();
    });

    // Signature Controls (Draw & Upload)
    el.sigModeDrawBtn.addEventListener('click', () => {
      state.signature.mode = 'draw';
      updateSignatureUI();
      persistBusinessIfPro();
      updatePreviewAndTotals();
    });

    el.sigModeUploadBtn.addEventListener('click', () => {
      state.signature.mode = 'upload';
      updateSignatureUI();
      persistBusinessIfPro();
      updatePreviewAndTotals();
    });

    el.sigUploadTrigger.addEventListener('click', () => el.sigFileInput.click());

    el.sigFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        showToast('Please choose a signature image under 2 MB.', 'error');
        e.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        state.signature.mode = 'upload';
        state.signature.uploadDataUrl = String(reader.result || '');
        updateSignatureUI();
        persistBusinessIfPro();
        updatePreviewAndTotals();
        showToast('Signature image uploaded!', 'success');
      };
      reader.onerror = () => {
        showToast('Could not read the selected signature image.', 'error');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    el.removeSigUploadBtn.addEventListener('click', () => {
      state.signature.uploadDataUrl = '';
      updateSignatureUI();
      persistBusinessIfPro();
      updatePreviewAndTotals();
      showToast('Uploaded signature removed.', 'info');
    });

    el.signatureLabelInput.addEventListener('input', (e) => {
      state.signature.label = e.target.value;
      persistBusinessIfPro();
      updatePreviewAndTotals();
    });

    // Quick Actions
    el.saveHistoryBtn.addEventListener('click', () => saveCurrentInvoiceToHistory(false));

    async function handleDownloadPdf(triggerBtn) {
      const btn = triggerBtn || el.downloadPdfBtn;
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.classList.add('opacity-70', 'cursor-wait');
      btn.textContent = 'Generating PDF...';

      try {
        saveCurrentInvoiceToHistory(true);
        const filename = await Export.downloadInvoicePdf(el.invoiceSheet, state.invoice.number);
        showToast(`Downloaded ${filename}`, 'success');
      } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to generate PDF.', 'error');
      } finally {
        btn.disabled = false;
        btn.classList.remove('opacity-70', 'cursor-wait');
        btn.innerHTML = origHtml;
        scalePreviewSheet();
      }
    }

    function handleWhatsAppShare() {
      saveCurrentInvoiceToHistory(true);
      const totals = Utils.calculateTotals(state.items, state.invoice.gstRate, state.invoice.discount);
      const url = Export.buildWhatsAppShareUrl(state, totals);
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    el.downloadPdfBtn.addEventListener('click', () => handleDownloadPdf(el.downloadPdfBtn));
    if (el.mobileDownloadPdfBtn) {
      el.mobileDownloadPdfBtn.addEventListener('click', () => handleDownloadPdf(el.mobileDownloadPdfBtn));
    }

    el.whatsappBtn.addEventListener('click', handleWhatsAppShare);
    if (el.mobileWhatsappBtn) {
      el.mobileWhatsappBtn.addEventListener('click', handleWhatsAppShare);
    }

    el.resetInvoiceBtn.addEventListener('click', () => {
      const nextNum = el.autoIncrementToggle.checked
        ? Utils.incrementInvoiceNumber(state.invoice.number)
        : state.invoice.number;
      const today = Utils.todayISO();

      state.client = { name: '', contact: '' };
      state.invoice = {
        number: nextNum,
        date: today,
        dueDate: Utils.addDaysISO(today, 7),
        gstRate: state.invoice.gstRate,
        discount: 0,
        notes: state.invoice.notes,
      };
      state.items = [{ id: Utils.createId(), description: '', qty: 1, rate: 0 }];

      syncInputsFromState();
      renderLineItemRows();
      updatePreviewAndTotals();
      showToast(`Started fresh invoice ${nextNum}`, 'info');
    });

    // Pro Modal triggers
    el.headerProBtn.addEventListener('click', openProModal);
    el.promoUpgradeBtn.addEventListener('click', openProModal);
    el.closeProModalBtn.addEventListener('click', closeProModal);
    el.proModal.addEventListener('click', (e) => {
      if (e.target === el.proModal) closeProModal();
    });

    el.licenseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      el.licenseErrorMsg.classList.add('hidden');

      const paymentId = el.licenseKeyInput.value.trim();
      if (!paymentId) {
        el.licenseErrorMsg.textContent = 'Please enter your Razorpay Payment ID (starts with pay_...).';
        el.licenseErrorMsg.classList.remove('hidden');
        return;
      }

      const submitBtn = el.unlockSubmitBtn;
      const origLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.classList.add('opacity-70', 'cursor-wait');
      submitBtn.textContent = 'Verifying payment...';

      try {
        const res = await fetch('/.netlify/functions/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentId }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.valid) {
          el.licenseErrorMsg.textContent =
            data.error || 'Could not verify this Razorpay Payment ID.';
          el.licenseErrorMsg.classList.remove('hidden');
          return;
        }

        Storage.setProStatus(paymentId);
        state.isPro = true;
        persistBusinessIfPro();
        if (Cloud && Cloud.getUser()) {
          Cloud.pushProfile(buildCloudProfilePayload()).catch((err) =>
            console.warn('Cloud Pro sync failed:', err)
          );
        }
        updateProUI();
        updatePreviewAndTotals();
        closeProModal();
        showToast('QuickBill UPI Pro unlocked! Watermark removed & auto-save enabled.', 'success');
      } catch (err) {
        console.error('Payment verification error:', err);
        el.licenseErrorMsg.textContent =
          'Network error while verifying payment. Please try again.';
        el.licenseErrorMsg.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-70', 'cursor-wait');
        submitBtn.textContent = origLabel;
      }
    });

    // History Modal triggers
    el.openHistoryBtn.addEventListener('click', openHistoryModal);
    el.closeHistoryModalBtn.addEventListener('click', closeHistoryModal);
    el.historyModal.addEventListener('click', (e) => {
      if (e.target === el.historyModal) closeHistoryModal();
    });
    el.clearHistoryBtn.addEventListener('click', () => {
      Storage.clearHistory();
      refreshHistoryBadge();
      renderHistoryAndPresetsModal();
      showToast('Invoice history cleared.', 'info');
      if (Cloud && Cloud.getUser()) {
        Cloud.clearInvoices().catch((err) =>
          console.warn('Cloud invoice clear failed:', err)
        );
      }
    });

    // Cloud Sync Modal triggers
    el.cloudSyncBtn.addEventListener('click', openCloudModal);
    el.closeCloudModalBtn.addEventListener('click', closeCloudModal);
    el.cloudModal.addEventListener('click', (e) => {
      if (e.target === el.cloudModal) closeCloudModal();
    });

    el.cloudConfigForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        Cloud.saveLocalConfig(el.supabaseUrlInput.value, el.supabaseKeyInput.value);
        await Cloud.init((event, user) => {
          updateCloudUI();
          if (user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
            performFullCloudSync(false);
          }
        });
        updateCloudUI();
        showToast('Supabase project connected! Sign in with Google or Email.', 'success');
      } catch (err) {
        showToast(err.message || 'Failed to connect Supabase.', 'error');
      }
    });

    el.clearCloudConfigBtn.addEventListener('click', () => {
      Cloud.clearLocalConfig();
      el.supabaseUrlInput.value = '';
      el.supabaseKeyInput.value = '';
      updateCloudUI();
      showToast('Disconnected local Supabase config.', 'info');
    });

    el.googleSignInBtn.addEventListener('click', async () => {
      try {
        await Cloud.signInWithGoogle();
      } catch (err) {
        showToast(err.message || 'Google sign-in failed.', 'error');
      }
    });

    el.magicLinkForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = el.magicLinkEmail.value.trim();
      el.magicLinkSubmitBtn.disabled = true;
      el.magicLinkSubmitBtn.textContent = 'Sending...';
      try {
        await Cloud.signInWithMagicLink(email);
        el.magicLinkStatus.textContent = `Magic sign-in link sent to ${email}. Check your inbox!`;
        el.magicLinkStatus.className = 'text-xs text-emerald-300';
        el.magicLinkStatus.classList.remove('hidden');
      } catch (err) {
        el.magicLinkStatus.textContent = err.message || 'Could not send magic link.';
        el.magicLinkStatus.className = 'text-xs text-rose-400';
        el.magicLinkStatus.classList.remove('hidden');
      } finally {
        el.magicLinkSubmitBtn.disabled = false;
        el.magicLinkSubmitBtn.textContent = 'Send Link';
      }
    });

    el.cloudSyncNowBtn.addEventListener('click', () => performFullCloudSync(true));

    el.cloudSignOutBtn.addEventListener('click', async () => {
      try {
        await Cloud.signOut();
        lastCloudSyncAt = '';
        updateCloudUI();
        closeCloudModal();
        showToast('Signed out of cloud sync.', 'info');
      } catch (err) {
        showToast(err.message || 'Sign out failed.', 'error');
      }
    });

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProModal();
        closeHistoryModal();
        closeCloudModal();
      }
    });

    // Mobile Tab Switcher
    el.mobileTabEditor.addEventListener('click', () => {
      el.editorPanel.classList.remove('hidden');
      el.previewPanel.classList.add('hidden');
      el.previewPanel.classList.remove('flex');

      el.mobileTabEditor.className =
        'flex-1 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 text-white border border-zinc-700 transition-colors';
      el.mobileTabPreview.className =
        'flex-1 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200 border border-transparent transition-colors';
    });

    el.mobileTabPreview.addEventListener('click', () => {
      el.editorPanel.classList.add('hidden');
      el.previewPanel.classList.remove('hidden');
      el.previewPanel.classList.add('flex');

      el.mobileTabPreview.className =
        'flex-1 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 text-white border border-zinc-700 transition-colors';
      el.mobileTabEditor.className =
        'flex-1 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200 border border-transparent transition-colors';

      window.requestAnimationFrame(scalePreviewSheet);
    });

    // Responsive A4 scaling
    if (typeof window.ResizeObserver === 'function') {
      let rafId = 0;
      const ro = new window.ResizeObserver(() => {
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(() => scalePreviewSheet());
      });
      ro.observe(el.a4PreviewScaler);
    }
    window.addEventListener('resize', scalePreviewSheet);
  }

  // Initialize App
  async function init() {
    if (state.isPro && state.signature.uploadDataUrl) {
      state.signature.mode = 'upload';
    }
    signaturePadApi = Signature.initPad({
      canvas: el.signaturePad,
      placeholderEl: el.signaturePadPlaceholder,
      clearBtn: el.clearSignaturePadBtn,
      onChange: (dataUrl) => {
        state.signature.drawDataUrl = dataUrl;
        persistBusinessIfPro();
        updatePreviewAndTotals();
      },
    });
    syncInputsFromState();
    renderLineItemRows();
    updateProUI();
    refreshPresetsDropdown();
    refreshHistoryBadge();
    bindEvents();
    updatePreviewAndTotals();
    updateCloudUI();

    if (Cloud && Cloud.isConfigured()) {
      try {
        const user = await Cloud.init((event, nextUser) => {
          updateCloudUI();
          if (nextUser && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
            performFullCloudSync(false);
          }
        });
        if (user) {
          performFullCloudSync(false);
        }
      } catch (err) {
        console.warn('Cloud initialization skipped:', err);
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('activate') === 'pro' && !state.isPro) {
      openProModal();
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
