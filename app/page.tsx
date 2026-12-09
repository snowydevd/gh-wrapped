import { connection } from "next/server";
import { wrappedYear } from "../convex/lib/season";
import { App } from "./_wrapped/App";

/**
 * Rendered per request so the season year is always current (it flips on
 * December 1st). It's one cheap date check, so there's nothing to cache.
 */
export default async function Page() {
  await connection();
  return <App year={wrappedYear()} />;
}
