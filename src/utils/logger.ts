type Level = 'INFO' | 'ERROR';
type Fields = Record<string, unknown>;

function write(level: Level, message: string, fields: Fields = {}) {
  const context = Object.entries(fields)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${value}`)
    .join(' ');
  const line = `${new Date().toISOString()} ${level.padEnd(5)} ${message}${context ? ` ${context}` : ''}`;
  (level === 'ERROR' ? console.error : console.log)(line);
}

export const logger = {
  info: (message: string, fields?: Fields) => write('INFO', message, fields),
  error: (message: string, fields?: Fields) => write('ERROR', message, fields),
};
