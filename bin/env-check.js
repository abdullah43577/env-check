#!/usr/bin/env node

const { Command } = require("commander");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const chalk = require("chalk");

const program = new Command();

program.name("env-check").description("Validate .env against .env.example").version("1.0.0");

program.action(() => {
  const envPath = path.resolve(process.cwd(), ".env");
  const examplePath = path.resolve(process.cwd(), ".env.example");

  if (!fs.existsSync(examplePath)) {
    console.log(chalk.red("❌ .env.example not found"));
    process.exit(1);
  }

  const exampleVars = dotenv.parse(fs.readFileSync(examplePath)); // Record<string, string>
  //   console.log(exampleVars, "exampleVars");

  const envVars = fs.existsSync(envPath) ? dotenv.parse(fs.readFileSync(envPath)) : {}; // Record<string, string>

  //   console.log(envVars, "envVars");

  const missing = Object.keys(exampleVars).filter(key => !(key in envVars)); // check missing keys in envVars

  const extra = Object.keys(envVars).filter(key => !(key in exampleVars)); // check extra keys in envVars

  if (missing.length === 0 && extra.length === 0) {
    console.log(chalk.green("✅ Environment variables are valid"));
    process.exit(0);
  }

  if (missing.length) {
    console.log(chalk.red("\nMissing variables:"));
    missing.forEach(key => {
      console.log(chalk.red(`  - ${key}`));
    });
  }

  if (extra.length) {
    console.log(chalk.yellow("\nExtra variables not in .env.example:"));
    extra.forEach(key => {
      console.log(chalk.yellow(`  - ${key}`));
    });
  }

  process.exit(1);
});

program.parse();
