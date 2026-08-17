// Minimal leveled logger. The framework previously had no logging layer at
// all - failures were debuggable only through Playwright's own trace/video/
// screenshot artifacts. Those are still the primary debugging tool for UI
// failures, but a one-line pass/fail/duration log per test gives fast
// signal when scanning a long CI run without opening the HTML report,
// and a place to hang future structured logging (e.g. request logging)
// without inventing a framework-within-a-framework.

const LEVELS = { info: 'INFO', warn: 'WARN', error: 'ERROR' };

function timestamp() {
  return new Date().toISOString();
}

function log(level, message) {
  // eslint-disable-next-line no-console
  console.log(`[${timestamp()}] [${LEVELS[level] || 'INFO'}] ${message}`);
}

module.exports = {
  info: (message) => log('info', message),
  warn: (message) => log('warn', message),
  error: (message) => log('error', message),
};
