require('@expo/env').load(__dirname);

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Keep essential functionality while disabling hot reload
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      // Only block specific hot reload requests, not all requests
      if (req.url && (req.url.includes('/hot') || req.url.includes('/__hmr'))) {
        res.writeHead(204);
        res.end();
        return;
      }
      return middleware(req, res, next);
    };
  },
};

// Keep resolver and transformer working for the app to function
config.resolver = {
  ...config.resolver,
  // Don't disable everything, just hot reload specific features
};

config.transformer = {
  ...config.transformer,
  // Keep transformer working for the app to load
};

module.exports = config;