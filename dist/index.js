#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const inquirer_1 = __importDefault(require("inquirer"));
const chalk_1 = __importDefault(require("chalk"));
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const generator_1 = require("./generator");
const utils_1 = require("./utils");
const program = new commander_1.Command();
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
    .action(async (projectName, options) => {
    console.log(chalk_1.default.cyan.bold('\n🚀 Welcome to make-nestjs-faf!'));
    console.log(chalk_1.default.gray('Let\'s create your NestJS API fast as fuck!\n'));
    try {
        // Collect project configuration
        const config = await collectConfiguration(projectName, options);
        // Validate project name and directory
        const projectPath = path_1.default.join(process.cwd(), config.projectName);
        if (await fs_extra_1.default.pathExists(projectPath)) {
            console.log(chalk_1.default.red(`❌ Directory "${config.projectName}" already exists!`));
            process.exit(1);
        }
        // Generate the project
        const generator = new generator_1.ProjectGenerator(config);
        await generator.generate();
        // Success message
        console.log(chalk_1.default.green.bold('\n🎉 Project created successfully!'));
        console.log(chalk_1.default.cyan('\n📋 Next steps:'));
        console.log(chalk_1.default.white(`  cd ${config.projectName}`));
        console.log(chalk_1.default.white(`  cp .env.example .env`));
        if (config.docker) {
            console.log(chalk_1.default.white(`  docker-compose up -d`));
        }
        console.log(chalk_1.default.white(`  npm run dev`));
        console.log(chalk_1.default.gray('\n📖 Check the README.md for more details!\n'));
    }
    catch (error) {
        console.error(chalk_1.default.red('❌ Error creating project:'), error);
        process.exit(1);
    }
});
async function collectConfiguration(projectName, options) {
    const questions = [];
    if (!projectName) {
        questions.push({
            type: 'input',
            name: 'projectName',
            message: 'Project name:',
            validate: utils_1.validateProjectName,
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
    const answers = await inquirer_1.default.prompt(questions);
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
//# sourceMappingURL=index.js.map