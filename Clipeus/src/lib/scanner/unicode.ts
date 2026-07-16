export interface InvisibleMatch {
  char: string;
  codePoint: string;
  name: string;
  index: number;
}

const INVISIBLE_RANGES: Array<{
  test: (cp: number) => boolean;
  name: string;
}> = [
  {
    name: "Zero-width space",
    test: (cp) => cp === 0x200b,
  },
  {
    name: "Zero-width non-joiner",
    test: (cp) => cp === 0x200c,
  },
  {
    name: "Zero-width joiner",
    test: (cp) => cp === 0x200d,
  },
  {
    name: "Byte order mark / ZWNBSP",
    test: (cp) => cp === 0xfeff,
  },
  {
    name: "Word joiner",
    test: (cp) => cp === 0x2060,
  },
  {
    name: "Mongolian vowel separator",
    test: (cp) => cp === 0x180e,
  },
  {
    name: "Soft hyphen",
    test: (cp) => cp === 0x00ad,
  },
  {
    name: "Tag characters (hidden)",
    test: (cp) => cp >= 0xe0001 && cp <= 0xe007f,
  },
  {
    name: "Variation selectors",
    test: (cp) =>
      (cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0xe0100 && cp <= 0xe01ef),
  },
];

export function detectInvisibleUnicode(content: string): InvisibleMatch[] {
  const matches: InvisibleMatch[] = [];

  for (let i = 0; i < content.length; i++) {
    const cp = content.codePointAt(i);
    if (cp === undefined) continue;

    for (const range of INVISIBLE_RANGES) {
      if (range.test(cp)) {
        matches.push({
          char: String.fromCodePoint(cp),
          codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`,
          name: range.name,
          index: i,
        });
        break;
      }
    }

    if (cp > 0xffff) i += 1;
  }

  return matches;
}
