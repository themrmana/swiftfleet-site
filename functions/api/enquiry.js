/**
 * POST /api/enquiry
 *
 * Cloudflare Pages Function that takes the contact form and emails it on via
 * Resend. Nothing here runs until you deploy to Cloudflare Pages AND set the
 * environment variables below, so the file is inert in the meantime.
 *
 * Before this works:
 *   1. Deploy this folder to Cloudflare Pages. Functions are picked up from
 *      /functions automatically, no build step and no config.
 *   2. Verify swiftfleet.ca in Resend and complete the DKIM records.
 *   3. In the Pages project: Settings, Variables and Secrets, add
 *        RESEND_API_KEY   your Resend key, marked as a secret
 *        ENQUIRY_TO       the mailbox that should receive enquiries
 *        ENQUIRY_FROM     e.g. site@swiftfleet.ca, on a domain verified in Resend
 *   4. In contact.html set action="/api/enquiry".
 *
 * Design notes, because these are the failure modes that lose real enquiries:
 *   - A failed send never redirects to the thank you page. Silently telling
 *     someone their list arrived when it did not is the worst outcome here.
 *   - The honeypot is drained quietly. Bots get a normal looking success.
 *   - Missing configuration returns a message a customer can act on, with the
 *     email address in it, rather than a stack trace.
 */

const FIELDS = [
  ["name", "Name"],
  ["company", "Company"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["country", "Country"],
  ["location", "Location"],
  ["unit_count", "Units"],
  ["lease_status", "Lease or lienholder"],
  ["list", "The list"],
];

const MAX_FIELD = 20000;

function textResponse(body, status) {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function seeOther(request, path) {
  return new Response(null, {
    status: 303,
    headers: { Location: new URL(path, request.url).toString() },
  });
}

/** Keep header injection out of the Subject and Reply-To lines. */
function oneLine(value) {
  return String(value || "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
}

function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return textResponse("We could not read that submission. Please try again.", 400);
  }

  // Honeypot. Real people never see this field, so anything in it is a bot.
  // Give it the same response a person gets so it has nothing to learn.
  if (String(form.get("website") || "").trim() !== "") {
    return seeOther(request, "/thanks.html");
  }

  const fallback = env.ENQUIRY_TO || "our team";

  const missingConfig = ["RESEND_API_KEY", "ENQUIRY_TO", "ENQUIRY_FROM"]
    .filter((k) => !env[k]);

  if (missingConfig.length) {
    console.error("enquiry: missing config", missingConfig.join(", "));
    return textResponse(
      "This form is not finished being set up, and we would rather tell you than " +
        "lose your message. Please email your list to " + fallback + ".",
      503
    );
  }

  const values = {};
  for (const [key] of FIELDS) {
    values[key] = String(form.get(key) || "").slice(0, MAX_FIELD).trim();
  }

  if (!values.name || !values.company || !looksLikeEmail(values.email) || !values.location) {
    return textResponse(
      "Please go back and fill in your name, company, a valid email and where the units are.",
      400
    );
  }

  const body = FIELDS
    .map(([key, label]) => label + ":\n" + (values[key] || "(not given)"))
    .join("\n\n");

  let sent;
  try {
    sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.ENQUIRY_FROM,
        to: env.ENQUIRY_TO,
        reply_to: oneLine(values.email),
        subject: "New list from " + oneLine(values.company),
        text: body,
      }),
    });
  } catch (err) {
    console.error("enquiry: resend unreachable", err);
    sent = null;
  }

  // Never redirect to the thank you page unless the send actually succeeded.
  if (!sent || !sent.ok) {
    if (sent) console.error("enquiry: resend rejected", sent.status, await sent.text());
    return textResponse(
      "Sorry, we could not send that just now. Please email your list to " +
        fallback + " and we will pick it up from there.",
      502
    );
  }

  return seeOther(request, "/thanks.html");
}

/** A GET here is someone poking at the URL, not a customer. Send them home. */
export async function onRequestGet({ request }) {
  return seeOther(request, "/contact.html");
}
