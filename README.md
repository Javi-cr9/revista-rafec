# Revista Ràfec — Nova web

Revista d'història social i cultural dels Països Catalans.

## Desenvolupament

```bash
cd web
npm install
npm run dev
```

Obre [http://localhost:5173](http://localhost:5173).

## Build

```bash
cd web
npm run build
npm run preview
```

## Extracció de contingut

Per actualitzar el contingut des del WordPress original:

```bash
node scripts/extract-content.mjs
```

Això descarrega articles, imatges, PDF i genera l'índex optimitzat per al bundle.

## Estructura

```
web/
├── src/
│   ├── components/     # Layout, UI
│   ├── content/        # Dades migrades (JSON)
│   ├── data/           # Helpers i constants
│   └── pages/          # Pàgines React Router
└── public/assets/      # Imatges, PDF, logos
```

## Desplegament

El build genera fitxers estàtics a `web/dist/`. Desplega en qualsevol hosting amb HTTPS (Cloudflare Pages, Vercel, Netlify).
