# Gator CLI - Blog Aggregator

Gator is a command-line RSS feed aggregator and reader built with TypeScript, Node.js, and PostgreSQL using Drizzle ORM. It allows you to follow RSS feeds, collect blog posts on a background schedule, and browse recent posts directly from your terminal.

---

## Why Is It Set Up This Way?

### 1. Why `~/.gatorconfig.json` instead of `.env`?
CLI tools (such as `git`, `gh`, or `aws-cli`) store user configuration and active sessions in the user's home directory (e.g., `~/.gitconfig` or `~/.aws/config`).

- **Session State:** When you run `login` or `register`, the CLI programmatically updates `current_user_name` in your home config so subsequent commands remember who is logged in across runs.
- **Global Usability:** Storing settings in your home directory ensures that even if you compile and run the CLI globally from any folder on your machine, your database connection and active session stay intact.

### 2. Pre-Generated Migrations
The database schema changes have already been compiled into SQL migration files inside `src/lib/db/migrations/`. You do not need to generate new migrations; you only need to run the migrate command to apply them to your database instance.

---

## Prerequisites

Before running Gator, ensure you have the following installed:

1. **Node.js** (v18 or higher recommended) and **npm**
2. **PostgreSQL** running locally (or an accessible cloud instance such as Neon or Supabase)

---

## Setup Guide

### 1. Create a PostgreSQL Database
Connect to your PostgreSQL server and create a database for Gator:

```bash
createdb gator
```

*(Alternatively, run `CREATE DATABASE gator;` inside `psql`).*

---

### 2. Create the Configuration File
Gator expects a configuration file named `.gatorconfig.json` located in your user home directory:

- **Linux / macOS:** `~/.gatorconfig.json`
- **Windows:** `C:\Users\<YourUsername>\.gatorconfig.json`

Create this file and add your database connection string:

```json
{
  "db_url": "postgres://postgres:password@localhost:5432/gator?sslmode=disable",
  "current_user_name": ""
}
```

> **Note on Passwords:** If your local PostgreSQL instance does not require a password (e.g., default Homebrew on macOS), you can omit it: `postgres://localhost:5432/gator`. If your database user has a password, replace `postgres:password` with your credentials.

---

### 3. Install Dependencies & Run Migrations

From the project root:

```bash
# Install packages
npm install

# Apply database migrations
npm run migrate
```

---

## Running Gator & Testing Commands

To run commands, pass them through npm:

```bash
npm run start -- <command> [arguments...]
```

### Recommended Walkthrough to Test the App:

1. **Register a User:**  
   Registers a new user and automatically logs them in (updates `current_user_name` in `.gatorconfig.json`):
   ```bash
   npm run start -- register lane
   ```

2. **Add RSS Feeds:**  
   Add feeds to track. Adding a feed automatically makes the current user follow it:
   ```bash
   npm run start -- addfeed "Boot.dev Blog" "https://blog.boot.dev/index.xml"
   npm run start -- addfeed "Wired" "https://www.wired.com/feed/rss"
   ```

3. **List Feeds & Follows:**  
   Verify available feeds and see what you are currently following:
   ```bash
   npm run start -- feeds
   npm run start -- following
   ```

4. **Aggregate Posts (Scraper):**  
   Run the background aggregator to fetch and save posts from feeds. Specify the interval between scraping cycles (e.g., `10s`, `1m`):
   ```bash
   npm run start -- agg 15s
   ```
   *Leave this running in a terminal tab for a few cycles to collect posts into the database, then press `Ctrl+C` when done.*

5. **Browse Latest Posts:**  
   View the most recent posts from all the feeds you follow. You can provide an optional limit (defaults to 2):
   ```bash
   npm run start -- browse 5
   ```

6. **Switch Users:**  
   Test multi-user isolation by creating and logging into another user:
   ```bash
   npm run start -- register bob
   npm run start -- following
   # Bob follows no feeds yet!

   npm run start -- follow "https://blog.boot.dev/index.xml"
   npm run start -- browse 3
   ```