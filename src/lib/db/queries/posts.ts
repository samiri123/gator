import { desc, eq } from "drizzle-orm";
import { RSSItem } from "src/lib/api/feeds";
import { db } from "..";
import { feedFollows, feeds, posts } from "../schema";
import { parseDate } from "./utils";

export async function createPost(feedsId: string, post: RSSItem) {
  const [result] = await db
    .insert(posts)
    .values({
      feedId: feedsId,
      title: post.title,
      url: post.link,
      description: post.description,
      publishedAt: parseDate(post.pubDate),
    })
    .onConflictDoNothing({ target: posts.url })
    .returning();
  return result;
}

export async function getPostsForUser(limit: number, userId: string) {
  return await db
    .select({
      id: posts.id,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.publishedAt,
      feedId: posts.feedId,
      feedName: feeds.name,
    })
    .from(posts)
    .innerJoin(feedFollows, eq(feedFollows.feedId, posts.feedId))
    .innerJoin(feeds, eq(feeds.id, posts.feedId))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}
