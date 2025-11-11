const path = require('path');
const { default: AutoUnpackNativesPlugin } = require('@electron-forge/plugin-auto-unpack-natives');

module.exports = {
  packagerConfig: {
    asar: {
      unpack:  '**/node_modules/sharp/**'
    }
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-dmg',
      platforms: ['darwin'],
      config: {
        icon: path.resolve(__dirname, 'build/icons/app_icon.icns')
      }
    }
  ],
  plugins: [
    new AutoUnpackNativesPlugin()
  ],
  
};
