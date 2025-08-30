#!/usr/bin/env node

import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import path from 'path';
import fs from 'fs-extra';
import { ProjectGenerator } from './generator';
import { validateProjectName } from './utils';

const program = new Command();

interface CliOptions {
  projectName?: string;
  database?: 'postgres' | 'mongodb';
  api?: 'rest' | 'graphql';
  auth?: boolean;
  docker?: boolean;
  ci?: boolean;
}

program
  .name('make-nestjs-faf')
  .description('Create NestJS APIs fast as fuck 🚀')
  .version('1.0.0')
  .argument('[project-name]', 'name of the project')
  .option('-d, --database <type>', 'database type (postgres|mongodb)')
  .option('-a, --api <type>', 'API type (rest|graphql)')
  .option('--no-auth', 'skip authentication setup')
  .option('--no-docker', 'skip Docker setup')
  .option('--no-ci', 'skip GitHub Actions setup')
  .action(async (projectName: string, options: CliOptions) => {
    console.log(chalk.cyan.bold('\n🚀 Welcome to make-nestjs-faf!'));
    console.log(chalk.gray('Let\'s create your NestJS API fast as fuck!\n'));

    try {
      // Collect project configuration
      const config = await collectConfiguration(projectName, options);
      
      // Validate project name and directory
      const projectPath = path.join(process.cwd(), config.projectName);
      
      if (await fs.pathExists(projectPath)) {
        console.log(chalk.red(`❌ Directory "${config.projectName}" already exists!`));
        process.exit(1);
      }

      // Generate the project
      const generator = new ProjectGenerator(config);
      await generator.generate();

      // Success message
      console.log(chalk.green.bold('\n🎉 Project created successfully!'));
      console.log(chalk.cyan('\n📋 Next steps:'));
      console.log(chalk.white(`  cd ${config.projectName}`));
      console.log(chalk.white(`  cp .env.example .env`));
      
      if (config.docker) {
        console.log(chalk.white(`  docker-compose up -d`));
      }
      
      console.log(chalk.white(`  npm run dev`));
      console.log(chalk.gray('\n📖 Check the README.md for more details!\n'));

    } catch (error) {
      console.error(chalk.red('❌ Error creating project:'), error);
      process.exit(1);
    }
  });

async function collectConfiguration(projectName: string, options: CliOptions) {
  const questions: any[] = [];

  if (!projectName) {
    questions.push({
      type: 'input',
      name: 'projectName',
      message: 'Project name:',
      validate: validateProjectName,
    });
  }

  if (!options.database) {
    questions.push({
      type: 'list',
      name: 'database',
      message: 'Choose your database:',
      choices: [
        { name: '🐘 PostgreSQL', value: 'postgres' },
        { name: '🍃 MongoDB', value: 'mongodb' },
      ],
    });
  }

  if (!options.api) {
    questions.push({
      type: 'list',
      name: 'api',
      message: 'Choose your API type:',
      choices: [
        { name: '🔗 REST API', value: 'rest' },
        { name: '📊 GraphQL', value: 'graphql' },
      ],
    });
  }

  const answers = await inquirer.prompt(questions);

  return {
    projectName: projectName || answers.projectName,
    database: options.database || answers.database,
    api: options.api || answers.api,
    auth: options.auth !== false,
    docker: options.docker !== false,
    ci: options.ci !== false,
  };
}

program.parse();