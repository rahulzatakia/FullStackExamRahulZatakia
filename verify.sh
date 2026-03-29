#!/bin/bash

echo "🔍 Project Structure Verification"
echo "=================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
    else
        echo -e "${RED}✗${NC} $1"
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
    else
        echo -e "${RED}✗${NC} $1/"
    fi
}

echo "Backend Structure:"
echo "-----------------"
check_dir "backend/src"
check_dir "backend/src/models"
check_dir "backend/src/models/sql"
check_dir "backend/src/models/mongodb"
check_dir "backend/src/controllers"
check_dir "backend/src/routes"
check_dir "backend/src/middleware"
check_dir "backend/src/config"
check_dir "backend/src/tests"
check_file "backend/package.json"
check_file "backend/.env.example"
check_file "backend/README.md"
check_file "backend/Dockerfile"

echo ""
echo "Frontend Structure:"
echo "------------------"
check_dir "frontend/app"
check_dir "frontend/components"
check_dir "frontend/context"
check_dir "frontend/utils"
check_dir "frontend/styles"
check_file "frontend/package.json"
check_file "frontend/.env.example"
check_file "frontend/README.md"
check_file "frontend/Dockerfile"
check_file "frontend/tsconfig.json"
check_file "frontend/next.config.js"

echo ""
echo "Root Configuration:"
echo "------------------"
check_file "README.md"
check_file "docker-compose.yml"
check_file ".gitignore"
check_file "docs/CHECKLIST.md"

echo ""
echo "✅ Verification complete!"
