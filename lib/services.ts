export type ServiceIconName =
  | "gem"
  | "sparkles"
  | "crown"
  | "church"
  | "waves"
  | "brush"
  | "party"
  | "baby";

export type ServiceGroup = "noivas" | "sociais" | "infantil";

export interface ServiceGroupDefinition {
  value: ServiceGroup;
  label: string;
  description: string;
}

export const serviceGroups: ServiceGroupDefinition[] = [
  {
    value: "noivas",
    label: "Noivas",
    description: "Produções para a noiva, madrinhas e família.",
  },
  {
    value: "sociais",
    label: "Sociais",
    description: "Maquiagem e cabelo para festas e formaturas.",
  },
  {
    value: "infantil",
    label: "Infantil",
    description: "Produção leve e confortável para crianças.",
  },
];

export interface ServicePricing {
  /** Fixed amount charged once (e.g. the bride). */
  baseCents: number;
  /** Amount charged per quantity unit (e.g. each madrinha). */
  perUnitCents: number;
}

export interface Service {
  slug: string;
  title: string;
  /** Short copy used on the services cards. */
  shortDescription: string;
  /** Full copy shown while choosing services in the booking form. */
  description: string;
  /** Groups the service in the booking picker. */
  group: ServiceGroup;
  priceCents: number;
  /** `true` when the price is a starting point and can change. */
  priceFrom: boolean;
  /** Overrides the line total when the price is not a simple multiplication. */
  pricing?: ServicePricing;
  /** Clarifies what the quantity control counts, e.g. `madrinhas`. */
  quantityLabel?: string;
  icon: ServiceIconName;
}

// TODO: revisar os textos e confirmar os valores oficiais com a profissional.
// TODO: confirmar a duração média do atendimento da noiva civil.
export const services: Service[] = [
  {
    slug: "noiva-civil",
    title: "Noiva civil",
    shortDescription: "Maquiagem e penteado para a cerimônia civil.",
    description:
      "Maquiagem profissional realizada com produtos importados e de alta qualidade. Penteado personalizado, harmonizado com o seu estilo e a proposta da cerimônia. Maquiagem com durabilidade de mais de 12 horas, proporcionando segurança e um acabamento impecável ao longo de toda a celebração.",
    priceCents: 15000,
    priceFrom: false,
    group: "noivas",
    icon: "gem",
  },
  {
    slug: "madrinhas",
    title: "Madrinhas",
    shortDescription: "Produção completa para madrinhas, com coffee break.",
    description:
      "Maquiagem profissional realizada com produtos de alta qualidade. Penteado personalizado, harmonizado com o estilo e a proposta da cerimônia. Atendimento com duração média de 1h por madrinha. Maquiagem com durabilidade de mais de 12 horas, proporcionando segurança e um acabamento impecável ao longo de toda a celebração. Inclui coffee break.",
    priceCents: 7000,
    priceFrom: true,
    group: "noivas",
    icon: "sparkles",
  },
  {
    slug: "pacote-noiva-madrinhas",
    title: "Pacote noiva e madrinhas",
    shortDescription: "Noiva e madrinhas com produção completa e coffee break.",
    description:
      "Maquiagem profissional realizada com produtos importados e de alta qualidade. Penteado personalizado, harmonizado com o estilo e a proposta da cerimônia. Atendimento com duração média de 2h. Maquiagem com durabilidade de até 24 horas, proporcionando segurança e um acabamento impecável ao longo de toda a celebração. Inclui a produção das madrinhas (escolha a quantidade no seletor) com todos os procedimentos sociais para a cerimônia. Inclui coffee break.",
    priceCents: 38000,
    priceFrom: true,
    // R$ 250,00 da noiva + R$ 130,00 por madrinha (por isso "a partir de 380").
    pricing: { baseCents: 25000, perUnitCents: 13000 },
    quantityLabel: "madrinhas",
    group: "noivas",
    icon: "crown",
  },
  {
    slug: "pacote-noiva-mae",
    title: "Pacote noiva e mãe da noiva",
    shortDescription: "Noiva e mãe da noiva, com produção completa e coffee break.",
    description:
      "Maquiagem profissional realizada com produtos importados e de alta qualidade. Penteado personalizado, harmonizado com o estilo e a proposta da cerimônia. Atendimento com duração média de 2h. Maquiagem com durabilidade de até 24 horas, proporcionando segurança e um acabamento impecável ao longo de toda a celebração. Inclui a produção da mãe da noiva com todos os procedimentos sociais para a cerimônia. Inclui coffee break.",
    priceCents: 38000,
    priceFrom: false,
    group: "noivas",
    icon: "crown",
  },
  {
    slug: "pacote-noiva-religioso",
    title: "Pacote noiva religioso",
    shortDescription: "Produção completa para a cerimônia religiosa.",
    description:
      "Maquiagem profissional realizada com produtos importados e de alta qualidade. Penteado personalizado, harmonizado com o estilo e a proposta da cerimônia. Atendimento com duração média de 2h. Maquiagem com durabilidade de até 24 horas, proporcionando segurança e um acabamento impecável ao longo de toda a celebração. Inclui coffee break.",
    priceCents: 25000,
    priceFrom: false,
    group: "noivas",
    icon: "church",
  },
  {
    // TODO: substituir pela descrição oficial do serviço.
    slug: "make-waves",
    title: "Make + waves",
    shortDescription: "Maquiagem com ondas modeladas no cabelo.",
    description:
      "Maquiagem profissional com ondas modeladas no cabelo, para um acabamento elegante que acompanha a celebração do começo ao fim.",
    priceCents: 11000,
    priceFrom: false,
    group: "sociais",
    icon: "waves",
  },
  {
    // TODO: substituir pela descrição oficial do serviço.
    slug: "make-escova-prancha",
    title: "Make + escova ou prancha",
    shortDescription: "Maquiagem com escova ou prancha.",
    description:
      "Maquiagem profissional com escova ou prancha para finalizar o cabelo do jeito que você preferir, com acabamento natural e duradouro.",
    priceCents: 10000,
    priceFrom: false,
    group: "sociais",
    icon: "brush",
  },
  {
    // TODO: substituir pela descrição oficial do serviço.
    slug: "make-penteado-social",
    title: "Make + penteado social",
    shortDescription: "Maquiagem e penteado para festas e formaturas.",
    description:
      "Maquiagem profissional e penteado social para festas, formaturas e eventos, pensados para valorizar o seu estilo e durar a noite inteira.",
    priceCents: 13000,
    priceFrom: false,
    group: "sociais",
    icon: "party",
  },
  {
    // TODO: substituir pela descrição oficial do serviço.
    slug: "make-penteado-infantil",
    title: "Make + penteado infantil",
    shortDescription: "Maquiagem leve e penteado para crianças.",
    description:
      "Maquiagem leve e penteado delicado para crianças em festas e ocasiões especiais, com produtos adequados e acabamento confortável.",
    priceCents: 7000,
    priceFrom: false,
    group: "infantil",
    icon: "baby",
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export function getServicesByGroup(group: ServiceGroup): Service[] {
  return services.filter((service) => service.group === group);
}

export interface PriceItem {
  service: string;
  from: string;
  note?: string;
}

// TODO: substituir por dado real — a tabela de preços será montada na tarefa de Preços.
export const prices: PriceItem[] = [];
