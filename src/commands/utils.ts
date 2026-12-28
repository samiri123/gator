import { Feed, Post, User } from "src/lib/db/schema";

export function printFeed(feed: Feed, user: User) {
  console.log(`* ID:            ${feed.id}`);
  console.log(`* Created:       ${feed.createdAt}`);
  console.log(`* Updated:       ${feed.updatedAt}`);
  console.log(`* name:          ${feed.name}`);
  console.log(`* URL:           ${feed.url}`);
  console.log(`* User:          ${user.name}`);
}

export function parseDuration(durationStr: string) {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);
  if (!match) {
    throw new Error(`Invalid duration format: "${durationStr}". Expected format like "500ms", "1s", "5m", or "1h".`);
  }
  const value = parseInt(match[1], 10);
  const unit = match[2];

  const multipliers: Record<string, number> = {
    ms: 1,
    s: 1000,
    m: 60_000,
    h: 3_600_000,
  };
  return value * multipliers[unit];
}

export function handleError(err: unknown) {
  console.error(
    `Error scraping feeds: ${err instanceof Error ? err.message : err}`,
  );
}

export function printPost(post: Post) {
  console.log(`* Title:            ${post.title}`);
  console.log(`* Published:       ${post.publishedAt}`);
  console.log(`* Created:       ${post.createdAt}`);
  console.log(`* Updated:       ${post.updatedAt}`);
  console.log(`* Description:          ${post.description}`);
  console.log(`* URL:           ${post.url}`);
  console.log(`* Feed:           ${post.feedName}`);
}