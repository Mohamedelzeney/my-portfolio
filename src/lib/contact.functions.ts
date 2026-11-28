import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(10).max(1000),
  // Honeypot: must stay empty.
  website: z.string().max(0).optional().default(""),
});

const NOTIFY_TO = "mohamed.elzeney1@gmail.com";
const MAX_PER_HOUR = 5;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function hashIp(ip: string): Promise<string> {
  const bytes = new TextEncoder().encode(`portfolio-contact:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const };

    const request = getRequest();
    const ip =
      request?.headers.get("x-real-ip") ??
      request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const ipHash = await hashIp(ip);

    if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      console.error("[contact] SUPABASE_SERVICE_ROLE_KEY is not set");
      throw new Error("The form is unavailable right now. Please email me directly.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);

    if ((count ?? 0) >= MAX_PER_HOUR) {
      throw new Error("Too many messages sent recently. Please try again in an hour.");
    }

    const { data: inserted, error } = await supabaseAdmin
      .from("contact_messages")
      .insert({
        name: data.name,
        email: data.email,
        message: data.message,
        ip_hash: ipHash,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[contact] insert failed", error);
      throw new Error("Something went wrong saving your message. Please try again.");
    }

    // Email notification is best-effort: the message is already stored.
    try {
      await sendNotification(data);
    } catch (mailError) {
      console.error("[contact] email notification failed", mailError, { id: inserted?.id });
    }

    return { ok: true as const };
  });

async function sendNotification(data: { name: string; email: string; message: string }) {
  const resendKey = process.env["RESEND_API_KEY"];
  if (!resendKey) {
    console.error("[contact] RESEND_API_KEY is not set; message saved without email");
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resendKey}`,
    },
    body: JSON.stringify({
      from: process.env["CONTACT_FROM_EMAIL"] || "Portfolio Contact <onboarding@resend.dev>",
      to: [NOTIFY_TO],
      reply_to: data.email,
      subject: `New portfolio message from ${data.name}`,
      html: `
        <h2>New contact form message</h2>
        <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>
      `,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend request failed [${response.status}]: ${body}`);
  }
}
