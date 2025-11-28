import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Otimizações de Performance */

  // Otimização de imagens
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Otimizações experimentais para melhor performance
  experimental: {
    // Otimiza imports do servidor
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },

  // Configurações de produção
  poweredByHeader: false,
};

export default nextConfig;
