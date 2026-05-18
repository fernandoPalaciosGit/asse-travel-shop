const { NextFederationPlugin } = require('@module-federation/nextjs-mf');

const SEARCH_MFE_URL = process.env.NEXT_PUBLIC_SEARCH_MFE_URL ?? 'http://localhost:3001';
const RESULTS_MFE_URL = process.env.NEXT_PUBLIC_RESULTS_MFE_URL ?? 'http://localhost:3002';

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config, options) {
    config.plugins.push(
      new NextFederationPlugin({
        name: 'shell',
        filename: 'static/chunks/remoteEntry.js',
        remotes: {
          searchMfe: `searchMfe@${SEARCH_MFE_URL}/mf-manifest.json`,
          resultsMfe: `resultsMfe@${RESULTS_MFE_URL}/remoteEntry.js`,
        },
        shared: {
          react: {
            singleton: true,
            requiredVersion: false,
            eager: true,
          },
          'react-dom': {
            singleton: true,
            requiredVersion: false,
            eager: true,
          },
          'react/jsx-runtime': {
            singleton: true,
            requiredVersion: false,
            eager: true,
          },
          'react/jsx-dev-runtime': {
            singleton: true,
            requiredVersion: false,
            eager: true,
          },
        },
        extraOptions: {
          exposePages: false,
          enableImageSupport: false,
        },
      })
    );
    return config;
  },
};

module.exports = nextConfig;
