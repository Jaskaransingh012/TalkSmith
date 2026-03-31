/**
 * withRetry — Retry an async operation with exponential backoff.
 *
 * @param {() => Promise<any>} fn        — The async function to retry
 * @param {object}             [options]
 * @param {number}             [options.retries=3]   — Maximum attempts
 * @param {number}             [options.delay=500]   — Base delay in ms (multiplied by attempt)
 * @param {string}             [options.label='op']  — Label for log messages
 * @returns {Promise<any>}
 */
async function withRetry(fn, { retries = 3, delay = 500, label = 'op' } = {}) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === retries) throw err;
      const wait = delay * attempt;
      console.warn(`[Retry] ${label} failed (attempt ${attempt}/${retries}): ${err.message}. Retrying in ${wait}ms…`);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}

module.exports = { withRetry };
