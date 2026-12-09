import { cacheLife } from "next/cache";
import { wrappedYear } from "../convex/lib/season";
import { App } from "./_wrapped/App";

/**
 * The season only changes once a year, so the clock read is cached instead of
 * making the page dynamic (it would otherwise block prerendering).
 */
async function seasonYear(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return wrappedYear();
}

export default async function Page() {
  return <App year={await seasonYear()} />;
}
