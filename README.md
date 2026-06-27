# LocalScribe — Frontend

SPA React + Vite + Tailwind. Se conecta al backend vía `VITE_API_URL`.

## Local

```bash
npm install
npm run dev
```

Abre http://localhost:5173 (proxy al backend en `:8000`).

## Variables de entorno

Copia `.env.example` → `.env.production` (o configura en tu hosting):

```env
VITE_API_URL=https://tu-backend.fly.dev
VITE_WS_URL=https://tu-backend.fly.dev
```

---

## Dónde desplegar el frontend (gratis)

| Plataforma | Gratis | Cómo |
|------------|--------|------|
| **[Vercel](https://vercel.com)** | Sí | Conecta repo GitHub, root = `frontend`, build = `npm run build`, output = `dist` |
| **[Netlify](https://netlify.com)** | Sí | Igual; incluye `netlify.toml` |
| **[Cloudflare Pages](https://pages.cloudflare.com)** | Sí | Build: `npm run build`, output: `dist` |
| **GitHub Pages** | Sí | Requiere `base` en vite.config si no es dominio raíz |

### Vercel (recomendado)

1. Sube este repo a GitHub.
2. Importa en Vercel → Root Directory: `.` (o la carpeta frontend si es monorepo).
3. **Environment Variables:**
   - `VITE_API_URL` = URL de tu backend
   - `VITE_WS_URL` = misma URL del backend
4. Build: `npm run build` · Output: `dist`

### Netlify

Mismas variables en Site settings → Environment variables.

---

## Subir a GitHub (repo separado)

```bash
cd frontend
git init
git add .
git commit -m "feat: frontend con subida directa y soporte para backend en la nube

- Elimina subida por chunks; envía audio en un solo POST
- VITE_API_URL y VITE_WS_URL para conectar backend desplegado
- Config Vercel y Netlify incluida"

git branch -M main
git remote add origin https://github.com/TU_USUARIO/localscribe-frontend.git
git push -u origin main
```

Reemplaza `TU_USUARIO/localscribe-frontend` por tu repo real.

---

## Flujo completo

```
Usuario → Frontend (Vercel) → Backend (Fly.io / HF Spaces)
                ↑                      ↓
         VITE_API_URL            Whisper CPU
         VITE_WS_URL             Sin guardar audios
```
