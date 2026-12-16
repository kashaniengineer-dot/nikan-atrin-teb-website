import { normalizeSearchText } from "./catalogue";

export { normalizeSearchText };

/**
 * Split normalized text into search tokens. Persian/Arabic letters and digits
 * are normalized by normalizeSearchText; punctuation and separators (including
 * hyphens and underscores) separate tokens.
 */
export function tokenizeSearchText(value: unknown): string[] {
  const normalized = normalizeSearchText(value);
  if (!normalized) return [];
  return normalized.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

/**
 * Compact form without separators, used for REF identifiers and standard
 * numbers such as "FIX-REF-201" / "fixref201" or "ISO 17665" / "ISO17665".
 */
export function compactSearchText(value: unknown): string {
  return tokenizeSearchText(value).join("");
}

/**
 * Exact contiguous token-sequence matching, used for multi-word phrases and
 * synonym detection so short abbreviations do not match inside longer words.
 */
export function containsTokenSequence(haystack: string[], needle: string[]): boolean {
  if (needle.length === 0 || haystack.length < needle.length) return false;
  for (let start = 0; start <= haystack.length - needle.length; start += 1) {
    let matched = true;
    for (let offset = 0; offset < needle.length; offset += 1) {
      if (haystack[start + offset] !== needle[offset]) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}

function tokenMatchesKeyword(token: string, keywordToken: string): boolean {
  if (token === keywordToken) return true;
  // Prefix matching is useful for plural/inflected forms of longer words but
  // short technical abbreviations (EO, EN, ISO) must match exactly.
  return keywordToken.length >= 4 && token.startsWith(keywordToken);
}

/**
 * True when a keyword or phrase occurs in the tokenized text. Used for the
 * navigation taxonomy, not for publication decisions.
 */
export function textContainsKeyword(
  textTokens: string[],
  textCompact: string,
  keyword: string,
): boolean {
  const keywordTokens = tokenizeSearchText(keyword);
  if (keywordTokens.length === 0) return false;
  if (keywordTokens.length === 1) {
    const wanted = keywordTokens[0];
    if (textTokens.some((token) => tokenMatchesKeyword(token, wanted))) return true;
    return wanted.length >= 4 && textCompact.includes(wanted);
  }
  for (let start = 0; start <= textTokens.length - keywordTokens.length; start += 1) {
    let matched = true;
    for (let offset = 0; offset < keywordTokens.length; offset += 1) {
      if (!tokenMatchesKeyword(textTokens[start + offset], keywordTokens[offset])) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return textCompact.includes(keywordTokens.join(""));
}
