import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Com um layout raiz por idioma, a página de erro precisa ser global.
  experimental: { globalNotFound: true },
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
    {
      // Um dia só, porque o nome do arquivo não muda quando a imagem muda.
      source: '/media/:path*',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
      ],
    },
  ],
  // Endereços dos estudos, que agora são a página inicial.
  redirects: async () =>
    ['/cursor', '/personagem', '/nova'].map((source) => ({
      source,
      destination: '/',
      permanent: false,
    })),
};

export default config;
