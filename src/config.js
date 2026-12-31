
export const VERSION = "1.0.4";

export const CONFIG = {
  name: "Rin",
  id: "com.n4pxyz.rin",
  timeout: 12000,
  maxResults: 100
};

export function getProviders(env) {
  const providers = [];

  if (env.TORRENTSDB_MANIFEST_URL) {
    providers.push({
      name: "TorrentsDB",
      manifestUrl: env.TORRENTSDB_MANIFEST_URL
    });
  } else if (env.TORRENTIO_MANIFEST_URL) {
    providers.push({
      name: "Torrentio",
      manifestUrl: env.TORRENTIO_MANIFEST_URL
    });
  }

  return providers;
}
