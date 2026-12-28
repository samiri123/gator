import { eq, sql } from "drizzle-orm";
import { db } from "..";
import { feeds } from "../schema";
import { firstOrUndefined } from "./utils";

export async function createFeed(name: string, url: string, user_id: string) {
  const [result] = await db
    .insert(feeds)
    .values({ name: name, url: url, userId: user_id })
    .returning();
  return result;
}

export async function getFeeds() {
  return await db.select().from(feeds);
}

export async function getFeedsByUrl(url: string) {
  const feed = await db.select().from(feeds).where(eq(feeds.url, url));
  return firstOrUndefined(feed);
}

export async function markFeedFetched(feed_id: string) {
  const [result] = await db
    .update(feeds)
    .set({ updatedAt: new Date(), lastFetchedAt: new Date() })
    .where(eq(feeds.id, feed_id)).returning();
  return result;
}

export async function getNextFeedToFetch() {
  const feed = await db.select().from(feeds).orderBy(sql`${feeds.lastFetchedAt} asc nulls first`).limit(1);
  return firstOrUndefined(feed);
} 
