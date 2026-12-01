# Moreira'S Beauty

Site vitrine e agendamento via WhatsApp do Estúdio Moreira'S Beauty, em Coreaú-CE.
Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + shadcn/ui. Sem backend.

## Como rodar

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha o número de WhatsApp
(formato `55DDDNUMERO`, apenas dígitos):

```
NEXT_PUBLIC_WHATSAPP_NUMBER=5588988490721
```

O valor atual é de teste e deve ser trocado pelo número real antes do deploy.

## Scripts

```bash
npm run dev        # servidor de desenvolvimento
npm run lint       # ESLint
npm run typecheck  # TypeScript (tsc --noEmit)
npm run build      # build de produção
```
