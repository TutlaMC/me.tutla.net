import V from "./art-version.json";
/** The version is a hash of the art itself. A browser holding an older picture sheet can then never pair it with newer coordinates. */
export const atlasUrl = (page: number, small: boolean) => `/art/atlas${page}${small ? "s" : ""}.webp?v=${V.v}`;
export const picUrl = (name: string) => `/art/ui/${name}.webp?v=${V.v}`;
