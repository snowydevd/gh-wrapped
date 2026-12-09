/**
 * Read-only GitHub GraphQL calls for building a Wrapped. They use the
 * server's token, so they see public activity plus the anonymous count of
 * private contributions that users choose to show on their profile.
 */

const ENDPOINT = "https://api.github.com/graphql";

export class GithubError extends Error {
  constructor(
    message: string,
    readonly kind: "not_found" | "unauthorized" | "rate_limited" | "other",
  ) {
    super(message);
  }
}

async function graphql<T>(
  token: string,
  query: string,
  variables: Record<string, unknown>,
  /** Accept data that came with errors (e.g. one aliased repo is gone). */
  partial = false,
): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "gh-wrapped",
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(20_000),
  });
  if (res.status === 401) {
    throw new GithubError("GitHub rejected the server token", "unauthorized");
  }
  if (res.status === 403 || res.status === 429) {
    throw new GithubError(`GitHub rate limit (${res.status})`, "rate_limited");
  }
  if (!res.ok) {
    throw new GithubError(`GitHub responded ${res.status}`, "other");
  }
  const body = (await res.json()) as {
    data?: T;
    errors?: { type?: string; message: string }[];
  };
  if (body.errors?.length && !(partial && body.data)) {
    const first = body.errors[0];
    if (first.type === "NOT_FOUND") throw new GithubError(first.message, "not_found");
    if (first.type === "RATE_LIMITED") throw new GithubError(first.message, "rate_limited");
    throw new GithubError(first.message, "other");
  }
  if (!body.data) throw new GithubError("GitHub returned no data", "other");
  return body.data;
}

export type ContributionLevel =
  | "NONE"
  | "FIRST_QUARTILE"
  | "SECOND_QUARTILE"
  | "THIRD_QUARTILE"
  | "FOURTH_QUARTILE";

export type ContributionDay = {
  date: string;
  weekday: number;
  contributionCount: number;
  contributionLevel: ContributionLevel;
};

export type RepoContribution = {
  contributions: { totalCount: number };
  repository: {
    name: string;
    owner: { login: string };
    isPrivate: boolean;
    stargazerCount: number;
    languages: {
      totalSize: number;
      edges: { size: number; node: { name: string } }[];
    };
  };
};

export type YearActivity = {
  id: string;
  login: string;
  name: string | null;
  avatarUrl: string;
  starredRepositories: { totalCount: number };
  repositories: { nodes: { stargazerCount: number }[] };
  contributionsCollection: {
    totalCommitContributions: number;
    totalPullRequestContributions: number;
    totalPullRequestReviewContributions: number;
    totalIssueContributions: number;
    restrictedContributionsCount: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: { contributionDays: ContributionDay[] }[];
    };
    commitContributionsByRepository: RepoContribution[];
  };
};

const YEAR_QUERY = /* GraphQL */ `
  query Year($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      id
      login
      name
      avatarUrl
      starredRepositories { totalCount }
      repositories(
        first: 100
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        nodes { stargazerCount }
      }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        totalIssueContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date weekday contributionCount contributionLevel }
          }
        }
        commitContributionsByRepository(maxRepositories: 25) {
          contributions { totalCount }
          repository {
            name
            owner { login }
            isPrivate
            stargazerCount
            languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
              totalSize
              edges { size node { name } }
            }
          }
        }
      }
    }
  }
`;

/** Everything except commit times, for one calendar year (UTC). */
export async function fetchYearActivity(
  token: string,
  login: string,
  year: number,
): Promise<YearActivity> {
  const data = await graphql<{ user: YearActivity | null }>(token, YEAR_QUERY, {
    login,
    from: `${year}-01-01T00:00:00Z`,
    to: `${year}-12-31T23:59:59Z`,
  });
  if (!data.user) throw new GithubError(`No GitHub user @${login}`, "not_found");
  return data.user;
}

/**
 * When the user authored commits during the year, sampled from the default
 * branch of the given repos (up to 100 commits each). GitHub has no per-hour
 * contribution data, so this is what the daily rhythm is built from.
 */
export async function fetchCommitTimes(
  token: string,
  userId: string,
  year: number,
  repos: { owner: string; name: string }[],
): Promise<string[]> {
  if (repos.length === 0) return [];
  const vars: Record<string, unknown> = {
    id: userId,
    since: `${year}-01-01T00:00:00Z`,
    until: `${year}-12-31T23:59:59Z`,
  };
  const decls = ["$id: ID!", "$since: GitTimestamp!", "$until: GitTimestamp!"];
  const fields = repos.map((r, i) => {
    vars[`o${i}`] = r.owner;
    vars[`n${i}`] = r.name;
    decls.push(`$o${i}: String!`, `$n${i}: String!`);
    return `r${i}: repository(owner: $o${i}, name: $n${i}) {
      defaultBranchRef { target { ... on Commit {
        history(first: 100, author: { id: $id }, since: $since, until: $until) {
          nodes { authoredDate }
        }
      } } }
    }`;
  });
  const query = `query Times(${decls.join(", ")}) {\n${fields.join("\n")}\n}`;
  type Repo = {
    defaultBranchRef: {
      target: { history?: { nodes: { authoredDate: string }[] } };
    } | null;
  } | null;
  const data = await graphql<Record<string, Repo>>(token, query, vars, true);
  return Object.values(data).flatMap(
    (repo) => repo?.defaultBranchRef?.target.history?.nodes.map((n) => n.authoredDate) ?? [],
  );
}
