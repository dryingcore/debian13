export interface CompletionDeps {
  names: readonly string[];
  cwd: string;
  home: string;
  listDir: (dir: string) => Promise<ReadonlyArray<{ name: string; kind: 'file' | 'directory' }>>;
}

const commonPrefix = (values: readonly string[]) =>
  values.reduce((prefix, value) => {
    let i = 0;
    while (i < prefix.length && prefix[i] === value[i]) i++;
    return prefix.slice(0, i);
  }, values[0] ?? '');

/** Index where the word under the cursor starts, honouring quotes and backslash escapes. */
function wordStart(line: string): number {
  let start = 0;
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const char = line[i] ?? '';
    if (quote) {
      if (char === quote) quote = null;
      else if (char === '\\' && quote === '"') i++;
    } else if (char === '\\') i++;
    else if (char === "'" || char === '"') quote = char;
    else if (/\s/.test(char)) start = i + 1;
  }
  return start;
}

/** The word's literal value, as the lexer would read it (an unclosed quote is allowed). */
function unquote(raw: string): string {
  let out = '';
  let quote: string | null = null;
  for (let i = 0; i < raw.length; i++) {
    const char = raw[i] ?? '';
    if (char === '\\' && quote !== "'" && i + 1 < raw.length) out += raw[++i] ?? '';
    else if (quote && char === quote) quote = null;
    else if (!quote && (char === "'" || char === '"')) quote = char;
    else out += char;
  }
  return out;
}

/** Backslash-escapes what the lexer would otherwise split or interpret. */
const escape = (value: string) => value.replace(/[\s'"\\$|;&<>]/g, '\\$&');

/**
 * Tab completion: the first word completes command names, later words complete paths.
 * A single match is inserted (with a trailing space for files and commands); several matches
 * extend the line to their common prefix and are returned as candidates.
 */
export async function completeLine(
  line: string,
  deps: CompletionDeps,
): Promise<{ line: string; candidates: string[] }> {
  const start = wordStart(line);
  const word = unquote(line.slice(start));
  const before = line.slice(0, start);

  if (start === 0) {
    const candidates = deps.names.filter((n) => n.startsWith(word));
    if (candidates.length === 1) return { line: `${candidates[0] ?? ''} `, candidates };
    return { line: before + (commonPrefix(candidates) || word), candidates };
  }

  const slash = word.lastIndexOf('/');
  const typedDir = slash >= 0 ? word.slice(0, slash + 1) : '';
  const partial = word.slice(slash + 1);
  const expanded = typedDir.startsWith('~') ? deps.home + typedDir.slice(1) : typedDir;
  const dir = expanded.startsWith('/') ? expanded || '/' : `${deps.cwd}/${expanded}`;
  const entries = await deps.listDir(dir.length > 1 ? dir.replace(/\/+$/, '') : dir);
  const candidates = entries
    .filter(
      (e) => e.name.startsWith(partial) && (partial.startsWith('.') || !e.name.startsWith('.')),
    )
    .map((e) => (e.kind === 'directory' ? `${e.name}/` : e.name))
    .sort();
  if (candidates.length === 1) {
    const only = candidates[0] ?? '';
    return {
      line: `${before}${escape(typedDir + only)}${only.endsWith('/') ? '' : ' '}`,
      candidates,
    };
  }
  const prefix = commonPrefix(candidates);
  return {
    line: prefix.length > partial.length ? `${before}${escape(typedDir + prefix)}` : line,
    candidates,
  };
}
