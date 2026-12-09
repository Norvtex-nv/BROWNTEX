const FROM = 'HSBC Belgium <contact@hsbcbel.com>';
const REPLY = 'contact@hsbcbel.com';
const esc = t => String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (p === '/api/email') {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
        'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type'
      }});
      if (req.method === 'GET') return json({ ok: true, configured: !!env.RESEND_KEY });
      if (req.method === 'POST') return send(req, env);
      return json({ error: 'Method not allowed' }, 405);
    }
    return env.ASSETS.fetch(req);
  }
};

async function send(request, env) {
  if (!env.RESEND_KEY) return json({ error: 'RESEND_KEY is not set' }, 500);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad JSON' }, 400); }

  const kind = String(body.kind || '');
  const to = String(body.to || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(to)) return json({ error: 'Bad address' }, 400);

  const name = String(body.name || 'Customer').slice(0, 80);
  const cust = String(body.cust || '—').slice(0, 20);
  const code = String(body.code || '').replace(/\D/g, '').slice(0, 6);

  let subject, html, text;

  if (kind === 'welcome') {
    subject = 'Your HSBC Belgium account is open';
    text = `Hello ${name},\n\nYour account is open. Customer number ${cust}.\n\nYour euro current account and dollar savings are ready to use at www.hsbcbel.com\n\nHSBC Bank plc — Belgium branch, Avenue Louise 149, 1050 Brussels.`;
    html = shell(`
      <h1 style="margin:0 0 12px;font:600 20px/1.3 Arial,sans-serif;color:#111">Welcome, ${esc(name)}</h1>
      <p style="margin:0 0 14px;font:14px/1.6 Arial,sans-serif;color:#333">Your account is open and ready to use. Your euro current account and dollar savings are both live.</p>
      <table style="border-collapse:collapse;margin:0 0 18px;font:13px/1.5 Arial,sans-serif">
        <tr><td style="padding:6px 14px 6px 0;color:#6b7280">Customer number</td><td style="padding:6px 0;font-weight:600;color:#111">${esc(cust)}</td></tr>
      </table>
      <a href="https://www.hsbcbel.com" style="display:inline-block;background:#DB0011;color:#fff;text-decoration:none;padding:11px 18px;font:600 13px Arial,sans-serif">Log on</a>
      <p style="margin:18px 0 0;font:12px/1.6 Arial,sans-serif;color:#6b7280">Payments are free by SEPA in the euro area. Dollar transfers go out by ACH.</p>
    `);
  } else if (kind === 'login') {
    if (!code) return json({ error: 'Missing code' }, 400);
    subject = `${code} is your HSBC Belgium log on code`;
    text = `Your log on code is ${code}.\n\nEnter it at www.hsbcbel.com to finish signing in.`;
    html = shell(`
      <h1 style="margin:0 0 12px;font:600 20px/1.3 Arial,sans-serif;color:#111">Log on code</h1>
      <p style="margin:0 0 16px;font:14px/1.6 Arial,sans-serif;color:#333">Enter this code to finish signing in. It expires in 5 minutes.</p>
      <div style="font:600 32px/1 Arial,sans-serif;letter-spacing:8px;background:#f3f4f6;border-left:3px solid #DB0011;padding:16px 18px;margin:0 0 16px">${esc(code)}</div>
      <p style="margin:0;font:12px/1.6 Arial,sans-serif;color:#6b7280">If you did not try to log on, someone may have your password. Change it.</p>
    `);
  } else if (kind === 'reset') {
    if (!code) return json({ error: 'Missing code' }, 400);
    subject = `${code} is your HSBC Belgium code`;
    text = `Your password reset code is ${code}.\n\nEnter it at www.hsbcbel.com. If you did not ask for this, ignore this email.`;
    html = shell(`
      <h1 style="margin:0 0 12px;font:600 20px/1.3 Arial,sans-serif;color:#111">Reset your password</h1>
      <p style="margin:0 0 16px;font:14px/1.6 Arial,sans-serif;color:#333">Enter this code on the log on screen to choose a new password.</p>
      <div style="font:600 32px/1 Arial,sans-serif;letter-spacing:8px;background:#f3f4f6;border-left:3px solid #DB0011;padding:16px 18px;margin:0 0 16px">${esc(code)}</div>
      <p style="margin:0;font:12px/1.6 Arial,sans-serif;color:#6b7280">If you did not ask for this, you can ignore this email.</p>
    `);
  } else {
    return json({ error: 'Unknown kind' }, 400);
  }

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: REPLY, subject, html, text })
  });

  if (!r.ok) return json({ error: 'Send failed', detail: (await r.text()).slice(0, 300) }, 502);
  return json({ ok: true });
}

function shell(inner) {
  return `<!doctype html><html><body style="margin:0;background:#f2f3f5;padding:24px">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e3e5e8">
    <div style="background:#DB0011;padding:16px 22px;color:#fff;font:600 15px Arial,sans-serif;letter-spacing:.08em">HSBC</div>
    <div style="padding:24px 22px">${inner}</div>
    <div style="padding:14px 22px;border-top:1px solid #e3e5e8;font:11px/1.7 Arial,sans-serif;color:#8a8a8a">
      HSBC Bank plc — Belgium branch, Avenue Louise 149, 1050 Brussels.<br>This is a demonstration site. Reply to this mail to reach us.
    </div>
  </div></body></html>`;
}
