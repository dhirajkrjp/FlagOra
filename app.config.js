module.exports = ({ config }) => {
  const requestedArchs = process.env.EXPO_ANDROID_BUILD_ARCHS;
  if (!requestedArchs) {
    return config;
  }

  const buildArchs = requestedArchs.split(',');
  const supportedArchs = ['arm64-v8a', 'armeabi-v7a'];
  if (buildArchs.some((arch) => !supportedArchs.includes(arch))) {
    throw new Error(`Unsupported Android ABI in EXPO_ANDROID_BUILD_ARCHS: ${requestedArchs}`);
  }

  let buildPropertiesConfigured = false;
  const plugins = config.plugins.map((plugin) => {
    if (!Array.isArray(plugin) || plugin[0] !== 'expo-build-properties') {
      return plugin;
    }

    buildPropertiesConfigured = true;
    const options = plugin[1] || {};
    return [
      plugin[0],
      {
        ...options,
        android: {
          ...options.android,
          buildArchs,
          useLegacyPackaging: true,
        },
      },
    ];
  });

  if (!buildPropertiesConfigured) {
    throw new Error('expo-build-properties must be configured to build ABI-specific APKs.');
  }

  return { ...config, plugins };
};
