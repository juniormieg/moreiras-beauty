# Estúdio Moreira'S Beauty

Site vitrine de uma página para o **Estúdio Moreira'S Beauty**, estúdio de maquiagem e penteado para eventos em **Coreaú-CE**, com atendimento a domicílio. O visitante conhece os serviços, navega pelo portfólio e monta um pedido de agendamento que é enviado organizado para o WhatsApp do estúdio.

Não há backend: o site é estático/SSG e os dados do formulário não passam por nenhum servidor.

> **Status atual:** a página publicada tem Hero, Serviços, Portfólio, Atendimento e Agendamento. As seções de Preços, Sobre, Depoimentos e Rodapé já têm arquivos em `components/sections/`, mas ainda não estão montadas em `app/page.tsx`.

## Prints

> **TODO:** inserir os prints reais antes de publicar.

| Desktop (1440px) | Celular (390px) |
| --- | --- |
| `docs/prints/desktop.png` <!-- TODO: adicionar print desktop --> | `docs/prints/mobile.png` <!-- TODO: adicionar print mobile --> |

Sugestão de capturas: página inicial no topo e formulário de agendamento preenchido.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router) + TypeScript estrito
- [Tailwind CSS 4](https://tailwindcss.com/) com configuração CSS-first (`@theme` em `app/globals.css`)
- [shadcn/ui](https://ui.shadcn.com/) + [Lucide React](https://lucide.dev/)
- [react-hook-form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- [date-fns](https://date-fns.org/) e [react-day-picker](https://daypicker.dev/)
- [Vitest](https://vitest.dev/) para testes unitários
- Deploy na [Vercel](https://vercel.com/)

## Funcionalidades

- Hero com carrossel automático de fotos em moldura de arco e chamada para o WhatsApp.
- Cards de serviços com botão que já inicia o agendamento com o serviço escolhido.
- Portfólio com filtro por categoria, grid responsivo e lightbox com navegação por teclado.
- Atendimento com estúdio climatizado em Coreaú-CE, atendimento a domicílio, marcas de produtos profissionais e formas de pagamento.
- Header fixo com blur ao rolar, revelação suave das seções e micro-interações nos cards e botões.
- Agendamento em três etapas, em um cartão único de wizard:
  1. escolha dos serviços por grupo (Noivas, Sociais e Infantil), com descrição curta, detalhes expansíveis e quantidades;
  2. dados do evento, local, data, horário e observações;
  3. revisão com total estimado e envio.
- Resumo em formato de comanda com subtotal, taxa de domicílio, total e a ação principal.
- No celular, barra inferior com total e ação, além de uma comanda expansível em bottom sheet.
- Validação em pt-BR, bloqueio de datas passadas e endereço obrigatório apenas para atendimento a domicílio.
- Cálculo de total estimado, incluindo taxa de deslocamento para atendimento em domicílio.
- Envio da mensagem formatada via `https://wa.me/...` em nova aba, sem armazenar dados.
- Botão flutuante de WhatsApp e navegação acessível por teclado.
- SEO local: metadata em pt-BR, canonical, Open Graph/Twitter, JSON-LD `BeautySalon`, sitemap, robots e ícones gerados.
- Formulário carregado sob demanda (code splitting) para reduzir o JavaScript inicial.

## Como rodar localmente

Pré-requisitos: **Node.js 20.9 ou superior** e npm.

```bash
npm install
```

Crie o arquivo de variáveis locais a partir do exemplo:

```powershell
# PowerShell (Windows)
Copy-Item .env.example .env.local
```

```bash
# macOS/Linux
cp .env.example .env.local
```

Preencha o número de WhatsApp em `.env.local` e inicie o servidor:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Para testar o build de produção localmente:

```bash
npm run build
npm run start
```

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Serve o build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sem emitir arquivos |
| `npm test` | Testes unitários com Vitest |

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e ajuste os valores. As duas variáveis são públicas (vão para o navegador); não coloque segredos nelas.

| Variável | Exemplo | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `55DDDNUMERO` | WhatsApp do estúdio no formato `55DDDNUMERO`, apenas dígitos. Usado nos links, no texto exibido e no JSON-LD. |
| `NEXT_PUBLIC_SITE_URL` | `https://seudominio.com.br` | URL pública do site, com protocolo e sem barra no final. Usada em canonical, Open Graph, sitemap e JSON-LD. Se ausente, o código usa `https://moreirasbeauty.com.br`. |

Observações:

- `.env.local` está no `.gitignore` (regra `.env*`, com exceção de `.env.example`) e não deve ser commitado.
- Variáveis `NEXT_PUBLIC_*` são embutidas no build. Depois de alterá-las na Vercel, é preciso fazer um novo deploy.

## Estrutura de pastas

```text
app/
  layout.tsx              # fontes, metadata, JSON-LD e estrutura global
  page.tsx                # composição das seções
  globals.css             # Tailwind 4 + tokens de cor em @theme
  icon.tsx                # ícone/favicon gerado
  opengraph-image.tsx     # imagem de compartilhamento
  sitemap.ts / robots.ts  # SEO
components/
  sections/               # Hero, Services, Portfolio, Booking e seções futuras
  ui/                     # componentes shadcn/ui
  site-header.tsx
  whatsapp-button.tsx
  booking-context.tsx     # serviço escolhido no card, compartilhado com o formulário
lib/
  site-config.ts          # dados do estúdio (fonte única)
  portfolio.ts            # fotos, categorias e alt text
  services.ts             # serviços e preços
  testimonials.ts         # depoimentos (vazio por enquanto)
  booking-schema.ts       # validação Zod
  booking-total.ts        # cálculo do total e taxa de domicílio
  whatsapp.ts             # montagem da mensagem e URL do WhatsApp
  format.ts               # formatação de telefone e preço
public/
  brand/                  # logo oficial (mark e lockup completo)
  portfolio/              # fotos do portfólio
```

## Como atualizar o conteúdo

### Dados do estúdio

Edite `lib/site-config.ts`. Ele concentra nome, nome curto, logo, frase de destaque, descrição, cidade/estado, Instagram, profissionais, formatos de atendimento e formas de pagamento.

O número de WhatsApp **não** fica no arquivo: ele vem de `NEXT_PUBLIC_WHATSAPP_NUMBER`. A URL pública vem de `NEXT_PUBLIC_SITE_URL`, com fallback definido no mesmo arquivo.

### Logo

A logo oficial fica em `public/brand/`:

- `logo-mark.png`: monograma usado no cabeçalho, no hero, na página 404 e nos ícones;
- `logo-full.png`: lockup completo usado na imagem de compartilhamento.

Os dois arquivos foram recortados de `public/portfolio/logoOficial.jpeg`, que permanece como original. Para trocar a logo, substitua os dois PNGs mantendo os nomes ou atualize os caminhos em `siteConfig.brand`.

### Fotos

1. Coloque as imagens em `public/portfolio/` (de preferência em proporção **4:5**, com boa compressão).
2. Atualize `lib/portfolio.ts`:
   - o array `portfolio` com `src`, `category` e um `alt` descritivo; ele alimenta tanto o carrossel do hero quanto a grade do portfólio;
   - `heroImage` para a imagem usada no JSON-LD;
   - `portfolioCategories` se criar ou renomear categorias.
3. Remova da pasta e do array as fotos que não serão mais usadas.

O carrossel do hero percorre todas as fotos do array `portfolio` em sequência, com transição automática. As imagens são servidas com `next/image`, então tamanhos e formatos são otimizados automaticamente.

### Preços e serviços

Edite `lib/services.ts`:

- `priceCents` é o valor em **centavos** (`15000` = R$ 150,00);
- `priceFrom: true` mostra o valor como "a partir de";
- `pricing` permite preço base + valor por unidade (usado no pacote noiva + madrinhas);
- `quantityLabel` define o nome da quantidade exibida;
- `title`, `shortDescription` e `description` são os textos dos cards e do formulário;
- `icon` deve ser um dos nomes de `ServiceIconName`.

A taxa de atendimento a domicílio fica em `HOME_VISIT_FEE_CENTS`, em `lib/booking-total.ts`. O array `prices` em `lib/services.ts` ainda está vazio; a seção de Preços será montada em uma tarefa futura.

### Depoimentos, Sobre e Rodapé

- Depoimentos: preencha `lib/testimonials.ts` e implemente `components/sections/testimonials.tsx`.
- Sobre: implemente `components/sections/about.tsx`.
- Atendimento: implementado em `components/sections/attendance.tsx`; produtos e formas de pagamento vêm de `lib/site-config.ts`. Falta a foto real do estúdio.
- Rodapé: implemente `components/sections/footer.tsx` com Instagram, WhatsApp e cidade.

## Checklist de publicação na Vercel

- [ ] Criar o repositório no GitHub e enviar o projeto (sem `.env.local`).
- [ ] Importar o repositório na Vercel e selecionar o preset **Next.js**.
- [ ] Confirmar: install `npm install`, build `npm run build`, output padrão do Next.js.
- [ ] Cadastrar `NEXT_PUBLIC_WHATSAPP_NUMBER` e `NEXT_PUBLIC_SITE_URL` em **Production**, **Preview** e **Development**.
- [ ] Usar o número real da dona em `NEXT_PUBLIC_WHATSAPP_NUMBER` (`55DDDNUMERO`, só dígitos).
- [ ] Confirmar o domínio final e atualizar `NEXT_PUBLIC_SITE_URL` antes do deploy.
- [ ] Fazer o deploy e abrir a URL de produção.
- [ ] Conferir os logs do build e o preview de compartilhamento do link.

## Checklist pós-deploy no celular

- [ ] Abrir o link da bio do Instagram em um celular real.
- [ ] Testar o formulário do início ao fim e confirmar que o WhatsApp abre com a mensagem e o número corretos.
- [ ] Testar atendimento no estúdio e a domicílio (endereço obrigatório e taxa de deslocamento).
- [ ] Testar o filtro do portfólio e o lightbox (abrir, fechar e navegar).
- [ ] Compartilhar o link no WhatsApp e conferir título, descrição e imagem de preview.
- [ ] Verificar se não há rolagem horizontal em 360px e 390px.
- [ ] Confirmar que o botão flutuante do WhatsApp não cobre o botão de enviar do formulário.
- [ ] Conferir favicon, página 404, `sitemap.xml` e `robots.txt`.

## Dados ainda mockados ou pendentes

| Item | Situação | Arquivo |
| --- | --- | --- |
| Número de WhatsApp | Valor de teste em `.env.local`; trocar pelo número da dona e configurar na Vercel | `.env.local` (não versionado) e variáveis da Vercel |
| Preços dos serviços | Valores mockados, com `TODO` para revisão | `lib/services.ts` |
| Taxa de domicílio | Valor mockado | `lib/booking-total.ts` |
| Tabela de preços | Array vazio e seção ainda não implementada | `lib/services.ts` e `components/sections/prices.tsx` |
| Textos de Sobre | Seção ainda não implementada | `components/sections/about.tsx` |
| Depoimentos | Array vazio e seção ainda não implementada | `lib/testimonials.ts` e `components/sections/testimonials.tsx` |
| Atendimento | Seção implementada; a imagem do estúdio é uma composição com a logo até existir foto real, e as marcas de produto precisam de confirmação de grafia | `components/sections/attendance.tsx` e `lib/site-config.ts` |
| Rodapé | Ainda não implementado | `components/sections/footer.tsx` |
| Fotos | 12 fotos reais já estão em uso; restam SVGs antigos não referenciados | `public/portfolio/` e `lib/portfolio.ts` |
| Descrições de alguns serviços | Marcadas com `TODO` para confirmar o texto oficial | `lib/services.ts` |
| Domínio do site | Fallback precisa ser confirmado | `lib/site-config.ts` e `NEXT_PUBLIC_SITE_URL` |

## Licença

Uso restrito. Veja [LICENSE](./LICENSE).
