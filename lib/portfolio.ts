export type PortfolioCategory =
  | "noivas"
  | "madrinhas"
  | "formatura"
  | "penteados"
  | "waves"
  | "infantil";

export interface PortfolioCategoryOption {
  value: PortfolioCategory;
  label: string;
}

export const portfolioCategories: PortfolioCategoryOption[] = [
  { value: "noivas", label: "Noivas" },
  { value: "madrinhas", label: "Madrinhas" },
  { value: "formatura", label: "Formatura" },
  { value: "penteados", label: "Penteados" },
  { value: "waves", label: "Waves" },
  { value: "infantil", label: "Infantil" },
];

export interface PortfolioItem {
  src: string;
  category: PortfolioCategory;
  alt: string;
}

// Foto de destaque do hero.
export const heroImage: PortfolioItem = {
  src: "/portfolio/noivas-01.jpeg",
  category: "noivas",
  alt: "Noiva com ondas laterais, maquiagem iluminada e acessório de pérolas",
};

// Fotos reais do estúdio. Trocar ou adicionar fotos exige editar apenas este
// arquivo e a pasta public/portfolio.
export const portfolio: PortfolioItem[] = [
  {
    src: "/portfolio/noivas-01.jpeg",
    category: "noivas",
    alt: "Noiva com ondas laterais, maquiagem iluminada e acessório de pérolas",
  },
  {
    src: "/portfolio/noivas-02.jpeg",
    category: "noivas",
    alt: "Noiva com penteado preso, acessório de cristais e maquiagem suave",
  },
  {
    src: "/portfolio/madrinhas-01.jpg",
    category: "madrinhas",
    alt: "Madrinha com penteado preso, mechas loiras e maquiagem iluminada",
  },
  {
    src: "/portfolio/madrinhas-02.jpeg",
    category: "madrinhas",
    alt: "Madrinha com cachos definidos, batom vermelho e vestido vermelho",
  },
  {
    src: "/portfolio/formatura-01.jpeg",
    category: "formatura",
    alt: "Formanda com maquiagem iluminada e cabelo em ondas laterais",
  },
  {
    src: "/portfolio/formatura-02.jpeg",
    category: "formatura",
    alt: "Formanda com beca e capelo, maquiagem com brilho e cabelo solto",
  },
  {
    src: "/portfolio/penteados-01.jpg",
    category: "penteados",
    alt: "Penteado preso baixo com coque ondulado e mecha solta no rosto",
  },
  {
    src: "/portfolio/penteados-02.jpg",
    category: "penteados",
    alt: "Coque trançado com acabamento brilhante visto de costas",
  },
  {
    src: "/portfolio/waves-01.jpeg",
    category: "waves",
    alt: "Cabelo longo em ondas modeladas com maquiagem marcante",
  },
  {
    src: "/portfolio/waves-02.jpeg",
    category: "waves",
    alt: "Ondas longas em tom mel e maquiagem com olhos marcados",
  },
  {
    src: "/portfolio/infantil-01.jpg",
    category: "infantil",
    alt: "Criança com maquiagem leve e trança lateral finalizada com cachos",
  },
  {
    src: "/portfolio/infantil-02.jpg",
    category: "infantil",
    alt: "Criança com cabelo em ondas e maquiagem delicada",
  },
];
