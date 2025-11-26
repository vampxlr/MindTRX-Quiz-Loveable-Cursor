import type { VercelRequest, VercelResponse } from '@vercel/node';
import nodemailer from 'nodemailer';

const ONESIGNAL_APP_ID = process.env.ONESIGNAL_APP_ID;
const ONESIGNAL_REST_API_KEY = process.env.ONESIGNAL_REST_API_KEY;
const SMTP_MAIL_DISABLED = process.env.SMTP_MAIL_DISABLED === 'true';

/**
 * Create or update a OneSignal user for the given email.
 * Safe to call multiple times because the Users API upserts by identity.external_id.
 */
async function createOneSignalUserFromEmail(
  email: string,
  tags: Record<string, string> = {},
  externalId?: string
) {
  if (!ONESIGNAL_APP_ID || !ONESIGNAL_REST_API_KEY) {
    console.warn(
      '[OneSignal] Missing ONESIGNAL_APP_ID or ONESIGNAL_REST_API_KEY, skipping user creation.'
    );
    return;
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    console.warn(
      '[OneSignal] Empty email passed to createOneSignalUserFromEmail, skipping.'
    );
    return;
  }

  const body = {
    identity: {
      external_id: externalId || trimmedEmail,
    },
    properties: {
      tags,
    },
    subscriptions: [
      {
        type: 'Email',
        token: trimmedEmail,
        enabled: true,
      },
    ],
  };

  try {
    const response = await fetch(
      `https://api.onesignal.com/apps/${ONESIGNAL_APP_ID}/users`,
      {
        method: 'POST',
        headers: {
          Authorization: `Key ${ONESIGNAL_REST_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    const text = await response.text();

    if (!response.ok) {
      console.error(
        '[OneSignal] Failed to create/update user:',
        response.status,
        response.statusText,
        text
      );
      return;
    }

    console.log('[OneSignal] User created/updated successfully:', text);
  } catch (error) {
    console.error('[OneSignal] Error calling OneSignal Users API:', error);
  }
}

interface EmailRequest {
  name: string;
  email: string;
  reportCode: string;
  comm50: number;
  trust50: number;
  quadrant: string;
  position: string;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      name,
      email,
      reportCode,
      comm50,
      trust50,
      quadrant,
      position,
    }: EmailRequest = req.body;

    if (!name || !email || !reportCode) {
      return res
        .status(400)
        .json({ error: 'Missing required fields (name, email, reportCode)' });
    }

    // ✅ Normalize the email once and use everywhere
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return res
        .status(400)
        .json({ error: 'Invalid email address after normalization.' });
    }

    const quizBaseUrl =
      process.env.QUIZ_BASE_URL ||
      'https://mind-trx-quiz-loveable-cursor.vercel.app';

    const fullReportUrl = `${quizBaseUrl.replace(
      /\/$/,
      ''
    )}/results?code=${encodeURIComponent(reportCode || '')}`;

    const commPercent = `${comm50}/50`;
    const trustPercent = `${trust50}/50`;

    // Basic styled HTML email (same as before)
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Your MINDTRX Assessment Results</title>
        </head>
        <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0b1120;padding:32px 0;">
            <tr>
              <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" border="0" style="background:linear-gradient(135deg,#020617,#111827);border-radius:16px;border:1px solid #1f2937;color:#e5e7eb;overflow:hidden;">
                  <tr>
                    <td style="padding:32px 32px 16px 32px;text-align:left;">
                      <h1 style="margin:0 0 8px 0;font-size:24px;color:#f9fafb;">
                        Your MINDTRX Assessment Results
                      </h1>
                      <p style="margin:0;color:#9ca3af;font-size:14px;">
                        Hi <strong>${name}</strong>,
                      </p>
                      <p style="margin:12px 0 0 0;color:#9ca3af;font-size:14px;line-height:1.6;">
                        Thank you for completing the MINDTRX Inner Map Assessment.
                        Below is a summary of your results and a link to view your
                        full interactive report.
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:16px 32px;">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="width:50%;padding-right:8px;vertical-align:top;">
                            <div style="border-radius:12px;border:1px solid #1f2937;padding:16px;background:rgba(15,23,42,0.9);">
                              <h2 style="margin:0 0 8px 0;font-size:16px;color:#fbbf24;">
                                Communication
                              </h2>
                              <p style="margin:0;color:#e5e7eb;font-size:24px;font-weight:600;">
                                ${commPercent}
                              </p>
                              <p style="margin:8px 0 0 0;color:#9ca3af;font-size:13px;line-height:1.5;">
                                This is how strongly your communication patterns show up
                                in your current decision-making style.
                              </p>
                            </div>
                          </td>
                          <td style="width:50%;padding-left:8px;vertical-align:top;">
                            <div style="border-radius:12px;border:1px solid #1f2937;padding:16px;background:rgba(15,23,42,0.9);">
                              <h2 style="margin:0 0 8px 0;font-size:16px;color:#38bdf8;">
                                Trust
                              </h2>
                              <p style="margin:0;color:#e5e7eb;font-size:24px;font-weight:600;">
                                ${trustPercent}
                              </p>
                              <p style="margin:8px 0 0 0;color:#9ca3af;font-size:13px;line-height:1.5;">
                                This score reflects the way you currently build, hold,
                                and test trust in yourself and others.
                              </p>
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 32px 16px 32px;">
                      <div style="border-radius:12px;border:1px solid #1f2937;padding:16px;background:rgba(15,23,42,0.8);">
                        <h2 style="margin:0 0 8px 0;font-size:16px;color:#a855f7;">
                          Your Quadrant
                        </h2>
                        <p style="margin:0;color:#e5e7eb;font-size:14px;">
                          <strong>Quadrant:</strong> ${quadrant || '—'}
                          <br />
                          <strong>Position:</strong> ${position || '—'}
                        </p>
                        <p style="margin:12px 0 0 0;color:#9ca3af;font-size:13px;line-height:1.6;">
                          Your quadrant and position show how your communication and trust
                          traits combine into a unique pattern. In the full report you’ll
                          see a visual map, deeper interpretation, and suggested next steps.
                        </p>
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 32px 24px 32px;text-align:center;">
                      <a
                        href="${fullReportUrl}"
                        style="display:inline-block;padding:12px 24px;border-radius:9999px;background:linear-gradient(90deg,#22c55e,#4ade80);color:#022c22;font-weight:600;font-size:14px;text-decoration:none;margin-top:4px;"
                      >
                        View Your Full Interactive Report
                      </a>
                      <p style="margin:12px 0 0 0;color:#64748b;font-size:12px;">
                        If the button doesn’t work, copy and paste this link into your browser:
                        <br />
                        <span style="word-break:break-all;color:#9ca3af;font-size:11px;">
                          ${fullReportUrl}
                        </span>
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 32px 24px 32px;">
                      <p style="margin:0;color:#6b7280;font-size:12px;line-height:1.6;">
                        Your results are a snapshot of how you answered today, not a fixed label.
                        Revisit the assessment after a few weeks of using MINDTRX and notice how
                        your inner map begins to shift.
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:16px 32px 24px 32px;text-align:center;border-top:1px solid #1f2937;">
                      <p style="margin:0;color:#4b5563;font-size:11px;">
                        © ${new Date().getFullYear()} MINDTRX. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    let messageId: string | null = null;

    if (SMTP_MAIL_DISABLED) {
      console.log('[Email] SMTP_MAIL_DISABLED=true → Skipping email send.');
    } else {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const info = await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: normalizedEmail,   // ✅ use trimmed email
        subject: 'Your MINDTRX Assessment Results',
        html,
      });

      console.log('Email sent successfully:', info.messageId);
      messageId = info.messageId;
    }

    // Create / update OneSignal user linked to this email (also using normalized email)
    await createOneSignalUserFromEmail(normalizedEmail, {
      imii_signup_source: 'mindtrx_quiz',
      imii_email_context: 'assessment_results',
      imii_quadrant: quadrant,
      imii_position: position,
      imii_results_url: fullReportUrl,
      imii_report_code: reportCode,
    });

    return res.status(200).json({
      success: true,
      messageId,
      emailDisabled: SMTP_MAIL_DISABLED,
    });
  } catch (error: any) {
    console.error('Error sending email:', error);
    return res.status(500).json({
      error: 'Failed to send email',
      details: error.message,
    });
  }
}
