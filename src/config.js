
export const VERSION = "1.0.0";

export const CONFIG = {
  name: "Rin",
  id: "com.n4pxyz.rin",
  timeout: 12000,
  maxResults: 100
};

// Provider modular.
// Hanya sumber dengan izin distribusi yang diaktifkan.
export function getProviders(env) {
  return [
    {
      name: "AuthorizedSource",
      manifestUrl: env.AUTHORIZED_SOURCE_MANIFEST_URL || "",
      enabled: env.AUTHORIZED_SOURCE_ENABLED === "true"
    }
  ].filter(provider =>
    provider.enabled && provider.manifestUrl
  );
}
