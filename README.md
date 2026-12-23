This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Demo público de detección de fraude

`/demo` (`src/app/demo/`) muestra, sin iniciar sesión, cómo se evalúa una transferencia. Vortex (`whuera/vortex`) lo abre
en un modal: no quitar la ruta ni bloquear iframes sin avisar allá.

- La cuenta y los movimientos son ficticios; el monto esperado lo calcula el modelo real (`/api/predict` →
  `whuera/ds_model_regretion_transaction_bank`).
- Avanza sola: transferencia habitual, sospechosa y bloqueo; se detiene al primer clic (`next` en `FraudDemo.tsx`).
- La fórmula del puntaje es la misma del panel: `src/lib/risk.ts`. Tras cambiarla: `node src/lib/risk.check.mjs`.
- El modelo aún no recibe el historial del cliente; las señales (monto, destinatario, horario) se comparan aparte.
