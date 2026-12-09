import path from "node:path";
import type { NextConfig } from "next";

// A Vercel consegue gerar páginas públicas sem esse segredo, mas o login falha.
// Recusar o build evita promover um deployment que não consegue criar sessões.
if (process.env.VERCEL === "1" && !process.env.AUTH_SECRET?.trim()) {
  throw new Error("Configure AUTH_SECRET em Settings → Environment Variables da Vercel, no ambiente deste deployment, e publique novamente.");
}

const nextConfig: NextConfig = {
  // Avisa duas vezes sobre efeitos colaterais em desenvolvimento —
  // ajuda a pegar bugs que só apareceriam em produção.
  reactStrictMode: true,

  turbopack: {
    // Diz ao Turbopack que a raiz do projeto é ESTA pasta. Sem isso, se você
    // tiver um package.json solto na pasta do usuário, ele reclama.
    root: path.resolve(import.meta.dirname),
  },
};

export default nextConfig;
