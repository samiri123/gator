import { setUser } from "./config"

export function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    throw new Error("login command expects one argument: username")
  }
  const username = args[0];
  setUser(username);
  console.log(`User ${username} has been set.`);
}