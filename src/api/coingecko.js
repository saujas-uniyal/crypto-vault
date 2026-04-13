import axios from 'axios';

const BASE = 'https://api.coingecko.com/api/v3';

// ─── In-memory cache ────────────────────────────────────────────────────────
// Keyed by URL+params string. Entries expire after TTL ms.
const cache = new Map();
const CACHE_TTL = {
  default:  60_000,   // 1 min  — prices, charts
  slow:    300_000,   // 5 min  — coin detail, global
  search:   30_000,   // 30 sec — search results
};

function cacheKey(url, params = {}) {
  return url + '?' + new URLSearchParams(params).toString();
}

function fromCache(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) { cache.delete(key); return null; }
  return entry.data;
}

function toCache(key, data, ttl = CACHE_TTL.default) {
  cache.set(key, { data, expires: Date.now() + ttl });
}

// ─── Request queue ───────────────────────────────────────────────────────────
// Prevents bursting all calls at once. Max 1 request per 650ms.
let queue = [];
let draining = false;

function enqueue(fn) {
  return new Promise((resolve, reject) => {
    queue.push({ fn, resolve, reject });
    drain();
  });
}

function drain() {
  if (draining) return;
  draining = true;
  const tick = async () => {
    if (!queue.length) { draining = false; return; }
    const { fn, resolve, reject } = queue.shift();
    try { resolve(await fn()); }
    catch (err) { reject(err); }
    setTimeout(tick, 650);
  };
  tick();
}

// ─── Core fetcher with retry ─────────────────────────────────────────────────
const raw = axios.create({ baseURL: BASE, timeout: 15000 });

async function fetchWithRetry(url, params = {}, ttl = CACHE_TTL.default, retries = 2) {
  const key = cacheKey(url, params);
  const cached = fromCache(key);
  if (cached) return cached;

  return enqueue(async () => {
    // Re-check cache after waiting in queue — another call may have populated it
    const hot = fromCache(key);
    if (hot) return hot;

    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await raw.get(url, { params });
        toCache(key, res, ttl);
        return res;
      } catch (err) {
        lastErr = err;
        if (err?.response?.status === 429) {
          // Exponential back-off: 2s, 4s, 8s
          await new Promise(r => setTimeout(r, 2000 * Math.pow(2, attempt)));
        } else {
          break; // Non-rate-limit errors don't benefit from retrying immediately
        }
      }
    }
    throw lastErr;
  });
}

// ─── Public API ──────────────────────────────────────────────────────────────

export const getMarkets = (page = 1, perPage = 50) =>
  fetchWithRetry('/coins/markets', {
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: perPage,
    page,
    sparkline: true,
    price_change_percentage: '1h,24h,7d',
  });

export const getMarketChart = (coinId, days = 1) =>
  fetchWithRetry(`/coins/${coinId}/market_chart`, {
    vs_currency: 'usd',
    days,
    interval: days <= 1 ? 'minutely' : days <= 90 ? 'hourly' : 'daily',
  });

export const getOHLC = (coinId, days = 1) =>
  fetchWithRetry(`/coins/${coinId}/ohlc`, { vs_currency: 'usd', days });

export const getTrending = () =>
  fetchWithRetry('/search/trending', {}, CACHE_TTL.slow);

export const searchCoins = (query) =>
  fetchWithRetry('/search', { query }, CACHE_TTL.search);

export const getCoinDetail = (coinId) =>
  fetchWithRetry(`/coins/${coinId}`, {
    localization: false,
    tickers: false,
    community_data: false,
    developer_data: false,
  }, CACHE_TTL.slow);

export const getGlobal = () =>
  fetchWithRetry('/global', {}, CACHE_TTL.slow);

export const getTopGainers = () =>
  fetchWithRetry('/coins/markets', {
    vs_currency: 'usd',
    order: 'percent_change_24h_desc',
    per_page: 20,
    page: 1,
    sparkline: false,
    price_change_percentage: '24h',
  });

export const DAYS_MAP = { '1D': 1, '1W': 7, '1M': 30, '3M': 90, '1Y': 365 };

export const getSimplePrices = (ids) =>
  fetchWithRetry('/simple/price', {
    ids: ids.join(','),
    vs_currencies: 'usd',
  }, CACHE_TTL.default);
