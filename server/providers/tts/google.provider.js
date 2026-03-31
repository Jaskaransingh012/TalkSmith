const textToSpeech = require('@google-cloud/text-to-speech');

class GoogleTTSProvider {
  constructor() {
    this.client = new textToSpeech.TextToSpeechClient();
  }

  /**
   * Convert text to speech using Google Cloud TTS.
   * @param {string} text
   * @returns {Promise<Buffer>} raw audio buffer (audio/mp3)
   */
  async generate(text) {
    if (!text || !text.trim()) throw new Error('TTS text must not be empty');

    const [response] = await this.client.synthesizeSpeech({
      input: { text: text.trim() },
      voice: { languageCode: 'en-US', ssmlGender: 'NEUTRAL' },
      audioConfig: { audioEncoding: 'MP3' },
    });

    return Buffer.from(response.audioContent, 'binary');
  }
}

module.exports = GoogleTTSProvider;
