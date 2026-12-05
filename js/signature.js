/**
 * QuickBill UPI — Signature Pad (Pointer Drawing + Image Upload)
 */
window.QuickBill = window.QuickBill || {};

window.QuickBill.Signature = (function () {
  function initPad({ canvas, placeholderEl, clearBtn, onChange }) {
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    let drawing = false;
    let hasStrokes = false;
    let lastPoint = null;

    function getCanvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }

    function configureContext() {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const cssWidth = canvas.clientWidth || 380;
      const cssHeight = canvas.clientHeight || 128;

      if (canvas.width === Math.round(cssWidth * dpr) && canvas.height === Math.round(cssHeight * dpr)) {
        return;
      }

      // Preserve existing drawing across layout resizes
      let snapshot = null;
      if (hasStrokes && canvas.width > 0 && canvas.height > 0) {
        snapshot = canvas.toDataURL('image/png');
      }

      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#09090b';

      if (snapshot) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, cssWidth, cssHeight);
        };
        img.src = snapshot;
      }
    }

    function updatePlaceholder() {
      if (placeholderEl) {
        placeholderEl.classList.toggle('hidden', hasStrokes);
      }
    }

    function startStroke(e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      configureContext();

      drawing = true;
      hasStrokes = true;
      updatePlaceholder();

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignore if pointer capture is unsupported
      }

      const pt = getCanvasPoint(e);
      lastPoint = pt;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.01, pt.y + 0.01);
      ctx.stroke();
    }

    function moveStroke(e) {
      if (!drawing) return;
      e.preventDefault();

      const pt = getCanvasPoint(e);
      if (lastPoint) {
        const midX = (lastPoint.x + pt.x) / 2;
        const midY = (lastPoint.y + pt.y) / 2;
        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.quadraticCurveTo(lastPoint.x, lastPoint.y, midX, midY);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      }
      lastPoint = pt;
    }

    function endStroke(e) {
      if (!drawing) return;
      drawing = false;
      lastPoint = null;
      try {
        if (e && e.pointerId !== undefined && canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch (_) {
        // Ignore
      }
      if (typeof onChange === 'function') {
        onChange(hasStrokes ? canvas.toDataURL('image/png') : '');
      }
    }

    function clear(silent = false) {
      configureContext();
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      hasStrokes = false;
      updatePlaceholder();
      if (!silent && typeof onChange === 'function') {
        onChange('');
      }
    }

    function loadDataUrl(dataUrl) {
      clear(true);
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        configureContext();
        const cssWidth = canvas.clientWidth || 380;
        const cssHeight = canvas.clientHeight || 128;
        ctx.drawImage(img, 0, 0, cssWidth, cssHeight);
        hasStrokes = true;
        updatePlaceholder();
      };
      img.src = dataUrl;
    }

    canvas.addEventListener('pointerdown', startStroke);
    canvas.addEventListener('pointermove', moveStroke);
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => clear(false));
    }

    if (typeof window.ResizeObserver === 'function') {
      const ro = new window.ResizeObserver(() => configureContext());
      ro.observe(canvas);
    }

    configureContext();
    updatePlaceholder();

    return {
      clear,
      loadDataUrl,
      resize: configureContext,
    };
  }

  return {
    initPad,
  };
})();
