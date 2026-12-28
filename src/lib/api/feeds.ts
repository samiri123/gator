import { XMLParser } from "fast-xml-parser";
import z from "zod";

const RSSItemSchema = z.object({
  title: z.string().min(1),
  link: z.httpUrl(),
  description: z.string().optional(),
  pubDate: z.string().optional(),
});

const RSSFeedSchema = z.object({
  channel: z.object({
    title: z.string().min(1),
    link: z.httpUrl(),
    description: z.string().min(1),
    item: z.preprocess(
      (val) => {
        if (!val) return [];
        return Array.isArray(val) ? val : [val];
      },
      z.array(z.unknown()).transform((items) =>
        items.flatMap((entry) => {
          const parsed = RSSItemSchema.safeParse(entry);
          if (!parsed.success) console.log(parsed.error.issues);
          //Only valid and already parsed items should stay
          return parsed.success ? [parsed.data] : [];
        })
      )
    ),
  }).transform(({item, ...rest})=>({...rest, items: item})),
});

export type RSSItem = z.infer<typeof RSSItemSchema>;
export type RSSFeed = z.infer<typeof RSSFeedSchema>;

export async function fetchFeed(fetchURL: string): Promise<RSSFeed> {
  try {
    const response = await fetch(fetchURL, {
      method: "GET",
      mode: "cors",
      headers: {
        "User-Agent": "gator",
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${fetchURL}`);
    }
    const xmlFeed = await response.text();
    const parser = new XMLParser({ processEntities: false, parseTagValue: false });
    const jsFeed = parser.parse(xmlFeed);
    if (!jsFeed.rss?.channel) {
      throw new Error("Not an RSS feed (missing <rss><channel>)");
    }
    return RSSFeedSchema.parse(jsFeed.rss);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(
        `A error accored during the fetching of a feed: ${(error as Error).message}`,
      );
    }
    throw `Something went wrong the fetch of the feed: ${(error as Error).message}`;
  }
}
