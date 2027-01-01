const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watch all files in the monorepo so edits to @dayspace/shared hot-reload
config.watchFolders = [monorepoRoot];

// Resolve modules from apps/app first, then the monorepo root node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

// Silence upstream react-native-web@0.22 exports mismatch for `dist/index`
// (`./dist/*` maps to `./dist/*/index.js` instead of `./dist/index.js`).
const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "react-native-web/dist/index") {
    moduleName = "react-native-web/dist/index.js";
  }
  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
