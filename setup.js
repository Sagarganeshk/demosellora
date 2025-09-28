#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Sellora Marketplace Setup');
console.log('============================\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
    if (fs.existsSync(envExamplePath)) {
        fs.copyFileSync(envExamplePath, envPath);
        console.log('✅ Created .env file from env.example');
        console.log('⚠️  Please update the database credentials in .env file\n');
    } else {
        console.log('❌ env.example file not found');
        process.exit(1);
    }
} else {
    console.log('✅ .env file already exists\n');
}

// Create uploads directory
const uploadsDir = path.join(__dirname, 'backend', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('✅ Created backend/uploads directory');
} else {
    console.log('✅ backend/uploads directory already exists');
}

// Create a default product image placeholder
const defaultImagePath = path.join(uploadsDir, 'default-product.jpg');
if (!fs.existsSync(defaultImagePath)) {
    // Create a simple placeholder file
    fs.writeFileSync(defaultImagePath, '');
    console.log('✅ Created placeholder for default product image');
}

console.log('\n📋 Next Steps:');
console.log('1. Install dependencies: npm install');
console.log('2. Set up PostgreSQL database and run: psql -U postgres -d sellora_marketplace -f database/setup.sql');
console.log('3. Update database credentials in .env file');
console.log('4. Start backend: npm start');
console.log('5. Start frontend: serve frontend (or npx serve frontend)');
console.log('\n🎉 Setup complete! Happy coding!');

