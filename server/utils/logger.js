/* Minimal leveled logger. Keeps output on stdout/stderr so Render captures it. */
const stamp = () => new Date().toISOString();

export const logger = {
  info: (msg) => process.stdout.write(`[${stamp()}] INFO  ${msg}\n`),
  warn: (msg) => process.stdout.write(`[${stamp()}] WARN  ${msg}\n`),
  error: (msg) => process.stderr.write(`[${stamp()}] ERROR ${msg}\n`),
};
