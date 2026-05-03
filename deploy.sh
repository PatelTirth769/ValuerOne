#!/bin/bash

# ValueRone Deployment Script
# This script automates the deployment process to Netlify and Railway/Render

set -e  # Exit on error

echo "================================"
echo "ValueRone Deployment Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env files exist
check_env_files() {
    echo -e "${YELLOW}Checking environment files...${NC}"
    
    if [ ! -f ".env" ]; then
        echo -e "${RED}Error: .env file not found in root${NC}"
        echo "Copy .env.example to .env and fill in your configuration"
        exit 1
    fi
    
    if [ ! -f "server/.env" ]; then
        echo -e "${RED}Error: server/.env file not found${NC}"
        echo "Copy .env.example to server/.env and fill in your server configuration"
        exit 1
    fi
    
    if [ ! -f "client/.env.production" ]; then
        echo -e "${RED}Error: client/.env.production file not found${NC}"
        echo "Create client/.env.production with your API URL"
        exit 1
    fi
    
    echo -e "${GREEN}✓ All .env files found${NC}"
    echo ""
}

# Build frontend
build_frontend() {
    echo -e "${YELLOW}Building Angular frontend...${NC}"
    
    cd client
    npm install
    npm run build
    
    if [ -d "dist" ]; then
        echo -e "${GREEN}✓ Frontend build successful${NC}"
        cd ..
    else
        echo -e "${RED}✗ Frontend build failed${NC}"
        exit 1
    fi
    echo ""
}

# Deploy to Netlify
deploy_netlify() {
    echo -e "${YELLOW}Deploying to Netlify...${NC}"
    
    if ! command -v netlify &> /dev/null; then
        echo -e "${RED}Netlify CLI not found. Installing...${NC}"
        npm install -g netlify-cli
    fi
    
    cd client
    netlify deploy --prod --dir=dist
    cd ..
    
    echo -e "${GREEN}✓ Frontend deployed to Netlify${NC}"
    echo ""
}

# Deploy backend to Railway
deploy_railway() {
    echo -e "${YELLOW}Deploying to Railway...${NC}"
    
    if ! command -v railway &> /dev/null; then
        echo -e "${RED}Railway CLI not found. Installing...${NC}"
        npm install -g @railway/cli
    fi
    
    railway up
    
    echo -e "${GREEN}✓ Backend deployed to Railway${NC}"
    echo ""
}

# Menu
show_menu() {
    echo "What would you like to do?"
    echo ""
    echo "1) Check environment files"
    echo "2) Build frontend only"
    echo "3) Deploy frontend to Netlify"
    echo "4) Deploy backend to Railway"
    echo "5) Full deployment (frontend + backend)"
    echo "6) Exit"
    echo ""
    read -p "Enter your choice (1-6): " choice
}

# Main logic
main() {
    show_menu
    
    case $choice in
        1) check_env_files ;;
        2) check_env_files && build_frontend ;;
        3) check_env_files && build_frontend && deploy_netlify ;;
        4) deploy_railway ;;
        5) check_env_files && build_frontend && deploy_netlify && deploy_railway ;;
        6) echo "Exiting..." && exit 0 ;;
        *) echo -e "${RED}Invalid choice${NC}" && main ;;
    esac
}

main
