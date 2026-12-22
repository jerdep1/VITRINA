import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "df984fabd1015f8d6c1b1f372940e0a3",
  worker: defineWorker({
    name: "vitrina-bcv",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-22",
    workersDev: false,
    triggers: [
      {
        type: "fetch",
        pattern: "vitrina-ve.com/*",
        zone: "vitrina-ve.com",
      },
      {
        type: "fetch",
        pattern: "www.vitrina-ve.com/*",
        zone: "vitrina-ve.com",
      },
    ],
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        invocationLogs: true,
      },
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv({ id: "5fa9755992fb4bc6b0ce9ec0237b59de" }),
    },
  }),
});
