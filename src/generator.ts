import path from 'path';
import fs from 'fs-extra';
import ora from 'ora';
import chalk from 'chalk';
import Mustache from 'mustache';
import { execSync } from 'child_process';

interface ProjectConfig {
  projectName: string;
  database: 'postgres' | 'mongodb';
  api: 'rest' | 'graphql';
  auth: boolean;
  docker: boolean;
  ci: boolean;
}

export class ProjectGenerator {
  private config: ProjectConfig;
  private projectPath: string;
  private templatesPath: string;

  constructor(config: ProjectConfig) {
    this.config = config;
    this.projectPath = path.join(process.cwd(), config.projectName);
    this.templatesPath = path.join(__dirname, '..', 'templates');
  }

  async generate(): Promise<void> {
    const spinner = ora('Creating project structure...').start();

    try {
      // Create project directory
      await fs.ensureDir(this.projectPath);

      // Copy base template
      await this.copyBaseTemplate();

      // Copy specific templates based on choices
      await this.copySpecificTemplates();

      // Generate configuration files
      await this.generateConfigFiles();

      // Install dependencies
      spinner.text = 'Installing dependencies...';
      await this.installDependencies();

      // Setup database
      if (this.config.database === 'postgres') {
        await this.setupPostgres();
      } else {
        await this.setupMongodb();
      }

      // Generate Prisma client
      spinner.text = 'Generating Prisma client...';
      await this.generatePrismaClient();

      spinner.succeed('Project created successfully!');
    } catch (error) {
      spinner.fail('Failed to create project');
      throw error;
    }
  }

  private async copyBaseTemplate(): Promise<void> {
    const baseTemplatePath = path.join(this.templatesPath, 'base');
    await fs.copy(baseTemplatePath, this.projectPath);
  }

  private async copySpecificTemplates(): Promise<void> {
    const templateKey = `${this.config.api}-${this.config.database}`;
    const specificTemplatePath = path.join(this.templatesPath, templateKey);
    
    if (await fs.pathExists(specificTemplatePath)) {
      await fs.copy(specificTemplatePath, this.projectPath, { overwrite: true });
    }

    // Copy auth templates if enabled
    if (this.config.auth) {
      const authTemplatePath = path.join(this.templatesPath, 'auth');
      await fs.copy(authTemplatePath, this.projectPath, { overwrite: true });
    }

    // Copy Docker templates if enabled
    if (this.config.docker) {
      const dockerTemplatePath = path.join(this.templatesPath, 'docker');
      await fs.copy(dockerTemplatePath, this.projectPath, { overwrite: true });
    }

    // Copy CI templates if enabled
    if (this.config.ci) {
      const ciTemplatePath = path.join(this.templatesPath, 'ci');
      await fs.copy(ciTemplatePath, this.projectPath, { overwrite: true });
    }
  }

  private async generateConfigFiles(): Promise<void> {
    // Generate package.json
    const packageTemplate = await fs.readFile(
      path.join(this.templatesPath, 'package.json.mustache'),
      'utf8'
    );
    
    const packageJson = Mustache.render(packageTemplate, {
      projectName: this.config.projectName,
      hasGraphQL: this.config.api === 'graphql',
      hasPostgres: this.config.database === 'postgres',
      hasMongodb: this.config.database === 'mongodb',
      hasAuth: this.config.auth,
    });

    await fs.writeFile(
      path.join(this.projectPath, 'package.json'),
      packageJson
    );

    // Generate .env.example
    const envTemplate = await fs.readFile(
      path.join(this.templatesPath, 'env.example.mustache'),
      'utf8'
    );

    const envContent = Mustache.render(envTemplate, {
      projectName: this.config.projectName.toUpperCase().replace(/-/g, '_'),
      hasPostgres: this.config.database === 'postgres',
      hasMongodb: this.config.database === 'mongodb',
      hasAuth: this.config.auth,
    });

    await fs.writeFile(
      path.join(this.projectPath, '.env.example'),
      envContent
    );

    // Generate README.md
    const readmeTemplate = await fs.readFile(
      path.join(this.templatesPath, 'README.md.mustache'),
      'utf8'
    );

    const readmeContent = Mustache.render(readmeTemplate, {
      ...this.config,
      hasPostgres: this.config.database === 'postgres',
      hasMongodb: this.config.database === 'mongodb',
    });

    await fs.writeFile(
      path.join(this.projectPath, 'README.md'),
      readmeContent
    );
  }

  private async installDependencies(): Promise<void> {
    const packageManager = this.detectPackageManager();
    
    try {
      execSync(`${packageManager} install`, {
        cwd: this.projectPath,
        stdio: 'pipe',
      });
    } catch (error) {
      console.log(chalk.yellow('⚠️  Please run npm install manually in your project directory'));
    }
  }

  private async setupPostgres(): Promise<void> {
    // Copy Prisma schema for PostgreSQL
    const schemaPath = path.join(this.templatesPath, 'prisma', 'postgres.schema');
    const targetSchemaPath = path.join(this.projectPath, 'prisma', 'schema.prisma');
    
    if (await fs.pathExists(schemaPath)) {
      await fs.copy(schemaPath, targetSchemaPath);
    }
  }

  private async setupMongodb(): Promise<void> {
    // Copy Prisma schema for MongoDB
    const schemaPath = path.join(this.templatesPath, 'prisma', 'mongodb.schema');
    const targetSchemaPath = path.join(this.projectPath, 'prisma', 'schema.prisma');
    
    if (await fs.pathExists(schemaPath)) {
      await fs.copy(schemaPath, targetSchemaPath);
    }
  }

  private async generatePrismaClient(): Promise<void> {
    try {
      execSync('npx prisma generate', {
        cwd: this.projectPath,
        stdio: 'pipe',
      });
    } catch (error) {
      console.log(chalk.yellow('⚠️  Please run "npx prisma generate" manually'));
    }
  }

  private detectPackageManager(): string {
    const userAgent = process.env.npm_config_user_agent || '';
    
    if (userAgent.startsWith('yarn')) return 'yarn';
    if (userAgent.startsWith('pnpm')) return 'pnpm';
    
    return 'npm';
  }
}