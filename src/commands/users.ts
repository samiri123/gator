import { readConfig, setUser } from "src/config";
import { createUser, getUsers, resetUsers } from "src/lib/db/queries/users";
import { getUser } from "src/lib/db/queries/users";

export async function handlerRegister(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <user_name>`);
  }
  const username = args[0];
  const user = await createUser(username);
  if (!user) {
    throw new Error(`User ${username} not found`);
  }
  setUser(username);
  console.log(`User ${username} has been set.`);
}

export async function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <user_name>`);
  }
  const username = args[0];
  const existingUser = await getUser(username);
  if (!existingUser) {
    throw new Error("Please register first using the register command!");
  }
  setUser(username);
  console.log(`User ${username} has been set.`);
}

export async function handlerReset(cmdName: string, ...args: string[]) {
  try {
    await resetUsers();
    console.log("Reset of users table was successful");
  } catch (error) {
    throw new Error("User table reset didn't work.");
  }
}

export async function handlerGetUsers(cmdName: string, ...args: string[]) {
  const users = await getUsers();
  if (users.length === 0) {
    console.log("No users were found!");
    return;
  }
  console.log();
  for (const user of users) {
    const currentUser = readConfig().currentUserName;
    if (user.name === currentUser) {
      console.log(`* ${user.name} (current)`);
      continue;
    }
    console.log(`* ${user.name}`);
  }
  console.log();
}
