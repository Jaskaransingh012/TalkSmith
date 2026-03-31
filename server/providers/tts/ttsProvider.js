const env = require('../../config/env');

class TTSProvider {
  /** @returns {Promise<Buffer>} raw audio buffer */
  async generate(text) { throw new Error('Not implemented'); }
}

function getTTSProvider() {
  const providerMap = {
    elevenlabs: () => require('./elevenlabs.provider'),
    google:     () => require('./google.provider'),
  };
  const loader = providerMap[env.TTS_PROVIDER];
  if (!loader) throw new Error(`Unknown TTS provider: ${env.TTS_PROVIDER}`);
  return new (loader())();
}

module.exports = getTTSProvider();
