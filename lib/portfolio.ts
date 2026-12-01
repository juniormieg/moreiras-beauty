export type PortfolioCategory =
  | "noivas"
  | "madrinhas"
  | "formatura"
  | "penteados"
  | "infantil"
  | "social";

export interface PortfolioCategoryOption {
  value: PortfolioCategory;
  label: string;
}

export const portfolioCategories: PortfolioCategoryOption[] = [
  { value: "noivas", label: "Noivas" },
  { value: "madrinhas", label: "Madrinhas" },
  { value: "formatura", label: "Formatura" },
  { value: "penteados", label: "Penteados" },
  { value: "infantil", label: "Infantil" },
  { value: "social", label: "Social" },
];

export interface PortfolioItem {
  src: string;
  category: PortfolioCategory;
  alt: string;
}

// TODO: substituir por fotos reais (e ajustar os `alt`) quando o material do estúdio estiver disponível.
// Os placeholders são SVGs 4:5 em public/portfolio; trocar exige editar apenas este arquivo e a pasta.
export const portfolio: PortfolioItem[] = [
  {
    src: "/portfolio/noivas-01.svg",
    category: "noivas",
    alt: "Noiva com maquiagem suave e penteado preso",
  },
  {
    src: "/portfolio/noivas-02.svg",
    category: "noivas",
    alt: "Noiva com véu e maquiagem iluminada",
  },
  {
    src: "/portfolio/madrinhas-01.svg",
    category: "madrinhas",
    alt: "Madrinha com maquiagem em tons de cobre e penteado preso",
  },
  {
    src: "/portfolio/madrinhas-02.svg",
    category: "madrinhas",
    alt: "Madrinha com penteado em ondas e maquiagem natural",
  },
  {
    src: "/portfolio/formatura-01.svg",
    category: "formatura",
    alt: "Produção de formatura com olhos marcados e cabelo preso",
  },
  {
    src: "/portfolio/formatura-02.svg",
    category: "formatura",
    alt: "Formanda com maquiagem iluminada e penteado semi-preso",
  },
  {
    src: "/portfolio/penteados-01.svg",
    category: "penteados",
    alt: "Penteado preso com ondas e acabamento natural",
  },
  {
    src: "/portfolio/penteados-02.svg",
    category: "penteados",
    alt: "Penteado semi-preso com cachos definidos",
  },
  {
    src: "/portfolio/infantil-01.svg",
    category: "infantil",
    alt: "Maquiagem leve e penteado para criança",
  },
  {
    src: "/portfolio/infantil-02.svg",
    category: "infantil",
    alt: "Penteado infantil com trança e detalhe em fita",
  },
  {
    src: "/portfolio/social-01.svg",
    category: "social",
    alt: "Maquiagem social com pele iluminada",
  },
  {
    src: "/portfolio/social-02.svg",
    category: "social",
    alt: "Produção social para festa com penteado solto",
  },
];
