const DEFAULT_API_BASE = 'http://127.0.0.1:8000/api';

async function getConfig() {
  const data = await chrome.storage.sync.get(['smartshopApiBase', 'smartshopToken', 'autoApplyConsent']);
  return {
    apiBase: data.smartshopApiBase || DEFAULT_API_BASE,
    token: data.smartshopToken || '',
    autoApplyConsent: Boolean(data.autoApplyConsent),
  };
}

async function apiRequest(path, options = {}) {
  const { apiBase, token } = await getConfig();
  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
  });

  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.message || `HTTP ${response.status}`);
  }
  return json;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'TRACK_CURRENT_URL') {
        const res = await apiRequest('/products/track', {
          method: 'POST',
          body: JSON.stringify({ url: message.url }),
        });
        sendResponse({ ok: true, data: res.data });
      } else if (message.type === 'GET_COUPONS') {
        const res = await apiRequest('/coupons?verified_only=1&per_page=8');
        sendResponse({ ok: true, data: res.data.data || [] });
      } else if (message.type === 'GET_RECENT_DROPS') {
        const res = await apiRequest('/deals/recent-drops?per_page=5');
        sendResponse({ ok: true, data: res.data.data || [] });
      } else if (message.type === 'SAVE_WISHLIST') {
        const res = await apiRequest('/wishlist', {
          method: 'POST',
          body: JSON.stringify({ product_id: message.productId }),
        });
        sendResponse({ ok: true, data: res.data });
      } else if (message.type === 'CREATE_ALERT') {
        const res = await apiRequest('/alerts', {
          method: 'POST',
          body: JSON.stringify({
            product_id: message.productId,
            target_price: message.targetPrice,
            notify_email: true,
            notify_push: true,
          }),
        });
        sendResponse({ ok: true, data: res.data });
      } else if (message.type === 'GET_ACCOUNT') {
        const res = await apiRequest('/me');
        sendResponse({ ok: true, data: res.data });
      } else {
        sendResponse({ ok: false, error: 'Unknown message type' });
      }
    } catch (err) {
      sendResponse({ ok: false, error: err.message });
    }
  })();

  return true;
});
