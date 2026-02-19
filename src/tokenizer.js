// ============================================================================
// SYNTAX TOKENIZER — lightweight, zero-dependency keyword/string/number coloring
// ============================================================================

// Produces a per-character color map: tokenColors[charIndex] = css class name

const PYTHON_KEYWORDS = new Set([
  "def", "class", "return", "if", "elif", "else", "for", "while", "in", "not",
  "and", "or", "is", "import", "from", "as", "with", "try", "except", "finally",
  "raise", "pass", "break", "continue", "yield", "lambda", "None", "True", "False",
  "del", "global", "nonlocal", "assert",
]);

const JS_KEYWORDS = new Set([
  "function", "const", "let", "var", "return", "if", "else", "for", "while", "do",
  "switch", "case", "break", "continue", "new", "this", "class", "extends", "import",
  "export", "default", "from", "try", "catch", "finally", "throw", "typeof", "instanceof",
  "in", "of", "null", "undefined", "true", "false", "async", "await", "yield",
]);

const PYTHON_BUILTINS = new Set([
  "print", "len", "range", "enumerate", "int", "str", "float", "list", "dict",
  "set", "tuple", "sorted", "min", "max", "sum", "abs", "map", "filter", "zip",
  "isinstance", "type", "super", "property", "staticmethod", "classmethod",
]);

const JS_BUILTINS = new Set([
  "console", "Math", "Array", "Object", "Map", "Set", "Promise", "Date", "JSON",
  "parseInt", "parseFloat", "isNaN", "setTimeout", "setInterval", "clearTimeout",
  "clearInterval",
]);

/**
 * Tokenizes code text and returns an array of CSS class names per character.
 * Classes: "tk-kw" (keyword), "tk-str" (string), "tk-num" (number),
 *          "tk-cm" (comment), "tk-fn" (function name), "tk-bi" (builtin), "" (default)
 */
export function tokenize(code, lang) {
  const colors = new Array(code.length).fill("");
  const keywords = lang === "python" ? PYTHON_KEYWORDS : JS_KEYWORDS;
  const builtins = lang === "python" ? PYTHON_BUILTINS : JS_BUILTINS;

  let i = 0;
  while (i < code.length) {
    // Comments
    if (code[i] === "#" && lang === "python") {
      const start = i;
      while (i < code.length && code[i] !== "\n") i++;
      fill(colors, start, i, "tk-cm");
      continue;
    }
    if (code[i] === "/" && code[i + 1] === "/" && lang === "javascript") {
      const start = i;
      while (i < code.length && code[i] !== "\n") i++;
      fill(colors, start, i, "tk-cm");
      continue;
    }

    // Strings (single, double, backtick)
    if (code[i] === '"' || code[i] === "'" || code[i] === "`") {
      const quote = code[i];
      const start = i;
      i++;
      while (i < code.length && code[i] !== quote && code[i] !== "\n") {
        if (code[i] === "\\") i++; // skip escaped char
        i++;
      }
      if (i < code.length) i++; // closing quote
      fill(colors, start, i, "tk-str");
      continue;
    }

    // Numbers
    if (/[0-9]/.test(code[i]) && (i === 0 || /[\s([\]{},;:=<>+\-*/%!&|^~]/.test(code[i - 1]))) {
      const start = i;
      while (i < code.length && /[0-9._xXaAbBcCdDeEfF]/.test(code[i])) i++;
      fill(colors, start, i, "tk-num");
      continue;
    }

    // Identifiers / keywords
    if (/[a-zA-Z_$]/.test(code[i])) {
      const start = i;
      while (i < code.length && /[a-zA-Z0-9_$]/.test(code[i])) i++;
      const word = code.slice(start, i);

      if (keywords.has(word)) {
        fill(colors, start, i, "tk-kw");
      } else if (builtins.has(word)) {
        fill(colors, start, i, "tk-bi");
      } else if (i < code.length && code[i] === "(") {
        fill(colors, start, i, "tk-fn");
      }
      continue;
    }

    // Decorators (Python)
    if (code[i] === "@" && lang === "python") {
      const start = i;
      i++;
      while (i < code.length && /[a-zA-Z0-9_.]/.test(code[i])) i++;
      fill(colors, start, i, "tk-kw");
      continue;
    }

    i++;
  }

  return colors;
}

function fill(arr, start, end, value) {
  for (let i = start; i < end && i < arr.length; i++) {
    arr[i] = value;
  }
}
