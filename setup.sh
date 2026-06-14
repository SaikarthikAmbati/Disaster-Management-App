#!/bin/bash
# DisasterLink Backend Setup Script

echo "🚀 DisasterLink Backend Setup"
echo "=============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm $(npm -v) detected"
echo ""

# Check .env file
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  Please edit .env with your database credentials:"
    echo "   DATABASE_URL=postgresql://user:password@localhost:5432/disasterlink"
    echo ""
    read -p "Press Enter to continue after updating .env..."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate
echo "✅ Prisma client generated"
echo ""

# Run migrations
echo "🗄️  Running database migrations..."
echo "This will create all tables in your PostgreSQL database"
read -p "Press Enter to continue with migrations..."
npx prisma migrate dev --name init
echo "✅ Database migrations completed"
echo ""

# Seed data
echo "🌱 Seeding demo data..."
read -p "Press Enter to seed demo data (optional)..."
npm run seed
echo "✅ Demo data seeded"
echo ""

echo "🎉 Setup complete!"
echo ""
echo "📝 Test Credentials:"
echo "   Admin Phone: +919876543210, PIN: 1234"
echo "   Volunteer Phone: +919876543215, PIN: 1234"
echo ""
echo "🚀 To start the server, run:"
echo "   npm start"
echo ""
echo "📚 API will be available at: http://localhost:3000"
echo "📖 See README.md for complete documentation"
