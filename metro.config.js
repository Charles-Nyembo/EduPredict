const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('wasm');
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  // Les fenêtres OAuth doivent garder leur lien avec la page de connexion.
  // Les autres pages utilisent SharedArrayBuffer pour SQLite.
  const login = new URL(req.url, 'http://localhost').searchParams.get('connexion') === 'oauth';
  if (!login) res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', login ? 'same-origin-allow-popups' : 'same-origin');
  middleware(req, res, next);
};

module.exports = config;
