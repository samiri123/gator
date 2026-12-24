import { fetchFeed } from "src/feeds";

export async function handlerAgg(cmdName: string, ...args: string[]) {
  const rssFeed = await fetchFeed("https://www.wagslane.dev/index.xml");
  console.log(JSON.stringify(rssFeed));
}
