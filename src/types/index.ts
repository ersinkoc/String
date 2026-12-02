export interface TruncateOptions {
  suffix?: string;
  preserveWords?: boolean;
}

export interface SlugifyOptions {
  separator?: string;
  lowercase?: boolean;
  strict?: boolean;
  locale?: string;
}

export interface MaskOptions {
  maskChar?: string;
  unmaskedStart?: number;
  unmaskedEnd?: number;
}

export interface WrapOptions {
  /** Prefix added to every output line (not counted in `width`). */
  indent?: string;
  /** @deprecated Has no effect; use `cut` to break words longer than the width. */
  break?: boolean;
  /** Break words that are longer than the width. */
  cut?: boolean;
  /** @deprecated Has no effect; pass the width as the second argument of `wrap()`. */
  width?: number;
}

export interface UrlOptions {
  requireProtocol?: boolean;
  allowUnderscore?: boolean;
  allowTrailingDot?: boolean;
  allowProtocols?: string[];
}

export interface RandomOptions {
  uppercase?: boolean;
  lowercase?: boolean;
  numbers?: boolean;
  symbols?: boolean;
  excludeSimilar?: boolean;
  customCharset?: string;
  /**
   * Use cryptographically secure random number generation.
   * When true, uses crypto.getRandomValues() if available.
   * Use this option for security-sensitive strings like passwords and tokens.
   * @default false
   */
  secure?: boolean;
}

export interface TableOptions {
  headers?: boolean;
  border?: boolean;
  padding?: number;
  align?: 'left' | 'center' | 'right';
}

export interface BoxOptions {
  style?: 'single' | 'double' | 'rounded' | 'thick';
  padding?: number;
  margin?: number;
  title?: string;
}

export interface ProgressOptions {
  width?: number;
  complete?: string;
  incomplete?: string;
  showPercent?: boolean;
}

export interface Pattern {
  pattern: string;
  indices: number[];
  length: number;
  frequency: number;
}

export type SimilarityAlgorithm = 'levenshtein' | 'jaro' | 'cosine';
export type SoundsLikeAlgorithm = 'soundex' | 'metaphone';
export type HashAlgorithm = 'md5' | 'sha1' | 'sha256';
export type PadType = 'start' | 'end' | 'both';

export interface IStringPlugin {
  name: string;
  version: string;
  install(core: StringCore): void;
}

export interface StringCore {
  use(plugin: IStringPlugin): void;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- public 1.x signature
  extend(name: string, fn: Function): void;
  /** Looks up an extension registered by this or another plugin. */
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- public 1.x signature
  getExtension(name: string): Function | undefined;
}

export interface ChainableString {
  trim(chars?: string): ChainableString;
  trimStart(chars?: string): ChainableString;
  trimEnd(chars?: string): ChainableString;
  toLowerCase(): ChainableString;
  toUpperCase(): ChainableString;
  toCamelCase(): ChainableString;
  toPascalCase(): ChainableString;
  toSnakeCase(): ChainableString;
  toKebabCase(): ChainableString;
  toConstantCase(): ChainableString;
  toTitleCase(locale?: string): ChainableString;
  toSentenceCase(): ChainableString;
  removeExtraSpaces(): ChainableString;
  normalizeWhitespace(): ChainableString;
  removeNonPrintable(): ChainableString;
  stripHtml(): ChainableString;
  stripAnsi(): ChainableString;
  removeAccents(): ChainableString;
  reverse(): ChainableString;
  shuffle(): ChainableString;
  repeat(count: number, separator?: string): ChainableString;
  truncate(length: number, options?: TruncateOptions): ChainableString;
  pad(length: number, fillString?: string, type?: PadType): ChainableString;
  wrap(width: number, options?: WrapOptions): ChainableString;
  slugify(options?: SlugifyOptions): ChainableString;
  mask(options?: MaskOptions): ChainableString;
  encodeBase64(): ChainableString;
  decodeBase64(): ChainableString;
  encodeHex(): ChainableString;
  decodeHex(): ChainableString;
  encodeHtml(): ChainableString;
  decodeHtml(): ChainableString;
  encodeUri(): ChainableString;
  decodeUri(): ChainableString;
  value(): string;
}
