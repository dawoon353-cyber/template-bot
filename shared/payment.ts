/**
 * Lemon Squeezy Payment Module
 *
 * Handles checkout creation, license verification, and webhook processing.
 * Shared across all product templates.
 *
 * TODO: Set LEMONSQUEEZY_API_KEY and LEMONSQUEEZY_STORE_ID in .env
 * TODO: Set LEMONSQUEEZY_WEBHOOK_SECRET for webhook verification
 */

const API_BASE = "https://api.lemonsqueezy.com/v1";

interface LemonSqueezyConfig {
  apiKey: string;
  storeId: string;
  webhookSecret?: string;
}

interface CheckoutParams {
  variantId: string;
  email?: string;
  customData?: Record<string, string>;
}

interface LicenseStatus {
  valid: boolean;
  plan: "free" | "pro" | "team";
  expiresAt: Date | null;
  customerEmail: string | null;
}

interface WebhookEvent {
  event: string;
  data: Record<string, unknown>;
}

function getConfig(): LemonSqueezyConfig {
  const apiKey = process.env.LEMONSQUEEZY_API_KEY;
  const storeId = process.env.LEMONSQUEEZY_STORE_ID;

  if (!apiKey || !storeId) {
    throw new Error(
      "Missing LEMONSQUEEZY_API_KEY or LEMONSQUEEZY_STORE_ID in environment"
    );
  }

  return {
    apiKey,
    storeId,
    webhookSecret: process.env.LEMONSQUEEZY_WEBHOOK_SECRET,
  };
}

async function lemonFetch(
  path: string,
  options: RequestInit = {}
): Promise<unknown> {
  const config = getConfig();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/vnd.api+json",
      Accept: "application/vnd.api+json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Lemon Squeezy API error (${res.status}): ${text}`);
  }

  return res.json();
}

/**
 * Create a checkout URL for a product variant.
 */
export async function createCheckout(
  params: CheckoutParams
): Promise<string> {
  const config = getConfig();

  const body = {
    data: {
      type: "checkouts",
      attributes: {
        checkout_data: {
          email: params.email,
          custom: params.customData,
        },
      },
      relationships: {
        store: { data: { type: "stores", id: config.storeId } },
        variant: { data: { type: "variants", id: params.variantId } },
      },
    },
  };

  const result = (await lemonFetch("/checkouts", {
    method: "POST",
    body: JSON.stringify(body),
  })) as { data: { attributes: { url: string } } };

  return result.data.attributes.url;
}

/**
 * Verify a license key and return its status.
 */
export async function verifyLicense(
  licenseKey: string
): Promise<LicenseStatus> {
  try {
    const res = await fetch(
      "https://api.lemonsqueezy.com/v1/licenses/validate",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ license_key: licenseKey }),
      }
    );

    const data = (await res.json()) as {
      valid: boolean;
      license_key?: {
        status: string;
        expires_at: string | null;
      };
      meta?: {
        variant_name: string;
        customer_email: string;
      };
    };

    if (!data.valid) {
      return { valid: false, plan: "free", expiresAt: null, customerEmail: null };
    }

    const variantName = data.meta?.variant_name?.toLowerCase() ?? "";
    let plan: "free" | "pro" | "team" = "pro";
    if (variantName.includes("team")) plan = "team";

    return {
      valid: true,
      plan,
      expiresAt: data.license_key?.expires_at
        ? new Date(data.license_key.expires_at)
        : null,
      customerEmail: data.meta?.customer_email ?? null,
    };
  } catch {
    return { valid: false, plan: "free", expiresAt: null, customerEmail: null };
  }
}

/**
 * Parse and verify a Lemon Squeezy webhook payload.
 * TODO: Implement HMAC signature verification with LEMONSQUEEZY_WEBHOOK_SECRET
 */
export function parseWebhook(
  rawBody: string,
  signature?: string
): WebhookEvent {
  const config = getConfig();

  if (config.webhookSecret && signature) {
    // TODO: Verify HMAC-SHA256 signature
    // const hmac = crypto.createHmac('sha256', config.webhookSecret);
    // hmac.update(rawBody);
    // const digest = hmac.digest('hex');
    // if (digest !== signature) throw new Error('Invalid webhook signature');
  }

  const payload = JSON.parse(rawBody) as {
    meta: { event_name: string };
    data: Record<string, unknown>;
  };

  return {
    event: payload.meta.event_name,
    data: payload.data,
  };
}

export type { LemonSqueezyConfig, CheckoutParams, LicenseStatus, WebhookEvent };
