export function parseKV(text) {
  const tokens = [];
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (/\s/.test(char)) { index += 1; continue; }
    if (char === '/' && text[index + 1] === '/') {
      const end = text.indexOf('\n', index + 2);
      index = end < 0 ? text.length : end + 1;
      continue;
    }
    if (char === '/' && text[index + 1] === '*') {
      const end = text.indexOf('*/', index + 2);
      index = end < 0 ? text.length : end + 2;
      continue;
    }
    if (char === '{' || char === '}') {
      tokens.push(char);
      index += 1;
      continue;
    }
    if (char === '"') {
      let value = '';
      index += 1;
      while (index < text.length && text[index] !== '"') {
        if (text[index] === '\\' && index + 1 < text.length) {
          value += text[index + 1];
          index += 2;
        } else {
          value += text[index];
          index += 1;
        }
      }
      index += 1;
      tokens.push(value);
      continue;
    }
    const match = text.slice(index).match(/^[^\s{}]+/);
    if (match) {
      tokens.push(match[0]);
      index += match[0].length;
    } else index += 1;
  }
  let cursor = 0;
  function readObject(nested = false) {
    const result = {};
    while (cursor < tokens.length) {
      if (tokens[cursor] === '}') {
        cursor += 1;
        return result;
      }
      const key = tokens[cursor++];
      if (tokens[cursor] === '{') {
        cursor += 1;
        result[key] = readObject(true);
      } else result[key] = tokens[cursor++] ?? '';
    }
    if (nested) throw new Error('Незакрытый блок KV');
    return result;
  }
  return readObject();
}

export function flattenValues(values = {}) {
  const result = {};
  for (const [key, raw] of Object.entries(values || {})) {
    if (raw && typeof raw === 'object') {
      if (raw.value !== undefined) result[key] = raw.value;
      else Object.assign(result, flattenValues(raw));
    } else result[key] = raw;
  }
  return result;
}
