export interface Service {
  slug: string;
  title: string;
  description: string;
}

// TODO: preencher com os serviços reais do estúdio (tarefa de Serviços/Preços).
export const services: Service[] = [];

export interface PriceItem {
  service: string;
  from: string;
  note?: string;
}

// TODO: substituir por dado real — todos os preços são mockados.
export const prices: PriceItem[] = [];
