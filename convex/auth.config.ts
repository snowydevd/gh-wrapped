import type { AuthConfig } from "convex/server";
import { convexAuthProvider } from "@convex-dev/auth/server";

// Lets Convex accept the access tokens that the Convex Auth component mints.
export default {
  providers: [convexAuthProvider()],
} satisfies AuthConfig;
