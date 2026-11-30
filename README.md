# alizeesaura.com

Portfolio d'Alizée Saura, directrice artistique freelance. Nuxt 4 +
[Prismic](https://prismic.io), site statique sur Netlify. Gestionnaire de
paquets : **pnpm**.

## Setup

```bash
cp .env.sample .env
pnpm install
```

## Commandes

Scripts : `package.json`. `pnpm generate` produit le site statique dans
`dist/` ; `pnpm type-gen` régénère `prismicio-types.d.ts` et les routes de
`prismic.config.json`.

## Documentation

- Spec produit : `docs/spec.md`.
- Détails pour reprendre le projet (et pour les agents) : `AGENTS.md`.
- Conventions (front, Nuxt, Prismic) : repo `home`, `docs/`.
