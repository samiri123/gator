import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName: string;
};

export function setUser(currentUserName: string) {
  writeConfig({ dbUrl: readConfig().dbUrl, currentUserName });
}

export function readConfig(): Config {
  return validateConfig(fs.readFileSync(getConfigFilePath(), "utf8"));
}

function getConfigFilePath() {
  const configFileName = ".gatorconfig.json";
  const homeDir = os.homedir();
  return path.join(homeDir, configFileName);
}

function writeConfig(cfg: Config) {
  fs.writeFileSync(
    getConfigFilePath(),
    JSON.stringify({
      db_url: cfg.dbUrl,
      current_user_name: cfg.currentUserName,
    }),
  );
}

function validateConfig(rawConfig: any): Config {
  const raw = JSON.parse(rawConfig);
  if (!Object.hasOwn(raw, "db_url")) {
    throw new Error("The rawConfig file does not have db_url as property");
  }

  return {
    dbUrl: raw.db_url,
    currentUserName: raw.current_user_name,
  };
}
