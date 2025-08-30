"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateProjectName = validateProjectName;
exports.toPascalCase = toPascalCase;
exports.toCamelCase = toCamelCase;
exports.toKebabCase = toKebabCase;
function validateProjectName(name) {
    if (!name) {
        return 'Project name is required';
    }
    if (!/^[a-z0-9-_]+$/.test(name)) {
        return 'Project name can only contain lowercase letters, numbers, hyphens and underscores';
    }
    if (name.startsWith('-') || name.startsWith('_')) {
        return 'Project name cannot start with a hyphen or underscore';
    }
    if (name.length < 2) {
        return 'Project name must be at least 2 characters long';
    }
    if (name.length > 50) {
        return 'Project name must be less than 50 characters';
    }
    // Check if it's a reserved npm name
    const reservedNames = ['node_modules', 'package', 'package.json', 'npm', 'yarn', 'pnpm'];
    if (reservedNames.includes(name)) {
        return `"${name}" is a reserved name`;
    }
    return true;
}
function toPascalCase(str) {
    return str
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join('');
}
function toCamelCase(str) {
    const pascal = toPascalCase(str);
    return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}
function toKebabCase(str) {
    return str
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .toLowerCase();
}
//# sourceMappingURL=utils.js.map