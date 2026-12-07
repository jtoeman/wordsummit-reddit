import type {
  ArchiveResponse,
  ErrorResponse,
  FlairResponse,
  HardRequest,
  LeaderboardResponse,
  PostResultResponse,
  StateResponse,
  StatsResponse,
  SubmitRequest,
  SubmitResponse,
  TeaserResponse,
} from "../../shared/api";

async function readJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T | ErrorResponse;
  if (!res.ok) {
    const message = (data as ErrorResponse).message ?? `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchState(dateKey?: string): Promise<StateResponse> {
  const url = dateKey ? `/api/state?date=${encodeURIComponent(dateKey)}` : "/api/state";
  return readJson<StateResponse>(await fetch(url));
}

export async function postSubmit(body: SubmitRequest): Promise<SubmitResponse> {
  const res = await fetch("/api/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson<SubmitResponse>(res);
}

export async function postHard(value: boolean): Promise<void> {
  const body: HardRequest = { value };
  await fetch("/api/hard", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function fetchStats(): Promise<StatsResponse> {
  return readJson<StatsResponse>(await fetch("/api/stats"));
}

export async function fetchArchive(): Promise<ArchiveResponse> {
  return readJson<ArchiveResponse>(await fetch("/api/archive"));
}

export async function fetchLeaderboard(dateKey: string): Promise<LeaderboardResponse> {
  return readJson<LeaderboardResponse>(await fetch(`/api/leaderboard?date=${encodeURIComponent(dateKey)}`));
}

export async function postResult(dateKey: string): Promise<PostResultResponse> {
  const res = await fetch("/api/post-result", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dateKey }),
  });
  return readJson<PostResultResponse>(res);
}

export async function postFlair(enabled: boolean): Promise<FlairResponse> {
  const res = await fetch("/api/flair", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled }),
  });
  return readJson<FlairResponse>(res);
}

export async function fetchTeaser(): Promise<TeaserResponse> {
  return readJson<TeaserResponse>(await fetch("/api/teaser"));
}

export async function postTutorialSeen(): Promise<void> {
  await fetch("/api/tutorial-seen", { method: "POST" });
}
