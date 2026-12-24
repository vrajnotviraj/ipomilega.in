import { defineRailway, github, project, service } from "railway/iac";

// The site's part of the ipomilega Railway project; the engine repo declares its own part.
export const partial = "ipomilega.in";

export default defineRailway(() => {
  const site = service("ipomilega.in", {
    source: github("vrajnotviraj/ipomilega.in", { branch: "master" }),
    build: { buildCommand: "npm run build", buildEnvironment: "V3", builder: "RAILPACK" },
    // No npm in front, so the server gets Railway's SIGTERM. :: listens on IPv4 and IPv6.
    // jemalloc defaults to 4 arenas per CPU (192 on Railway's hosts) and keeps idle memory, which Railway bills. The RAILPACK_DEPLOY_APT_PACKAGES=libjemalloc2 variable installs it.
    // --max-semi-space-size keeps V8's young generation small. --max-old-space-size overrides the 384 in NODE_OPTIONS, which ran out when many uncached pages rendered at once.
    start: "env HOSTNAME=:: LD_PRELOAD=/usr/lib/x86_64-linux-gnu/libjemalloc.so.2 MALLOC_CONF=background_thread:true,narenas:2,dirty_decay_ms:1000,muzzy_decay_ms:0,thp:never node --max-semi-space-size=4 --max-old-space-size=640 .next/standalone/server.js",
    healthcheck: "/robots.txt",
    healthcheckTimeout: 60,
    replicas: { "asia-southeast1-eqsg3a": 1 },
  });

  // Variables, secrets included, are set in Railway and not managed here.
  return project("ipomilega", {
    variables: { managed: false },
    resources: [site],
  });
});
