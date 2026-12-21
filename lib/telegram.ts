import type { Job } from "@/lib/types";

export interface TelegramSendResult {
  sent: boolean;
  reason?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendTelegramJobAlert(
  job: Pick<
    Job,
    | "company"
    | "title"
    | "category"
    | "seniority"
    | "location"
    | "match_score"
    | "match_verdict"
    | "external_url"
  >,
  mode: "candidate" | "recruiter" = "candidate"
): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId || token.startsWith("your_")) {
    return {
      sent: false,
      reason: "Telegram environment variables are not configured.",
    };
  }

  const modeLabel =
    mode === "recruiter" ? "Headhunter BD Lead" : "High-Match Career Alert";

  const message = [
    `🎯 <b>FinSniper AI — ${escapeHtml(modeLabel)} (${job.match_score}/10)</b>`,
    ``,
    `<b>${escapeHtml(job.title)}</b>`,
    `🏛 <b>Company:</b> ${escapeHtml(job.company)}`,
    `📊 <b>Track:</b> ${escapeHtml(String(job.category))} · ${escapeHtml(String(job.seniority))}`,
    `📍 <b>Location:</b> ${escapeHtml(job.location || "Unspecified")}`,
    ``,
    `💡 <b>AI Verdict:</b> ${escapeHtml(job.match_verdict || "Strong alignment with your target profile.")}`,
    ``,
    `🔗 <a href="${escapeHtml(job.external_url)}">Open Original Posting</a>`,
  ].join("\n");

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "HTML",
          disable_web_page_preview: false,
        }),
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      return {
        sent: false,
        reason: `Telegram API error (${res.status}): ${errBody.slice(0, 200)}`,
      };
    }

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Telegram fetch failed",
    };
  }
}
