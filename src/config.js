export const VERSION = "1.0.2";

export const CONFIG = {
  name: "Rin",
  id: "com.n4pxyz.rin",
  timeout: 12000,
  maxResults: 100
};

export function getProviders(env) {
  return [
    {
      name: "Torrentio",
      manifestUrl: env.TORRENTIO_MANIFEST_URL || "",
      enabled: Boolean(env.TORRENTIO_MANIFEST_URL)
    },
    {
      name: "AuthorizedSource",
      manifestUrl: env.AUTHORIZED_SOURCE_MANIFEST_URL || "",
      enabled: env.AUTHORIZED_SOURCE_ENABLED === "true"
    }
  ].filter(provider =>
    provider.enabled && provider.manifestUrl
  );
}
