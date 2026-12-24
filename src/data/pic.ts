import V from "./art-version.json";
/** The version is a hash of the art itself, so a browser never keeps showing an older picture. */
export const picUrl = (name: string) => `/art/ui/${name}.webp?v=${V.v}`;
