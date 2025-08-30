#!/bin/bash

# Script de publication pour make-nestjs-faf
set -e

echo "🚀 Starting publication process for make-nestjs-faf..."

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Run this script from the project root."
    exit 1
fi

# Vérifier que le build fonctionne
echo "📦 Building the project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please fix the errors before publishing."
    exit 1
fi

# Vérifier que les tests passent
echo "🧪 Running tests..."
npm test

if [ $? -ne 0 ]; then
    echo "❌ Tests failed. Please fix the failing tests before publishing."
    exit 1
fi

# Vérifier que nous sommes connectés à npm
echo "🔐 Checking npm authentication..."
npm whoami > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo "❌ Not logged in to npm. Please run 'npm login' first."
    exit 1
fi

# Demander la version
echo "📝 Current version: $(node -p "require('./package.json').version")"
echo "What version do you want to publish?"
echo "1) Patch (x.x.X)"
echo "2) Minor (x.X.x)" 
echo "3) Major (X.x.x)"
echo "4) Custom version"

read -p "Select option (1-4): " version_choice

case $version_choice in
    1)
        npm version patch
        ;;
    2)
        npm version minor
        ;;
    3)
        npm version major
        ;;
    4)
        read -p "Enter custom version: " custom_version
        npm version $custom_version
        ;;
    *)
        echo "❌ Invalid choice. Exiting."
        exit 1
        ;;
esac

# Récupérer la nouvelle version
new_version=$(node -p "require('./package.json').version")
echo "📋 New version will be: $new_version"

# Demander confirmation
read -p "🚀 Ready to publish v$new_version to npm? (y/N): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo "❌ Publication cancelled."
    exit 1
fi

# Publier sur npm
echo "📤 Publishing to npm..."
npm publish

if [ $? -eq 0 ]; then
    echo "✅ Successfully published make-nestjs-faf v$new_version to npm!"
    echo "🎉 Users can now install it with:"
    echo "   npm install -g make-nestjs-faf"
    echo "   npx make-nestjs-faf@$new_version"
    
    # Pusher les tags git
    echo "📤 Pushing git tags..."
    git push origin --tags
    
    echo "🏁 Publication process completed!"
else
    echo "❌ Publication failed. Please check the error messages above."
    exit 1
fi