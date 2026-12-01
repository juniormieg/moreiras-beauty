# AGENTS.md — Moreira'S Beauty (site vitrine + agendamento via WhatsApp)

## Projeto
Site de uma página (landing) para o **Estúdio Moreira'S Beauty** (maquiagem e penteado para eventos: noivas, madrinhas, formaturas, festas). Funciona como vitrine de trabalhos e capta pedidos de agendamento enviando os dados do cliente por **WhatsApp**.

- Estúdio fixo em **Coreaú-CE**, com **atendimento a domicílio**.
- Profissionais: Andreza Moreira e Ananda F. Moreira.
- Pagamento aceito: Pix, dinheiro e cartão.
- Instagram: @moreira.sbeauty
- **Não há backend.** Tudo é front-end estático/SSG. Não criar API routes, banco de dados nem autenticação.

## Stack (não trocar sem pedir)
- Next.js 16 (App Router) + TypeScript (strict)
- Tailwind CSS 4 (config CSS-first via `@theme` em `app/globals.css`, sem `tailwind.config.js`)
- shadcn/ui (só componentes necessários) + Lucide React (ícones)
- react-hook-form + zod (formulário)
- Deploy: Vercel
- Gerenciador de pacotes: o já inicializado no projeto (não misturar lockfiles)

## Idioma
- Todo texto visível ao usuário em **português do Brasil**.
- Código, nomes de variáveis e commits em inglês.

## Identidade visual
Logo: monograma "MB" em cobre sobre branco. Fotos feitas em estúdio com parede cinza e arco de LED dourado.

Tokens (definir em `@theme`, nunca usar hex solto nos componentes):
- `--color-background`: `#FAF7F4` (off-white)
- `--color-foreground`: `#2B2B2B` (chumbo)
- `--color-copper`: `#A8705A` (cobre; ajustar com conta-gotas na logo quando houver o arquivo)
- `--color-gold`: `#C9A227` (detalhe, usar com moderação)
- `--color-muted`: `#EFE8E1`

Fontes via `next/font/google`:
- Títulos: **Cormorant Garamond**
- Corpo: **Inter**

Estilo: elegante, limpo, muito espaço em branco, fotos como protagonistas. Detalhe de marca: **moldura em arco** (cantos superiores bem arredondados) inspirada no arco de LED, usada em fotos e no hero. Evitar visual genérico de template, gradientes chamativos e sombras pesadas.

## Estrutura de pastas
```
app/
  layout.tsx          # fontes, metadata, JSON-LD LocalBusiness
  page.tsx            # compõe as seções
  globals.css         # Tailwind + @theme
  sitemap.ts / robots.ts / opengraph-image.tsx
components/
  sections/           # Hero, Services, Portfolio, Prices, About, Testimonials, Booking, Footer
  ui/                 # shadcn
  whatsapp-button.tsx # botão flutuante
lib/
  site-config.ts      # ÚNICA fonte de dados do negócio (nome, cidade, whatsapp, instagram, etc.)
  portfolio.ts        # array de fotos { src, category, alt }
  services.ts         # serviços e preços
  testimonials.ts
  whatsapp.ts         # buildWhatsAppUrl(data)
  booking-schema.ts   # schema zod
public/
  portfolio/          # imagens (hoje placeholders)
```

## Regras de dados
- Nunca espalhar telefone, nome ou textos do negócio pelos componentes. Tudo vem de `lib/site-config.ts`.
- O número de WhatsApp vem de `NEXT_PUBLIC_WHATSAPP_NUMBER` (formato `55DDDNUMERO`, só dígitos). Valor de teste no `.env.example` e `.env.local`: `5588988490721`. **Trocar pelo número da dona antes do deploy final.**
- **Fotos e preços são mockados por enquanto.** Placeholders locais em `public/portfolio/` (SVGs simples em tons de cobre/cinza, proporção 4:5), referenciados só por `lib/portfolio.ts`. Trocar por fotos reais deve exigir editar apenas esse arquivo e a pasta.
- Preços e depoimentos mockados devem ter comentário `// TODO: substituir por dado real`.

## Formulário de agendamento (sem backend)
Campos: nome, telefone/WhatsApp, tipo de evento (noiva, madrinha, formatura, festa, outro), serviços (maquiagem, penteado, ambos), data do evento (bloquear datas passadas), horário desejado, local (estúdio ou domicílio), endereço/bairro (aparece só se domicílio), nº de pessoas, observações.

Fluxo:
1. Validar com react-hook-form + zod (mensagens de erro em pt-BR).
2. Montar mensagem de texto organizada em linhas (ex.: `*Novo pedido de agendamento*` seguido dos campos).
3. Abrir `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` em nova aba (`target="_blank"`, `rel="noopener noreferrer"`).
4. Mostrar tela de confirmação orientando a enviar a mensagem no WhatsApp.

Não armazenar nem enviar os dados a nenhum servidor.

## Seções da página (ordem)
1. Hero: logo, frase curta, botão "Agendar pelo WhatsApp", foto em moldura de arco
2. Serviços: cards (Noivas, Madrinhas, Formatura, Festas, Penteados, Infantil)
3. Portfólio: grid com filtro por categoria e lightbox
4. Tabela de preços: cards ou accordion, com "a partir de"
5. Atendimento: estúdio em Coreaú-CE e domicílio, formas de pagamento
6. Sobre: as duas profissionais
7. Depoimentos
8. Agendamento: o formulário
9. Rodapé: Instagram, WhatsApp, cidade

## Skills (usar quando indicado)
- `frontend-design`: ao criar ou redesenhar seções visuais (Hero, Serviços, Portfólio, Preços, Sobre). **Os tokens, fontes e o estilo definidos neste arquivo prevalecem** sobre qualquer sugestão da skill; usar a skill para refinar composição, tipografia e detalhes, sem trocar a identidade.
- `frontend-ui-engineering`: ao implementar componentes interativos (filtro, lightbox, formulário, botão flutuante): acessibilidade, responsividade e estados (hover, foco, erro, vazio).
- `web-design-guidelines`: ao **finalizar cada tarefa de UI**, revisar o código alterado com essa skill e corrigir os problemas encontrados.
- `Browser`: ao final de cada tarefa visual, abrir `http://localhost:3000`, verificar em viewport de celular (~390px) e desktop, e checar o console por erros.

## Responsividade (obrigatória em todas as seções)
- Construir **mobile-first**: estilos base para celular e `sm:`/`md:`/`lg:`/`xl:` para telas maiores.
- Testar sempre em **360px, 390px, 768px, 1024px e 1440px**.
- **Nenhum scroll horizontal** em nenhuma largura. Nada de larguras fixas em px que estourem a tela; usar `max-w-*`, `w-full`, `clamp()` e unidades relativas.
- Grids adaptáveis: portfólio com 2 colunas no celular, 3 no tablet e 4 no desktop (ajustar se ficar apertado); cards de serviços empilhados no celular.
- Alvos de toque com no mínimo 44x44px (botões, filtros, itens do formulário). Campos de formulário com fonte de pelo menos 16px, para o iOS não dar zoom.
- Tipografia fluida nos títulos (`clamp()` ou escala responsiva do Tailwind). Texto do corpo nunca abaixo de 16px no celular.
- Imagens com `next/image`, `sizes` correto e proporção fixa (`aspect-[4/5]`) para evitar salto de layout.
- Lightbox, menu e formulário devem funcionar em tela pequena (ocupar a tela toda no celular, respeitar safe-area).
- Botão flutuante do WhatsApp não pode cobrir conteúdo importante nem o botão de enviar do formulário.
- Ao fim de cada tarefa de UI, o Browser deve checar pelo menos 390px e 1440px antes de dar a tarefa como concluída.

## Qualidade
- **Mobile-first.** A maioria dos acessos vem do link da bio do Instagram no celular (ver seção Responsividade).
- Usar `next/image` com `sizes`, `alt` descritivo e `priority` só no hero.
- Server Components por padrão; `"use client"` apenas onde houver estado (filtro, lightbox, formulário).
- Acessibilidade: contraste AA, foco visível, `aria-label` em botões de ícone, navegação por teclado no lightbox.
- SEO local: `metadata` com cidade/região, Open Graph, `LocalBusiness` em JSON-LD, sitemap e robots.
- Performance: sem bibliotecas pesadas de animação. Transições simples em CSS.
- Sem `any`, sem `console.log` no commit, sem dependências novas sem justificar.

## Fluxo de trabalho
- Trabalhar em tarefas pequenas, uma por vez, e parar para revisão ao final de cada uma.
- Antes de concluir, rodar `lint`, `typecheck` e `build` e corrigir o que falhar.
- Commits pequenos, mensagem em inglês no formato `feat:`, `fix:`, `chore:`.
- Se algo for ambíguo (texto, cor, preço), usar um valor mockado com `TODO` em vez de inventar silenciosamente ou travar.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
