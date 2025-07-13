const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Disable metro caching to improve performance
config.cacheStores = [];

module.exports = withNativeWind(config, { input: './global.css' });
