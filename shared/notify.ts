/**
 * Discord Webhook Notification Module
 *
 * Zero-dependency notification sender for deploy/revenue/error alerts.
 * Shared across all product templates.
 *
 * TODO: Set DISCORD_WEBHOOK_URL in .env
 */

interface NotifyConfig {
  webhookUrl: string;
  productName: string;
}

interface EmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

let _config: NotifyConfig | null = null;

/**
 * Initialize notification module.
 * Call once at app startup.
 */
export function initNotify(productName: string): void {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn("[notify] DISCORD_WEBHOOK_URL not set — notifications disabled");
    return;
  }

  _config = { webhookUrl, productName };
}

/**
 * Send a Discord embed message.
 */
async function sendEmbed(
  title: string,
  description: string,
  color: number,
  fields?: EmbedField[]
): Promise<void> {
  if (!_config) return;

  try {
    await fetch(_config.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        embeds: [
          {
            title: `[${_config.productName}] ${title}`,
            description,
            color,
            fields,
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
  } catch (err) {
    console.error("[notify] Failed to send:", err);
  }
}

/**
 * Notify successful deployment.
 */
export async function notifyDeploy(version?: string): Promise<void> {
  await sendEmbed(
    "Deploy Success",
    version ? `Version: ${version}` : "New version deployed",
    0x00ff00 // green
  );
}

/**
 * Notify revenue event.
 */
export async function notifyRevenue(
  amount: number,
  currency: string,
  customerEmail?: string
): Promise<void> {
  const fields: EmbedField[] = [
    { name: "Amount", value: `${currency} ${amount}`, inline: true },
  ];
  if (customerEmail) {
    fields.push({ name: "Customer", value: customerEmail, inline: true });
  }

  await sendEmbed("New Sale!", `${currency} ${amount}`, 0xffd700, fields); // gold
}

/**
 * Notify error/alert.
 */
export async function notifyError(
  error: string,
  context?: string
): Promise<void> {
  await sendEmbed(
    "Error",
    error,
    0xff0000, // red
    context ? [{ name: "Context", value: context }] : undefined
  );
}

/**
 * Send a custom notification.
 */
export async function notify(
  title: string,
  message: string,
  type: "success" | "warning" | "error" | "info" = "info"
): Promise<void> {
  const colors = {
    success: 0x00ff00,
    warning: 0xffa500,
    error: 0xff0000,
    info: 0x0099ff,
  };

  await sendEmbed(title, message, colors[type]);
}

export type { NotifyConfig, EmbedField };
