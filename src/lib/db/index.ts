import type { InquiryRepository } from "./types";

const globalForDb = globalThis as unknown as {
  __serendibRepoPromise?: Promise<InquiryRepository>;
};

async function initRepository(): Promise<InquiryRepository> {
  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl && (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://"))) {
    const { createPostgresRepository } = await import("./postgres");
    return createPostgresRepository(dbUrl);
  }
  const { createSqliteRepository } = await import("./sqlite");
  return createSqliteRepository();
}

export function getRepository(): Promise<InquiryRepository> {
  if (!globalForDb.__serendibRepoPromise) {
    globalForDb.__serendibRepoPromise = initRepository();
  }
  return globalForDb.__serendibRepoPromise;
}

export type * from "./types";
