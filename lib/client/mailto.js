// The site has no email service, so forms open the visitor's own email app
// with the message filled in. Nothing is sent until they press Send there.
export const SITE_EMAIL = "m.amanullah0830@gmail.com";

export function mailtoLink({ subject, body }) {
  const params = new URLSearchParams({ subject, body }).toString().replace(/\+/g, "%20");
  return `mailto:${SITE_EMAIL}?${params}`;
}
