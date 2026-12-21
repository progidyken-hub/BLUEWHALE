export interface VectorCase {
  module: string;
  description: string;
  input: any;
  expected: any;
  tags?: string[];
}

export interface Vectors {
  spec_version: string;
  cases: VectorCase[];
}

export interface RegexSpec {
  [key: string]: string | RegexSpec;
}

export interface SpecVersion {
  version: string;
  [key: string]: any;
}

export const vectors: Vectors;
export const schema: any;
export const regex: RegexSpec;
export const version: SpecVersion;
export const specVersion: SpecVersion;

export const memoTextUtf8: Vectors;
export const memoText: Vectors;
export const memoBinary: Vectors;
export const memoEncryption: Vectors;
export const memoDecryption: Vectors;
export const memoValidation: Vectors;
export const memoSerialization: Vectors;
export const memoDeserialization: Vectors;
export const memoSigning: Vectors;
export const memoVerification: Vectors;
export const memoRoundtrip: Vectors;
