interface ProjectConfig {
    projectName: string;
    database: 'postgres' | 'mongodb';
    api: 'rest' | 'graphql';
    auth: boolean;
    docker: boolean;
    ci: boolean;
}
export declare class ProjectGenerator {
    private config;
    private projectPath;
    private templatesPath;
    constructor(config: ProjectConfig);
    generate(): Promise<void>;
    private copyBaseTemplate;
    private copySpecificTemplates;
    private generateConfigFiles;
    private installDependencies;
    private setupPostgres;
    private setupMongodb;
    private generatePrismaClient;
    private detectPackageManager;
}
export {};
//# sourceMappingURL=generator.d.ts.map