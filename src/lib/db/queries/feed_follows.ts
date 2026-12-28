import { and, eq } from "drizzle-orm";
import { db } from "..";
import { feedFollows, FeedFoolows, feeds, users } from "../schema";

export async function createFeedFollow(
  userId: string,
  feedId: string,
): Promise<FeedFoolows[]> {
  const [newFeedFollow] = await db
    .insert(feedFollows)
    .values({ userId: userId, feedId: feedId })
    .returning();
  return await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      updatedAt: feedFollows.updatedAt,
      userName: users.name,
      feedName: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, userId))
    .innerJoin(feeds, eq(feedFollows.feedId, feedId))
    .where(
      and(
        eq(feedFollows.id, newFeedFollow.id),
        eq(users.id, newFeedFollow.userId),
      ),
    );
}

export async function getFeedFollowsForUser(
  userId: string,
) {
  return await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      updatedAt: feedFollows.updatedAt,
      userId: feedFollows.userId,
      feedId: feedFollows.feedId,
      feedName: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId));
}

export async function deleteFeedFollow(user_id: string, feed_id: string) {
  const result = await db
    .delete(feedFollows)
    .where(
      and(eq(feedFollows.userId, user_id), eq(feedFollows.feedId, feed_id)),
    )
    .returning();
  return result;
}
