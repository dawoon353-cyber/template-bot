/**
 * Umami Analytics Module
 *
 * Lightweight event tracking wrapper for Umami.
 * Auto-tags events with productId for cross-product filtering.
 *
 * TODO: Set UMAMI_HOST and UMAMI_WEBSITE_ID in .env
 */

interface AnalyticsConfig {
  host: string;
  websiteId: string;
  productId: string;
}

interface TrackEventParams {
  name: string;
  data?: Record<string, string | number | boolean>;
}

let _config: AnalyticsConfig | null = null;

/**
 * Initialize analytics with product-specific config.
 * Call once at app startup.
 */
export function initAnalytics(productId: string): void {
  const host = process.env.UMAMI_HOST;
  const websiteId = process.env.UMAMI_WEBSITE_ID;

  if (!host || !websiteId) {
    console.warn(
      "[analytics] UMAMI_HOST or UMAMI_WEBSITE_ID not set — tracking disabled"
    );
    return;
  }

  _config = { host, websiteId, productId };
}

/**
 * Track a custom event.
 * Silently fails if analytics is not configured (non-blocking).
 */
export async function track(params: TrackEventParams): Promise<void> {
  if (!_config) return;

  try {
    await fetch(`${_config.host}/api/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        payload: {
          website: _config.websiteId,
          name: params.name,
          data: {
            ...params.data,
            product: _config.productId,
          },
        },
        type: "event",
      }),
    });
  } catch {
    // Analytics should never break the app
  }
}

/**
 * Track a revenue event (purchase, subscription).
 */
export async function trackRevenue(
  amount: number,
  currency: string = "USD",
  meta?: Record<string, string>
): Promise<void> {
  await track({
    name: "revenue",
    data: {
      amount,
      currency,
      ...meta,
    },
  });
}

/**
 * Track a page view (for web-based products).
 */
export async function trackPageView(
  url: string,
  referrer?: string
): Promise<void> {
  if (!_config) return;

  try {
    await fetch(`${_config.host}/api/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        payload: {
          website: _config.websiteId,
          url,
          referrer,
          data: { product: _config.productId },
        },
        type: "event",
      }),
    });
  } catch {
    // Non-blocking
  }
}

export type { AnalyticsConfig, TrackEventParams };
