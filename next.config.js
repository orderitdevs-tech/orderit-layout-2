/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Exclude canvas from server-side bundling
      config.externals = [...config.externals, 'canvas'];
    }
    
    // Add fallbacks for Node.js modules that aren't available in the browser
    config.resolve.fallback = {
      ...config.resolve.fallback,
      canvas: false,
      encoding: false,
      fs: false,
      path: false,
      os: false,
    };

    return config;
  },
  // Suppress the warning about missing canvas module
  experimental: {
    esmExternals: 'loose'
  }
};

module.exports = nextConfig;