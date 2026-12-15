// services/email/email.service.js
const nodemailer = require('nodemailer');

let cachedTransporter = null;
let cachedConfigSignature = null;
let missingConfigWarned = false;

const getAppName = () => process.env.APP_NAME || 'Ant Cyber Engineering';

const getFrontendUrl = () =>
    String(process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');

const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

/**
 * Normalizes Gmail App Passwords (which users often paste with spaces, e.g. "abcd efgh ijkl mnop").
 */
const resolveSmtpConfig = () => {
    const user = (process.env.SMTP_USER || '').trim();
    const rawPass = (process.env.SMTP_PASS || '').trim();
    const host = (process.env.SMTP_HOST || '').trim();
    const service = (process.env.SMTP_SERVICE || '').trim().toLowerCase();
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : null;

    if (!user || !rawPass) {
        return null;
    }

    const useGmailService =
        service === 'gmail' ||
        (!host && (/@gmail\.com$/i.test(user) || /@googlemail\.com$/i.test(user) || !port));

    // Gmail app passwords have spaces stripped safely; preserve explicit custom SMTP passwords as-is
    const pass = useGmailService || /gmail\.com$/i.test(host)
        ? rawPass.replace(/\s+/g, '')
        : rawPass;

    if (useGmailService && !host) {
        return {
            signature: `gmail:${user}:${pass.length}`,
            transportOptions: {
                service: 'gmail',
                auth: { user, pass },
            },
            user,
        };
    }

    const resolvedPort = port || 587;
    return {
        signature: `${host}:${resolvedPort}:${user}:${pass.length}`,
        transportOptions: {
            host: host || 'smtp.gmail.com',
            port: resolvedPort,
            secure: resolvedPort === 465,
            auth: { user, pass },
        },
        user,
    };
};

const getTransporter = () => {
    const resolved = resolveSmtpConfig();
    if (!resolved) {
        if (!missingConfigWarned) {
            console.warn(
                '[Email Service] SMTP_USER / SMTP_PASS not configured. Outgoing emails will be skipped.'
            );
            missingConfigWarned = true;
        }
        return null;
    }

    if (cachedTransporter && cachedConfigSignature === resolved.signature) {
        return { transporter: cachedTransporter, user: resolved.user };
    }

    cachedTransporter = nodemailer.createTransport(resolved.transportOptions);
    cachedConfigSignature = resolved.signature;
    missingConfigWarned = false;
    return { transporter: cachedTransporter, user: resolved.user };
};

const verifyMailer = async () => {
    const client = getTransporter();
    if (!client) return { ok: false, reason: 'SMTP credentials not configured' };

    try {
        await client.transporter.verify();
        return { ok: true };
    } catch (error) {
        console.error('[Email Service] SMTP verification failed:', error.message);
        return { ok: false, reason: error.message };
    }
};

const renderEmailTemplate = ({
    title,
    subtitle = '',
    greeting = '',
    bodyHtml = '',
    details = [],
    ctaLabel = '',
    ctaUrl = '',
    footerNote = '',
}) => {
    const appName = escapeHtml(getAppName());
    const detailRows = Array.isArray(details) && details.length > 0
        ? `
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:20px 0;border-collapse:collapse;background:#f8faf9;border:1px solid #e5e7eb;border-radius:10px;">
            ${details
                .filter((d) => d && d.value !== undefined && d.value !== null && d.value !== '')
                .map(
                    (d) => `
                  <tr>
                    <td style="padding:10px 14px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#59787d;border-bottom:1px solid #eef2f3;width:36%;">
                      ${escapeHtml(d.label)}
                    </td>
                    <td style="padding:10px 14px;font-size:14px;color:#111827;border-bottom:1px solid #eef2f3;">
                      ${escapeHtml(d.value)}
                    </td>
                  </tr>`
                )
                .join('')}
          </table>`
        : '';

    const ctaHtml =
        ctaLabel && ctaUrl
            ? `
          <div style="margin:28px 0;text-align:center;">
            <a href="${escapeHtml(ctaUrl)}"
               target="_blank"
               rel="noopener noreferrer"
               style="display:inline-block;padding:12px 26px;background:#b8cc85;color:#0b2e33;font-weight:700;font-size:14px;text-decoration:none;border-radius:8px;">
              ${escapeHtml(ctaLabel)}
            </a>
            <p style="margin:12px 0 0;font-size:12px;color:#6b7280;word-break:break-all;">
              Or copy this link: <a href="${escapeHtml(ctaUrl)}" style="color:#0f3b40;">${escapeHtml(ctaUrl)}</a>
            </p>
          </div>`
            : '';

    return `
    <div style="margin:0;padding:24px 12px;background:#f4f6f5;font-family:'Inter',Arial,sans-serif;color:#1f2937;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#114248 0%,#0b2e33 100%);padding:24px 28px;color:#ffffff;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#b8cc85;margin-bottom:6px;">
            ${appName}
          </div>
          <h1 style="margin:0;font-size:20px;font-weight:700;line-height:1.3;color:#ffffff;">
            ${escapeHtml(title)}
          </h1>
          ${subtitle ? `<p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,0.82);">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div style="padding:26px 28px;font-size:14px;line-height:1.65;color:#374151;">
          ${greeting ? `<p style="margin:0 0 14px;font-weight:600;color:#111827;">${escapeHtml(greeting)}</p>` : ''}
          ${bodyHtml}
          ${detailRows}
          ${ctaHtml}
          ${
              footerNote
                  ? `<p style="margin:20px 0 0;padding-top:16px;border-top:1px solid #f3f4f6;font-size:12px;color:#6b7280;">${escapeHtml(footerNote)}</p>`
                  : ''
          }
        </div>
      </div>
    </div>`;
};

const sendMail = async ({ to, subject, html, text = undefined, replyTo = undefined }) => {
    if (!to) return null;

    const client = getTransporter();
    if (!client) return null;

    const fromEmail = (process.env.MAIL_FROM || client.user).trim();
    const fromName = getAppName();

    try {
        const info = await client.transporter.sendMail({
            from: `"${fromName}" <${fromEmail}>`,
            to,
            subject,
            html,
            ...(text ? { text } : {}),
            ...(replyTo ? { replyTo } : {}),
        });
        return info;
    } catch (error) {
        console.error(`[Email Service] Failed to send email to ${to}:`, error.message);
        return null;
    }
};

const sendBulkMail = async (messages = []) => {
    if (!Array.isArray(messages) || messages.length === 0) return [];
    return Promise.allSettled(messages.map((msg) => sendMail(msg)));
};

module.exports = {
    sendMail,
    sendBulkMail,
    verifyMailer,
    renderEmailTemplate,
    getFrontendUrl,
    getAppName,
    escapeHtml,
};
