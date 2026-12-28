import { createFeedFollow, deleteFeedFollow, getFeedFollowsForUser } from "src/lib/db/queries/feed_follows";
import { getFeedsByUrl } from "src/lib/db/queries/feeds";
import { User } from "src/lib/db/schema";

export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length === 0) {
    throw new Error(`Usage: ${cmdName} <feed_url>`);
  }
  const url = args[0];
  const feed = await getFeedsByUrl(url);
  if (!feed) {
    throw new Error(`Feed with the url '${url}' was not found`);
  }
  const result = await createFeedFollow(user.id, feed.id);
  if (!result) {
    throw new Error(`Feed ${url} could not be followed`);
  }
  console.log(`Feed '${feed.name}' was followed by user ${user.name}`);
  console.log();
}

export async function handlerFollowing(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const followedFeeds = await getFeedFollowsForUser(user.id);
  if (followedFeeds.length === 0) {
    console.log(`Currently no feeds are followed by user ${user.name}`);
    return;
  }
  console.log(`User _${user.name}_ follows the following feeds:`);
  for (const feedFollow of followedFeeds) {
    console.log(`* ${feedFollow.feedName}`);
  }
}

export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length === 0) {
    throw new Error(`Usage: ${cmdName} <feed_url>`);
  }
  const url = args[0];
  const feed = await getFeedsByUrl(url);
  if (!feed) {
    throw new Error(`Feed with the url '${url}' was not found`);
  }
  const result = await deleteFeedFollow(user.id, feed.id);
  if (!result) {
    throw new Error(`Feed ${url} could not be unfollowed`);
  }
  console.log(`Feed '${feed.name}' was unfollowed by user ${user.name}`);
  console.log();
}