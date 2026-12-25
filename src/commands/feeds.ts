import { readConfig } from "src/config";
import { fetchFeed } from "src/feeds";
import { createFeed, getFeeds } from "src/lib/db/queries/feeds";
import { getUser, getUserByID } from "src/lib/db/queries/users";
import { printFeed } from "./utils";
import { User } from "src/lib/db/schema";

export async function handlerAgg(cmdName: string, ...args: string[]) {
  const rssFeed = await fetchFeed("https://www.wagslane.dev/index.xml");
  console.log(JSON.stringify(rssFeed));
}

export async function handlerAddFeed(cmdName: string, ...args: string[]) {
  try {
    if (args.length !== 2) {
      throw new Error(`Usage: ${cmdName} <feed_name> <feed_url>`);
    }
    const [name, url] = args;
    const currentUserName = readConfig().currentUserName;
    const user = await getUser(currentUserName);
    const feed = await createFeed(name, url, user?.id as string);
    if (!feed) {
      throw new Error(`Feed ${feed} not found`);
    }
    printFeed(feed,  user as User)
  } catch (error) {
    console.error(error);
    throw new Error(
      `Adding feed was unseccessful: ${(error as Error).message}`,
    );
  }
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
  try {
    const feeds = await getFeeds();
    
    if (feeds.length === 0) {
      console.log(`No feeds found.`);
      return;
    }
  
    console.log(`Found %d feeds:\n`, feeds.length);
    for (const feed of feeds) {
      const user = await getUserByID(feed.user_id);
      if (!user) {
        throw new Error(`Failed to find user for feed ${feed.id}`);
      }
      console.log(`* name:          ${feed.name}`);
      console.log(`* URL:           ${feed.url}`);
      console.log(`* User:          ${user?.name}`);
      console.log(`=====================================`);
    }
  } catch (error) {
    console.log(`Couldn't get feeds: ${(error as Error).message}`)
  }
}