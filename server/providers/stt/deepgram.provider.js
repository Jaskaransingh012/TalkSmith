/**
 * Deepgram STT Provider (streaming)
 *
 * Required env:
 *   DEEPGRAM_API_KEY — Deepgram API key
 *
 * Uses Deepgram's WebSocket streaming API to return a stream
 * that emits data events compatible with the orchestrator's expectations.
 */

const { createClient, LiveTranscriptionEvents } = require('@deepgram/sdk');
const { EventEmitter } = require('events');

class DeepgramSTTProvider {
  constructor() {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) throw new Error('DEEPGRAM_API_KEY is not configured');
    this.deepgram = createClient(apiKey);
  }

  /**
   * Returns a duplex-like EventEmitter with write() and end() methods,
   * emitting 'data' events that match the Google STT response shape
   * so the gateway can treat all STT providers uniformly.
   */
  transcribeStream() {
    const emitter = new EventEmitter();
    const connection = this.deepgram.listen.live({
      model:       'nova-2',
      language:    'en-US',
      smart_format: true,
      interim_results: true,
      encoding:    'webm-opus',
      sample_rate: 48000,
    });

    connection.on(LiveTranscriptionEvents.Transcript, (data) => {
      const alt = data.channel?.alternatives?.[0];
      if (!alt) return;
      // Normalize to Google-STT-compatible shape for the gateway
      emitter.emit('data', {
        results: [{
          alternatives: [{ transcript: alt.transcript }],
          isFinal: data.is_final,
        }],
      });
    });

    connection.on(LiveTranscriptionEvents.Error, (err) => {
      emitter.emit('error', err);
    });

    emitter.write = (chunk) => connection.send(chunk);
    emitter.end   = ()      => connection.finish();

    return emitter;
  }
}

module.exports = DeepgramSTTProvider;
