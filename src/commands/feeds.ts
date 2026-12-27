import { readConfig } from "src/config";
import { fetchFeed } from "src/lib/api/feeds";
import { createFeed, getFeeds, getFeedsByUrl } from "src/lib/db/queries/feeds";
import { getUser, getUserByID } from "src/lib/db/queries/users";
import { printFeed } from "./utils";
import { User } from "src/lib/db/schema";
import {
  createFeedFollow,
  deleteFeedFollow,
  getFeedFollowsForUser,
} from "src/lib/db/queries/feed_follows";

export async function handlerAgg(cmdName: string, ...args: string[]) {
  const rssFeed = await fetchFeed("https://www.wagslane.dev/index.xml");
  console.log(JSON.stringify(rssFeed));
}

export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 2) {
    throw new Error(`Usage: ${cmdName} <feed_name> <feed_url>`);
  }
  const [name, url] = args;
  const feed = await createFeed(name, url, user.id);
  if (!feed) {
    throw new Error(`Feed '${feed}' not found`);
  }
  const result = await createFeedFollow(user.id, feed.id);
  if (!result) {
    throw new Error(`Feed ${url} could not be added`);
  }
  console.log(`User ${user.name} added and follows the feed ${feed.name}`);
  printFeed(feed, user as User);
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
  const feeds = await getFeeds();

  if (feeds.length === 0) {
    console.log(`No feeds found.`);
    return;
  }

  console.log(`Found %d feeds:\n`, feeds.length);
  for (const feed of feeds) {
    const user = await getUserByID(feed.userId);
    if (!user) {
      throw new Error(`Failed to find user for feed '${feed.id}'`);
    }
    console.log(`* name:          ${feed.name}`);
    console.log(`* URL:           ${feed.url}`);
    console.log(`* User:          ${user.name}`);
    console.log(`=====================================`);
  }
}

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
    console.log(`Currently no feeds are followed by user _${user.name}_`);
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
