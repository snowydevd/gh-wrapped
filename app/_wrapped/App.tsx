"use client"

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import {
  useOauth,
  useSignInWithGithub,
} from "@convex-dev/auth/methods/github/react";
import { api } from "../../convex/_generated/api";
import type { WrappedData } from "./data";
import { Landing } from "./Landing";
import { Story } from "./Story";

/**
 * A failure to start comes back from the sign-in call, and a failure after the
 * redirect back shows up in `useOauth`'s `flowError`. Each is handled with an
 * exhaustive switch on its code.
 */
function SignedOut({ year }: { year: number }): ReactNode {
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
      year={year}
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

/**
 * Asks the server for this season's Wrapped (it decides whether to generate
 * or reuse one) and shows progress until the data is ready.
 */
function SignedIn({ year: seasonYear }: { year: number }): ReactNode {
  const { signOut } = useAuthActions();
  const wrapped = useQuery(api.wrapped.mine);
  const request = useMutation(api.wrapped.request);
  const requested = useRef(false);

  const generate = useCallback(() => {
    request({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }).catch((e: unknown) =>
      console.error("Couldn't request the Wrapped:", e),
    );
  }, [request]);

  useEffect(() => {
    // Once per visit; the server ignores repeats anyway.
    if (requested.current) return;
    requested.current = true;
    generate();
  }, [generate]);

  const year = wrapped?.year ?? seasonYear;
  if (wrapped?.status === "ready") {
    return <Story data={wrapped.data as WrappedData} onSignOut={() => void signOut()} />;
  }
  if (wrapped?.status === "error") {
    return (
      <Landing
        year={year}
        error={wrapped.error}
        actions={
          <>
            <button
              type="button"
              onClick={generate}
              className="chrome h-11 rounded-full px-6 text-[15px] font-semibold text-ink transition-transform hover:scale-[1.03] active:scale-95"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="glass h-11 rounded-full px-6 text-[15px] font-medium text-white"
            >
              Sign out
            </button>
          </>
        }
      />
    );
  }
  return <Landing year={year} status="Reading your year on GitHub…" />;
}

/** The season year comes from the server so the client never reads the clock while rendering. */
export function App({ year }: { year: number }): ReactNode {
  const { isLoading, isAuthenticated } = useConvexAuth();
  if (isLoading) return <Landing year={year} />;
  return isAuthenticated ? <SignedIn year={year} /> : <SignedOut year={year} />;
}
