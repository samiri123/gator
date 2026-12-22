import { CommandsRegistry, registerCommand, runCommand } from "./command_registery";
import { readConfig, setUser } from "./config";
import { handlerLogin } from "./handler_login";

function main() {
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
  try {
    runCommand(commandsRegistry, cmdName, ...helperArgs);  
  } catch (error) {
    console.log(`Something went wrong: ${(error as Error).message}`)
    process.exit(1);
  }
  
}

main();