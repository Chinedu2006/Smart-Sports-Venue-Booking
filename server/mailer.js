const BREVO_EMAIL_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

export const formatHour12 = (hour) => {
  const hourOfDay = ((Number(hour) % 24) + 24) % 24;
  const period = hourOfDay < 12 ? 'AM' : 'PM';
  return `${hourOfDay % 12 || 12}:00 ${period}`;
};

export const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);

export async function sendBrevoEmail({ to, subject, html, text }) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.MAIL_FROM_EMAIL;
  if (!apiKey || !senderEmail) {
    console.warn('[mailer] Email skipped: configure BREVO_API_KEY and MAIL_FROM_EMAIL.');
    return false;
  }

  const recipients = [...new Set((Array.isArray(to) ? to : [to]).filter(Boolean))];
  if (!recipients.length) return false;

  try {
    const response = await fetch(BREVO_EMAIL_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: process.env.MAIL_FROM_NAME || 'Franco Sports',
          email: senderEmail,
        },
        to: recipients.map((email) => ({ email })),
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!response.ok) {
      console.warn(`[mailer] Brevo email request failed with status ${response.status}.`);
      return false;
    }

    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown network error';
    console.warn(`[mailer] Brevo email request failed: ${message}`);
    return false;
  }
}
