# Four of a Kind Finance

A modern expense tracking and financial management application for small businesses.

## Features

- 📊 **Dashboard** - Real-time KPIs, sales/expenses charts, and category breakdowns
- 💰 **Sales Tracking** - Record daily sales with payment method tracking
- 💸 **Expense Management** - Track expenses and purchases with categories and tags
- 🏦 **Debt Tracking** - Manage debts owed and receivable between businesses
- 📈 **Analytics** - Visual charts for sales trends, category spending, and profit margins
- 🌙 **Dark Mode** - Full dark mode support

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **State**: React Context + React Query
- **Backend**: Firebase Functions (Express.js)
- **Database**: Firebase Firestore
- **Hosting**: Firebase Hosting

## Getting Started

### Prerequisites

- Node.js 18+
- npm or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/Shafqath00/stlexpense.git
cd four-of-a-kind-finance

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Update .env with your API URL
```

### Development

```bash
# Start development server
npm run dev
```

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5001/your-project/us-central1/api
```

## Project Structure

```
src/
├── apis/           # API client and routes
├── components/     # Reusable UI components
│   ├── dashboard/  # Dashboard-specific components
│   ├── layout/     # Layout components (sidebar, nav)
│   └── ui/         # shadcn/ui components
├── contexts/       # React Context providers
├── hooks/          # Custom React hooks
├── lib/            # Utilities and types
└── pages/          # Page components
```

## License

MIT
