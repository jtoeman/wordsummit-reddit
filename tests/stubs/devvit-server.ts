// In-memory stand-in for @devvit/web/server, used only by the local smoke test.
const strings = new Map<string, string>();
const hashes = new Map<string, Record<string, string>>();

export const context: {
  userId: string | undefined;
  postData: Record<string, unknown> | undefined;
  subredditName: string;
} = {
  userId: "t2_tester",
  postData: undefined,
  subredditName: "wordsummit",
};

export const redis = {
  async get(key: string) {
    return strings.get(key);
  },
  async set(key: string, value: string) {
    strings.set(key, value);
  },
  async hSet(key: string, fields: Record<string, string>) {
    hashes.set(key, { ...(hashes.get(key) ?? {}), ...fields });
  },
  async hGetAll(key: string) {
    return hashes.get(key) ?? {};
  },
  async incrBy(key: string, by: number) {
    const next = Number(strings.get(key) ?? "0") + by;
    strings.set(key, String(next));
    return next;
  },
  async del(key: string) {
    strings.delete(key);
  },
};

// What the fake subreddit holds, and what the app did to it.
export const fake = {
  posts: [] as { id: string; title: string; postData: unknown }[],
  comments: [] as { postId: string; text: string; stickied: boolean }[],
  failComments: false,
  failPosts: false,
};

export const reddit = {
  async getCurrentUsername() {
    return "tester";
  },
  getNewPosts() {
    return { all: async () => [...fake.posts].reverse() };
  },
  async submitCustomPost(opts: { title: string; postData?: unknown }) {
    if (fake.failPosts) throw new Error("reddit is down");
    const post = { id: `t3_post${fake.posts.length + 1}`, title: opts.title, postData: opts.postData };
    fake.posts.push(post);
    return post;
  },
  async submitComment(opts: { id: string; text: string }) {
    if (fake.failComments) throw new Error("no comment permission");
    const record = { postId: opts.id, text: opts.text, stickied: false };
    fake.comments.push(record);
    return {
      async distinguish(sticky?: boolean) {
        record.stickied = Boolean(sticky);
      },
    };
  },
};
