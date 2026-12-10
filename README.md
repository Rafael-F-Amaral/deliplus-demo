# DeliPlus (Demo Interativa)

Plataforma SaaS completa para gestão de delivery e cardápio digital multi-lojas, com painel operacional em tempo real (pedidos, cardápio, clientes, estoque, caixa & finanças, marketing/promoções e faturamento) e vitrine pública para clientes finais.

> **Nota de Autoria Colaborativa:** O **DeliPlus** foi concebido e desenvolvido em parceria com outro desenvolvedor, unindo arquitetura colaborativa, design de produto e engenharia full stack do zero à produção.  
> **Demo ao Vivo (Vercel):** [Acessar Demo](https://deliplus-demo.vercel.app/)  
> **Vídeo de Demonstração (YouTube):** [Assistir no YouTube](https://youtu.be/YjzrpjavQvo)  
> **Modo Portfólio:** Esta versão é uma **demonstração interativa 100% standalone**, sem necessidade de variáveis de ambiente ou credenciais externas (Clerk, Supabase ou Stripe).

---

## O que o sistema resolve

Centraliza toda a operação de restaurantes, bistrôs, pizzarias e lanchonetes em um único painel, eliminando planilhas paralelas e taxas abusivas de marketplaces:

- **Painel de Pedidos em Tempo Real (`/dashboard/orders`):** Gestão de pedidos por status (*Novo*, *Em preparo*, *Pronto*, *Saiu para entrega*, *Concluído*), lançamento manual (PDV) e impressão de comanda.
- **Cardápio Digital & Loja Pública (`/casa-noma` e `/bistro-vila-nova`):** Vitrine responsiva com categorias, adicionais, tamanhos, busca, carrinho interativo, checkout (Pix, Cartão, Dinheiro) e rastreamento de pedido ao vivo.
- **Gestão Operacional Completa:** Controle de **Cardápio** (`/dashboard/menu`), **Clientes** (`/dashboard/customers`), **Estoque com Alertas** (`/dashboard/inventory`), **Caixa & Finanças** (`/dashboard/finance`), **Relatórios** (`/dashboard/reports`), **Promoções & Cupons** (`/dashboard/marketing/promotions`) e **Assinatura** (`/dashboard/billing`).
- **Acesso Instantâneo (Demo Mode):** Entrada direta pelo `/dashboard` ou pela tela de login `/sign-in` sem dependência de provedores externos.

---

## Stack & Engenharia

- **Frontend & Full Stack:** Next.js 16 (App Router / Turbopack), React 19, TypeScript, Tailwind CSS v4
- **Persistência (Modo Portfólio):** Camada de dados simulada em memória (`lib/supabase/mock-db.ts` e `lib/supabase/mock-client.ts`) com dados realistas em português, substituindo Clerk, Supabase e Stripe sem exigir `.env`
- **Qualidade:** Tipagem estrita (`npx tsc --noEmit`) e build de produção validado (`npm run build`)

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` para a página inicial, `http://localhost:3000/dashboard` para o painel do lojista ou `http://localhost:3000/casa-noma` para o cardápio digital.

Para validar tipagem e build de produção:

```bash
npx tsc --noEmit && npm run build
```

---

## Direitos Autorais e Uso

© 2026 Rafael Amaral & Parceiro — **All Rights Reserved.**  
Este código é disponibilizado exclusivamente para **avaliação técnica e demonstração de portfólio**. A arquitetura de produção completa (integrações de pagamento, banco relacional, autenticação e infraestrutura em nuvem) é privada. Não é permitida a cópia, redistribuição ou uso comercial sem autorização prévia.
