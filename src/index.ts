import { readConfig, setUser } from "./config";

function main() {
  setUser("Soliaman");
  console.log(readConfig());
}

main();