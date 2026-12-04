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

// Configurable per environment. `NEXT_PUBLIC_SITE_URL` must include the
// protocol, e.g. `https://moreirasbeauty.com.br`.
// TODO: confirm the real domain before the final deploy.
const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
const siteUrl = (rawSiteUrl || "https://moreirasbeauty.com.br").replace(
  /\/+$/,
  "",
);

export const siteConfig = {
  name: "Estúdio Moreira'S Beauty",
  shortName: "Moreira'S Beauty",
  brand: {
    mark: {
      src: "/brand/logo-mark.png",
      width: 263,
      height: 255,
    },
    full: {
      src: "/brand/logo-full.png",
      width: 548,
      height: 391,
    },
  },
  tagline: "Maquiagem e penteado para os seus momentos mais importantes.",
  seoTitle: "Maquiagem e penteado para eventos em Coreaú-CE",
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
  /** Professional product lines used in the studio. */
  // TODO: confirmar a grafia oficial de cada marca e a autorização de uso do nome.
  products: [
    "Rigolim",
    "Joaquim Professional",
    "RG Professional",
    "Cadiveu",
  ],
  paymentMethods: ["Pix", "Dinheiro", "Cartão"],
} as const;

export type SiteConfig = typeof siteConfig;
