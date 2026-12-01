# Prompt inicial para o OpenCode

Cole o bloco abaixo na primeira mensagem. Depois, peça as tarefas da lista uma por vez.

---

```
Leia o AGENTS.md na raiz antes de qualquer coisa e siga-o à risca.

Contexto: vamos construir o site vitrine + agendamento via WhatsApp do Estúdio Moreira'S Beauty. Sem backend.

Tarefa 1 — Setup (faça só isso agora):
1. Inicialize o projeto Next.js 16 (App Router, TypeScript, Tailwind CSS 4, ESLint) na pasta atual, caso ainda não exista.
2. Configure o shadcn/ui e instale apenas: button, input, textarea, select, checkbox, radio-group, label, dialog, accordion, popover, calendar.
3. Instale lucide-react, react-hook-form, zod e @hookform/resolvers.
4. Configure Cormorant Garamond e Inter com next/font/google.
5. Defina os tokens de cor do AGENTS.md em @theme no globals.css.
6. Crie lib/site-config.ts com os dados do estúdio, lendo o WhatsApp de NEXT_PUBLIC_WHATSAPP_NUMBER. Crie .env.example e .env.local com o valor de teste 5588988490721.
7. Crie a estrutura de pastas descrita no AGENTS.md (arquivos vazios ou com esqueleto simples).
8. Gere placeholders SVG em public/portfolio/ (12 imagens, proporção 4:5, tons de cobre/cinza) e lib/portfolio.ts com categorias: noivas, madrinhas, formatura, penteados, infantil, social.
9. Deixe app/page.tsx com uma página mínima mostrando o nome do estúdio, usando as fontes e cores novas.

Ao terminar, rode lint, typecheck e build, mostre um resumo do que foi criado e pare para eu revisar. Não avance para as próximas seções.
```

---

## Próximas tarefas (uma por mensagem)

Todas as tarefas de UI terminam com a mesma instrução, que já está no AGENTS.md: revisar com `web-design-guidelines` e conferir no `Browser` (celular e desktop).

2. **Hero + Serviços** (use `frontend-design`): seções 1 e 2, com moldura em arco, botão de WhatsApp e botão flutuante.
3. **Portfólio** (use `frontend-ui-engineering`): grid com filtro por categoria e lightbox acessível (teclado, Esc, foco preso).
4. **Preços + Atendimento + Sobre + Depoimentos** (use `frontend-design`): seções 4 a 7 com dados mockados e `TODO`.
5. **Agendamento** (use `frontend-ui-engineering`): formulário completo, schema zod, `buildWhatsAppUrl` e tela de confirmação. Incluir teste unitário simples para `buildWhatsAppUrl`. Use o modo plan antes.
6. **SEO e acabamento**: metadata, Open Graph, JSON-LD, sitemap, robots, favicon com o monograma, revisão geral com `web-design-guidelines` e Lighthouse mobile.
7. **Deploy**: orientações para publicar na Vercel e configurar a variável `NEXT_PUBLIC_WHATSAPP_NUMBER`.

Exemplo de mensagem para a tarefa 2:

```
Tarefa 2 — Hero + Serviços. Use a skill frontend-design (respeitando os tokens do AGENTS.md). Ao terminar: revise com web-design-guidelines, confira no Browser em ~390px e desktop, rode lint/typecheck/build e pare para eu revisar.
```
