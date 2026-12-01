const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(
  /\D/g,
  "",
);

/**
 * Formats a `55DDDNUMERO` string for display, e.g. `(88) 98849-0721`.
 * Returns an empty string when the value is missing or unexpected.
 */
function formatWhatsAppNumber(number: string): string {
  if (number.startsWith("55") && number.length === 13) {
    return `(${number.slice(2, 4)}) ${number.slice(4, 9)}-${number.slice(9)}`;
  }

  if (number.startsWith("55") && number.length === 12) {
    return `(${number.slice(2, 4)}) ${number.slice(4, 8)}-${number.slice(8)}`;
  }

  return number;
}

// TODO: replace with the real domain before deploy.
const siteUrl = "https://moreirasbeauty.com.br";

export const siteConfig = {
  name: "Estúdio Moreira'S Beauty",
  shortName: "Moreira'S Beauty",
  monogram: "MB",
  tagline: "Maquiagem e penteado para os seus momentos mais importantes.",
  description:
    "Maquiagem e penteado para noivas, madrinhas, formaturas e festas em Coreaú-CE. Estúdio próprio e atendimento a domicílio.",
  url: siteUrl,
  location: {
    city: "Coreaú",
    state: "CE",
    label: "Coreaú - CE",
    region: "Coreaú, Ceará",
  },
  whatsapp: {
    number: whatsappNumber,
    display: formatWhatsAppNumber(whatsappNumber),
  },
  instagram: {
    handle: "@moreira.sbeauty",
    url: "https://www.instagram.com/moreira.sbeauty/",
  },
  professionals: ["Andreza Moreira", "Ananda F. Moreira"],
  attendance: {
    studio: "Estúdio em Coreaú-CE",
    home: "Atendimento a domicílio",
  },
  paymentMethods: ["Pix", "Dinheiro", "Cartão"],
} as const;

export type SiteConfig = typeof siteConfig;
