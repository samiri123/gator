import { fetchFeed } from "src/lib/api/feeds";
import { getNextFeedToFetch, markFeedFetched } from "src/lib/db/queries/feeds";
import { createPost } from "src/lib/db/queries/posts";
import { handleError, parseDuration } from "./utils";

export async function handlerAgg(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} time_between_reqs like 1s, 10m, 4h...`);
  }
  const time_between_reqs = args[0];
  const intervalInMs = parseDuration(time_between_reqs);
  console.log(`Collecting feeds every ${time_between_reqs}`);
  scrapeFeeds().catch(handleError);
  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, intervalInMs);
  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) {
    console.log("No new feeds available");
    return;
  }
  console.log("Found a feed to fetch!");
  const fetchedFeed = await fetchFeed(feed.url);
  if (!fetchedFeed) {
    throw new Error(`Feed with the url ${feed.url} could not be fetched`);
  }
  const markedFeed = await markFeedFetched(feed.id);
  if (!markedFeed) {
    throw new Error(`Feed with the url ${feed.url} could not be marked`);
  }
  for (const post of fetchedFeed.channel.items) {
    const result = await createPost(feed.id, post);
    const title = result.title;
    if (!result) {
      console.log(`Post with the title ${title} could not be added to the DB.`);
      return;
    }
    console.log(`Found post: %s`, title);
  }
  console.log(
    `Feed ${feed.name} collected, ${fetchedFeed.channel.items.length} posts found`,
  );
}
