import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: `/` renders per request (season year), `/demo` is
// prerendered, and all user data is loaded client-side from Convex. Add an R2
// cache (opennext.js.org/cloudflare/caching) only if ISR is needed later.
export default defineCloudflareConfig({});
