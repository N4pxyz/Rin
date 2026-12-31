
export const VERSION = "1.0.4";

export const CONFIG = {
  name: "Rin",
  id: "com.n4pxyz.rin",
  timeout: 12000,
  maxResults: 100
};

export function getProviders(env) {
  if (!env.TORRENTSDB_MANIFEST_URL) {
    return [];
  }

  return [{
    name: "TorrentsDB",
    manifestUrl: env.TORRENTSDB_MANIFEST_URL
  }];
}
