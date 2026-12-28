import { getPostsForUser } from "src/lib/db/queries/posts";
import { printPost } from "./utils";
import { User } from "src/lib/db/schema";

export async function handlerBrowse(cmdName: string, user: User, ...args: string[]) {
  let limit = 2;
  if (args.length > 0) {
    let specifiedLimit = parseInt(args[0]);
    if (specifiedLimit) {
      limit = specifiedLimit;
    } else {
      throw new Error(`usage: ${cmdName} [limit]`);
    }
  }
  const posts = await getPostsForUser(limit, user.id);
  if (posts.length === 0) {
    console.log(`There are no new posts for user ${user.name}`);
  }
  for (const post of posts) {
    printPost(post);
  }
}