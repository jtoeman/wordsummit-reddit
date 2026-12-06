// In-memory stand-in for @devvit/web/server, used only by the local smoke test.
const strings = new Map<string, string>();
const hashes = new Map<string, Record<string, string>>();

export const context: { userId: string | undefined; postData: Record<string, unknown> | undefined } = {
  userId: "t2_tester",
  postData: undefined,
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
};

export const reddit = {
  async getCurrentUsername() {
    return "tester";
  },
};
