import { CommandsRegistry, registerCommand, runCommand } from "./command_registery";
import { handlerAgg } from "./commands/aggregate";
import { handlerBrowse } from "./commands/browse";
import { handlerFollow, handlerFollowing, handlerUnfollow } from "./commands/feed_follows";
import { handlerAddFeed, handlerFeeds } from "./commands/feeds";
import { handlerGetUsers, handlerLogin, handlerRegister, handlerReset } from "./commands/users";
import { middlewareLoggedIn } from "./middleware";

async function main() {
  const commandsRegistry: CommandsRegistry = {};
  const args = process.argv;
  const commandsArgs = args.slice(2);
  if (commandsArgs.length === 0) {
    console.log("usage: cli <command> [args...]");
    process.exit(1);
  }
  const cmdName = commandsArgs[0];
  const helperArgs = commandsArgs.slice(1);
  registerCommand(commandsRegistry, "login", handlerLogin);
  registerCommand(commandsRegistry, "register", handlerRegister);
  registerCommand(commandsRegistry, "reset", handlerReset);
  registerCommand(commandsRegistry, "users", handlerGetUsers);
  registerCommand(commandsRegistry, "agg", handlerAgg);
  registerCommand(commandsRegistry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(commandsRegistry, "feeds", handlerFeeds);
  registerCommand(commandsRegistry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(commandsRegistry, "following", middlewareLoggedIn(handlerFollowing));
  registerCommand(commandsRegistry, "unfollow", middlewareLoggedIn(handlerUnfollow));
  registerCommand(commandsRegistry, "browse", middlewareLoggedIn(handlerBrowse));
  try {
    await runCommand(commandsRegistry, cmdName, ...helperArgs);
    process.exit(0);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error running command ${cmdName}: ${error.message}`);
    } else {
      console.error(`Error running command ${cmdName}: ${error}`);
    }
    process.exit(1);
  }
}

main();