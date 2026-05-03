/**
 * Site-wide constants — single source of truth for contact details,
 * social handles, and any other brand configuration.
 *
 * ⚠️  Update these values before deploying to production.
 */

export const SITE = {
  name: "Ananya — The House of Sarees",
  tagline: "Where silk remembers its soul.",
  founded: "1987",
  city: "Varanasi",

  /* Contact */
  whatsappNumber: "919876543210",             // E.164 without leading +
  whatsappDisplay: "+91 98765 43210",
  phone: "+91 98765 43210",
  email: "hello@ananyasarees.com",
  address: "Varanasi, Uttar Pradesh, India",
  hoursIST: "Mon–Sat, 10 am – 7 pm IST",

  /* Social */
  instagram: "https://www.instagram.com/ananyasarees",
  pinterest: "https://www.pinterest.com/ananyasarees",

  /* Shipping */
  shipping: "Pan-India delivery · International on request",
} as const;

/** Build a WhatsApp deep-link with a pre-filled message. */
export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Build a customer enquiry WhatsApp link for a specific saree. */
export function sareeWhatsAppLink(sareeName: string): string {
  return buildWhatsAppLink(
    `Hi, I'm interested in the ${sareeName}. Could you share more details and availability?`,
  );
}
