"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectGenerator = void 0;
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const ora_1 = __importDefault(require("ora"));
const chalk_1 = __importDefault(require("chalk"));
const mustache_1 = __importDefault(require("mustache"));
const child_process_1 = require("child_process");
class ProjectGenerator {
    constructor(config) {
        this.config = config;
        this.projectPath = path_1.default.join(process.cwd(), config.projectName);
        this.templatesPath = path_1.default.join(__dirname, '..', 'templates');
    }
    async generate() {
        const spinner = (0, ora_1.default)('Creating project structure...').start();
        try {
            // Create project directory
            await fs_extra_1.default.ensureDir(this.projectPath);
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
            }
            else {
                await this.setupMongodb();
            }
            // Generate Prisma client
            spinner.text = 'Generating Prisma client...';
            await this.generatePrismaClient();
            spinner.succeed('Project created successfully!');
        }
        catch (error) {
            spinner.fail('Failed to create project');
            throw error;
        }
    }
    async copyBaseTemplate() {
        const baseTemplatePath = path_1.default.join(this.templatesPath, 'base');
        await fs_extra_1.default.copy(baseTemplatePath, this.projectPath);
    }
    async copySpecificTemplates() {
        const templateKey = `${this.config.api}-${this.config.database}`;
        const specificTemplatePath = path_1.default.join(this.templatesPath, templateKey);
        if (await fs_extra_1.default.pathExists(specificTemplatePath)) {
            await fs_extra_1.default.copy(specificTemplatePath, this.projectPath, { overwrite: true });
        }
        // Copy auth templates if enabled
        if (this.config.auth) {
            const authTemplatePath = path_1.default.join(this.templatesPath, 'auth');
            await fs_extra_1.default.copy(authTemplatePath, this.projectPath, { overwrite: true });
        }
        // Copy Docker templates if enabled
        if (this.config.docker) {
            const dockerTemplatePath = path_1.default.join(this.templatesPath, 'docker');
            await fs_extra_1.default.copy(dockerTemplatePath, this.projectPath, { overwrite: true });
        }
        // Copy CI templates if enabled
        if (this.config.ci) {
            const ciTemplatePath = path_1.default.join(this.templatesPath, 'ci');
            await fs_extra_1.default.copy(ciTemplatePath, this.projectPath, { overwrite: true });
        }
    }
    async generateConfigFiles() {
        // Generate package.json
        const packageTemplate = await fs_extra_1.default.readFile(path_1.default.join(this.templatesPath, 'package.json.mustache'), 'utf8');
        const packageJson = mustache_1.default.render(packageTemplate, {
            projectName: this.config.projectName,
            hasGraphQL: this.config.api === 'graphql',
            hasPostgres: this.config.database === 'postgres',
            hasMongodb: this.config.database === 'mongodb',
            hasAuth: this.config.auth,
        });
        await fs_extra_1.default.writeFile(path_1.default.join(this.projectPath, 'package.json'), packageJson);
        // Generate .env.example
        const envTemplate = await fs_extra_1.default.readFile(path_1.default.join(this.templatesPath, 'env.example.mustache'), 'utf8');
        const envContent = mustache_1.default.render(envTemplate, {
            projectName: this.config.projectName.toUpperCase().replace(/-/g, '_'),
            hasPostgres: this.config.database === 'postgres',
            hasMongodb: this.config.database === 'mongodb',
            hasAuth: this.config.auth,
        });
        await fs_extra_1.default.writeFile(path_1.default.join(this.projectPath, '.env.example'), envContent);
        // Generate README.md
        const readmeTemplate = await fs_extra_1.default.readFile(path_1.default.join(this.templatesPath, 'README.md.mustache'), 'utf8');
        const readmeContent = mustache_1.default.render(readmeTemplate, {
            ...this.config,
            hasPostgres: this.config.database === 'postgres',
            hasMongodb: this.config.database === 'mongodb',
        });
        await fs_extra_1.default.writeFile(path_1.default.join(this.projectPath, 'README.md'), readmeContent);
    }
    async installDependencies() {
        const packageManager = this.detectPackageManager();
        try {
            (0, child_process_1.execSync)(`${packageManager} install`, {
                cwd: this.projectPath,
                stdio: 'pipe',
            });
        }
        catch (error) {
            console.log(chalk_1.default.yellow('⚠️  Please run npm install manually in your project directory'));
        }
    }
    async setupPostgres() {
        // Copy Prisma schema for PostgreSQL
        const schemaPath = path_1.default.join(this.templatesPath, 'prisma', 'postgres.schema');
        const targetSchemaPath = path_1.default.join(this.projectPath, 'prisma', 'schema.prisma');
        if (await fs_extra_1.default.pathExists(schemaPath)) {
            await fs_extra_1.default.copy(schemaPath, targetSchemaPath);
        }
    }
    async setupMongodb() {
        // Copy Prisma schema for MongoDB
        const schemaPath = path_1.default.join(this.templatesPath, 'prisma', 'mongodb.schema');
        const targetSchemaPath = path_1.default.join(this.projectPath, 'prisma', 'schema.prisma');
        if (await fs_extra_1.default.pathExists(schemaPath)) {
            await fs_extra_1.default.copy(schemaPath, targetSchemaPath);
        }
    }
    async generatePrismaClient() {
        try {
            (0, child_process_1.execSync)('npx prisma generate', {
                cwd: this.projectPath,
                stdio: 'pipe',
            });
        }
        catch (error) {
            console.log(chalk_1.default.yellow('⚠️  Please run "npx prisma generate" manually'));
        }
    }
    detectPackageManager() {
        const userAgent = process.env.npm_config_user_agent || '';
        if (userAgent.startsWith('yarn'))
            return 'yarn';
        if (userAgent.startsWith('pnpm'))
            return 'pnpm';
        return 'npm';
    }
}
exports.ProjectGenerator = ProjectGenerator;
//# sourceMappingURL=generator.js.map