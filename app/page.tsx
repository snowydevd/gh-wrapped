"use client"

import { type ReactNode, useState } from "react";
import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import {
  useOauth,
  useSignInWithGithub,
} from "@convex-dev/auth/methods/github/react";
import { api } from "../convex/_generated/api";
import { mockWrapped } from "./_wrapped/data";
import { Landing } from "./_wrapped/Landing";
import { Story } from "./_wrapped/Story";

/**
 * A failure to start comes back from the sign-in call, and a failure after the
 * redirect back shows up in `useOauth`'s `flowError`. Each is handled with an
 * exhaustive switch on its code.
 */
function SignedOut(): ReactNode {
  const { signIn } = useSignInWithGithub(api.auth);
  const { flowError } = useOauth();
  const [startError, setStartError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const flowMessage = (() => {
    if (flowError === null) return null;
    switch (flowError.error) {
      case "ACCESS_DENIED":
        return "Sign-in was cancelled.";
      case "EXPIRED":
        return "That sign-in took too long. Please try again.";
      case "INVALID_FLOW":
        return "This sign-in can't be completed here. Please try again.";
      case "OTHER_ERROR":
        // The details are on `cause` if you want to log them.
        return "Something went wrong during sign-in. Please try again.";
      default:
        flowError satisfies never;
        return `Unknown error: ${JSON.stringify(flowError)}`;
    }
  })();

  return (
    <Landing
      year={mockWrapped.year}
      busy={busy}
      error={startError ?? flowMessage}
      onContinue={async () => {
        setStartError(null);
        setBusy(true);
        const result = await signIn();
        if (result.status === "redirect") return;
        setBusy(false);
        switch (result.userError.error) {
          case "OTHER_ERROR":
            // The flow couldn't start, e.g. the deployment was
            // unreachable. The original error is on `cause` if you want
            // to log or inspect it.
            console.error(
              "GitHub sign-in failed to start:",
              result.userError.cause,
            );
            setStartError("Couldn't start GitHub sign-in. Please try again.");
            return;
          default:
            result.userError.error satisfies never;
            console.error("GitHub sign-in failed to start:", result.userError);
            setStartError("Couldn't start GitHub sign-in. Please try again.");
        }
      }}
    />
  );
}

function SignedIn(): ReactNode {
  const { signOut } = useAuthActions();
  // TODO(api): replace the mock with the user's real Wrapped data.
  return <Story data={mockWrapped} onSignOut={() => void signOut()} />;
}

export default function App(): ReactNode {
  const { isLoading, isAuthenticated } = useConvexAuth();
  if (isLoading) return <Landing year={mockWrapped.year} />;
  return isAuthenticated ? <SignedIn /> : <SignedOut />;
}
