(() => {
  const SUPPORTED_PRODUCT_PATTERNS = [
    /\/dp\//i,
    /\/gp\/product\//i,
    /\/p\/itm/i,
    /\/buy$/i,
    /\/p\//i,
    /\/p-mp/i,
  ];

  const isProductPage = SUPPORTED_PRODUCT_PATTERNS.some((rx) => rx.test(window.location.pathname));
  const isCheckoutPage = /checkout|cart|bag/i.test(window.location.pathname);

  if (!isProductPage && !isCheckoutPage) {
    return;
  }

  if (document.getElementById('smartshop-floating-widget')) {
    return;
  }

  const root = document.createElement('div');
  root.id = 'smartshop-floating-widget';
  root.innerHTML = `
    <div class="ss-header">
      <span class="ss-brand">SmartShop Assistant</span>
      <button id="ss-toggle-btn" type="button">−</button>
    </div>
    <div id="ss-body" class="ss-body">
      <p class="ss-status">Checking tracked price history...</p>
    </div>
  `;
  document.body.appendChild(root);

  const bodyEl = document.getElementById('ss-body');
  const toggleBtn = document.getElementById('ss-toggle-btn');
  toggleBtn.addEventListener('click', () => {
    const collapsed = bodyEl.style.display === 'none';
    bodyEl.style.display = collapsed ? 'block' : 'none';
    toggleBtn.textContent = collapsed ? '−' : '+';
  });

  if (isProductPage) {
    chrome.runtime.sendMessage({ type: 'TRACK_CURRENT_URL', url: window.location.href }, (res) => {
      if (!res?.ok || !res.data?.product) {
        bodyEl.innerHTML = `<p class="ss-muted">Could not load SmartShop price history (${res?.error || 'offline'}).</p>`;
        return;
      }

      const p = res.data.product;
      bodyEl.innerHTML = `
        <div class="ss-title">${p.title}</div>
        <div class="ss-metrics">
          <div><span>Current</span><strong>₹${Number(p.current_price).toLocaleString('en-IN')}</strong></div>
          <div><span>Lowest</span><strong class="ss-green">₹${Number(p.lowest_price || p.current_price).toLocaleString('en-IN')}</strong></div>
          <div><span>Highest</span><strong>₹${Number(p.highest_price || p.original_price).toLocaleString('en-IN')}</strong></div>
        </div>
        <div class="ss-actions">
          <button id="ss-save-wish" type="button" class="ss-btn ss-btn-outline">Save Wishlist</button>
          <button id="ss-set-alert" type="button" class="ss-btn ss-btn-primary">Alert -10%</button>
        </div>
        <div id="ss-feedback" class="ss-feedback"></div>
      `;

      document.getElementById('ss-save-wish').addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'SAVE_WISHLIST', productId: p.id }, (r) => {
          document.getElementById('ss-feedback').textContent = r?.ok ? 'Saved to wishlist!' : `Sign in via popup first (${r?.error})`;
        });
      });

      document.getElementById('ss-set-alert').addEventListener('click', () => {
        const target = Math.max(99, Math.round(Number(p.current_price) * 0.9));
        chrome.runtime.sendMessage({ type: 'CREATE_ALERT', productId: p.id, targetPrice: target }, (r) => {
          document.getElementById('ss-feedback').textContent = r?.ok ? `Alert set at ₹${target}!` : `Sign in via popup first (${r?.error})`;
        });
      });
    });
  } else if (isCheckoutPage) {
    chrome.storage.sync.get(['autoApplyConsent'], (cfg) => {
      chrome.runtime.sendMessage({ type: 'GET_COUPONS' }, (res) => {
        const coupons = res?.ok ? res.data : [];
        bodyEl.innerHTML = `
          <div class="ss-title">Verified Checkout Coupons (${coupons.length})</div>
          <div class="ss-coupon-list">
            ${coupons
              .slice(0, 3)
              .map(
                (c) => `
              <div class="ss-coupon-item">
                <code>${c.code}</code>
                <button type="button" class="ss-copy-coupon" data-code="${c.code}">Copy</button>
              </div>
            `
              )
              .join('')}
          </div>
          ${
            cfg.autoApplyConsent
              ? '<button id="ss-apply-best" type="button" class="ss-btn ss-btn-primary" style="width:100%;margin-top:8px;">Test Best Coupon (Consent Enabled)</button>'
              : '<p class="ss-muted">Enable Auto-Apply Consent in the extension popup to test coupons on checkout fields.</p>'
          }
          <div id="ss-feedback" class="ss-feedback"></div>
        `;

        bodyEl.querySelectorAll('.ss-copy-coupon').forEach((btn) => {
          btn.addEventListener('click', () => {
            navigator.clipboard?.writeText(btn.dataset.code);
            document.getElementById('ss-feedback').textContent = `Copied ${btn.dataset.code}!`;
          });
        });

        const applyBtn = document.getElementById('ss-apply-best');
        if (applyBtn && coupons.length > 0) {
          applyBtn.addEventListener('click', () => {
            const input = document.querySelector('input[name*="coupon" i], input[id*="coupon" i], input[placeholder*="promo" i], input[placeholder*="coupon" i]');
            if (!input) {
              document.getElementById('ss-feedback').textContent = 'No promo input detected on this page — copied code instead.';
              navigator.clipboard?.writeText(coupons[0].code);
              return;
            }
            input.value = coupons[0].code;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            document.getElementById('ss-feedback').textContent = `Filled ${coupons[0].code}. Click Apply in checkout to confirm.`;
          });
        }
      });
    });
  }
})();
