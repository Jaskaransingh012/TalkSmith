const env = require('../../config/env');

class STTProvider {
  /** @returns {import('@google-cloud/speech').v1.SpeechClient} streaming recognize stream */
  transcribeStream() { throw new Error('Not implemented'); }
}

function getSTTProvider() {
  const providerMap = {
    google:   () => require('./google.provider'),
    deepgram: () => require('./deepgram.provider'),
  };
  const loader = providerMap[env.STT_PROVIDER];
  if (!loader) throw new Error(`Unknown STT provider: ${env.STT_PROVIDER}`);
  const Provider = loader();
  return new Provider();
}

module.exports = getSTTProvider();
