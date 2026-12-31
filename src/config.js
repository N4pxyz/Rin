export const VERSION = "1.0.3";

export const CONFIG = {
  name: "Rin",
  id: "com.n4pxyz.rin",
  timeout: 12000,
  maxResults: 100
};

export function getProviders(env) {
  return [
    {
      name: "TorrentsDB",
      manifestUrl: env.TORRENTSDB_MANIFEST_URL || env.TORRENTIO_MANIFEST_URL || "",
      enabled: Boolean(env.TORRENTSDB_MANIFEST_URL || env.TORRENTIO_MANIFEST_URL)
    }
  ].filter(provider =>
    provider.enabled && provider.manifestUrl
  );
}
