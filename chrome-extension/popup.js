document.addEventListener('DOMContentLoaded', async () => {
  const tabs = document.querySelectorAll('.ss-tab');
  const panels = document.querySelectorAll('.ss-panel');
  const authBadge = document.getElementById('ss-auth-badge');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // Load saved settings
  const cfg = await chrome.storage.sync.get(['smartshopApiBase', 'smartshopToken', 'autoApplyConsent']);
  document.getElementById('api-base-input').value = cfg.smartshopApiBase || 'http://127.0.0.1:8000/api';
  document.getElementById('token-input').value = cfg.smartshopToken || '';
  document.getElementById('consent-checkbox').checked = Boolean(cfg.autoApplyConsent);

  if (cfg.smartshopToken) {
    chrome.runtime.sendMessage({ type: 'GET_ACCOUNT' }, (res) => {
      if (res?.ok && res.data?.name) {
        authBadge.textContent = res.data.name.split(' ')[0];
        authBadge.classList.add('connected');
      }
    });
  }

  document.getElementById('save-settings-btn').addEventListener('click', async () => {
    const apiBase = document.getElementById('api-base-input').value.trim();
    const token = document.getElementById('token-input').value.trim();
    const consent = document.getElementById('consent-checkbox').checked;

    await chrome.storage.sync.set({
      smartshopApiBase: apiBase || 'http://127.0.0.1:8000/api',
      smartshopToken: token,
      autoApplyConsent: consent,
    });

    const feedback = document.getElementById('account-feedback');
    if (token) {
      chrome.runtime.sendMessage({ type: 'GET_ACCOUNT' }, (res) => {
        if (res?.ok) {
          authBadge.textContent = res.data.name.split(' ')[0];
          authBadge.classList.add('connected');
          feedback.textContent = `Connected as ${res.data.email}`;
        } else {
          feedback.textContent = `Saved settings, but token check failed: ${res?.error}`;
        }
      });
    } else {
      authBadge.textContent = 'Guest';
      authBadge.classList.remove('connected');
      feedback.textContent = 'Settings saved.';
    }
  });

  // Check active tab product URL
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const statusEl = document.getElementById('current-page-status');
  const cardEl = document.getElementById('current-product-card');

  if (activeTab?.url && /^https?:\/\//i.test(activeTab.url)) {
    chrome.runtime.sendMessage({ type: 'TRACK_CURRENT_URL', url: activeTab.url }, (res) => {
      if (!res?.ok || !res.data?.product) {
        statusEl.textContent = 'Open a supported product page (Amazon, Flipkart, Myntra, Ajio, Tata CLiQ) to track live.';
        return;
      }
      const p = res.data.product;
      statusEl.textContent = `Detected on ${p.store?.name || 'Retailer'}`;
      cardEl.innerHTML = `
        <div class="ss-card">
          <div class="ss-title">${p.title}</div>
          <div class="ss-metrics">
            <div><span>Current</span><strong>₹${Number(p.current_price).toLocaleString('en-IN')}</strong></div>
            <div><span>Lowest</span><strong class="ss-green">₹${Number(p.lowest_price || p.current_price).toLocaleString('en-IN')}</strong></div>
            <div><span>Avg</span><strong>₹${Number(p.average_price || p.current_price).toLocaleString('en-IN')}</strong></div>
          </div>
          <div class="ss-actions">
            <button id="popup-wish" type="button" class="ss-btn ss-btn-outline">Save Wishlist</button>
            <button id="popup-alert" type="button" class="ss-btn ss-btn-primary">Alert -10%</button>
          </div>
          <p id="popup-feedback" class="ss-feedback"></p>
        </div>
      `;

      document.getElementById('popup-wish').addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'SAVE_WISHLIST', productId: p.id }, (r) => {
          document.getElementById('popup-feedback').textContent = r?.ok ? 'Added to wishlist!' : r?.error;
        });
      });

      document.getElementById('popup-alert').addEventListener('click', () => {
        const target = Math.max(99, Math.round(Number(p.current_price) * 0.9));
        chrome.runtime.sendMessage({ type: 'CREATE_ALERT', productId: p.id, targetPrice: target }, (r) => {
          document.getElementById('popup-feedback').textContent = r?.ok ? `Alert set at ₹${target}!` : r?.error;
        });
      });
    });
  } else {
    statusEl.textContent = 'Navigate to a supported store page to inspect its price history.';
  }

  // Load verified coupons
  chrome.runtime.sendMessage({ type: 'GET_COUPONS' }, (res) => {
    const container = document.getElementById('coupons-container');
    if (!res?.ok) {
      container.textContent = 'Start the SmartShop backend to load verified coupons.';
      return;
    }
    container.innerHTML = res.data
      .map(
        (c) => `
      <div class="ss-card">
        <div class="ss-row">
          <strong>${c.store?.name || 'Store'}</strong>
          <code>${c.code}</code>
        </div>
        <p class="ss-muted">${c.title}</p>
      </div>
    `
      )
      .join('');
  });

  // Load recent drops
  chrome.runtime.sendMessage({ type: 'GET_RECENT_DROPS' }, (res) => {
    const container = document.getElementById('drops-container');
    if (!res?.ok) {
      container.textContent = 'Start the SmartShop backend to view recent drops.';
      return;
    }
    container.innerHTML = res.data
      .map(
        (d) => `
      <div class="ss-card">
        <div class="ss-title">${d.title}</div>
        <div class="ss-row">
          <span class="ss-green"><strong>₹${Number(d.current_price).toLocaleString('en-IN')}</strong></span>
          <span class="ss-muted">-${d.drop_percentage || d.discount_percentage}%</span>
        </div>
      </div>
    `
      )
      .join('');
  });
});
