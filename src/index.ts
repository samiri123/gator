import { CommandsRegistry, registerCommand, runCommand } from "./command_registery";
import { handlerAddFeed, handlerAgg, handlerFeeds, handlerFollow, handlerFollowing } from "./commands/feeds";
import { handlerRegister, handlerLogin, handlerReset, handlerGetUsers } from "./commands/users";
import { readConfig, setUser } from "./config";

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
  registerCommand(commandsRegistry, "addfeed", handlerAddFeed);
  registerCommand(commandsRegistry, "feeds", handlerFeeds);
  registerCommand(commandsRegistry, "follow", handlerFollow);
  registerCommand(commandsRegistry, "following", handlerFollowing);
  try {
    await runCommand(commandsRegistry, cmdName, ...helperArgs);
    process.exit(0);
  } catch (error) {
    console.error(`Something went wrong: ${(error as Error).message}`)
    process.exit(1);
  }
}

main();