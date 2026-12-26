import { CommandHandler, UserCommandHandler } from "./command_handler";
import { readConfig } from "./config";
import { getUser } from "./lib/db/queries/users";

export function middlewareLoggedIn(userCommandHandler: UserCommandHandler): CommandHandler {
  return async (cmdName, ...args): Promise<void> => {
    const currentUserName = readConfig().currentUserName;
    const user = await getUser(currentUserName);
    if (!user) {
      throw new Error(`User ${currentUserName} not found`);
    }
    if (user.name !== currentUserName) {
      throw new Error(`User ${user.name} is not equal to the logged in user ${currentUserName}`);
    }
    await userCommandHandler(cmdName, user, ...args);
  };
}