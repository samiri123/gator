import {
  createFeedFollow
} from "src/lib/db/queries/feed_follows";
import { createFeed, getFeeds } from "src/lib/db/queries/feeds";
import { getUserByID } from "src/lib/db/queries/users";
import { User } from "src/lib/db/schema";
import { printFeed } from "./utils";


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


