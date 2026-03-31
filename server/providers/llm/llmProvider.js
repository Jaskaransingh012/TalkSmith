const env = require('../../config/env');

class LLMProvider {
  async generate(prompt)     { throw new Error('Not implemented'); }
  async generateJSON(prompt) { throw new Error('Not implemented'); }
}

function getLLMProvider() {
  const providerMap = { openai: () => require('./openai.provider') };
  const loader = providerMap[env.LLM_PROVIDER];
  if (!loader) throw new Error(`Unknown LLM provider: ${env.LLM_PROVIDER}`);
  return new (loader())();
}

module.exports = getLLMProvider();

