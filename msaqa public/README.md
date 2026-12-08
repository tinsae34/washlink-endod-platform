# msaqa Frontend

A modern React-based food delivery web app built with Vite and Tailwind CSS.

## Features

- 🍽️ Browse menu by categories
- 🛒 Shopping cart functionality  
- 💳 Payment integration with receipt upload
- 📱 Mobile-first responsive design
- 🎨 Orange & white branding theme
- 🔐 Phone-based authentication
- 📍 Delivery address management

## Tech Stack

- **React 18** - UI Framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - API calls
- **Lucide React** - Icons

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Backend Integration

This frontend connects to the backend API running on `http://localhost:5000`. Make sure the backend server is running before using the app.

## Available Routes

- `/` - Home page
- `/menu` - Browse menu with category filtering
- `/cart` - Shopping cart
- `/checkout` - Order checkout with payment
- `/profile` - User profile
- `/auth` - Login/Register

## Project Structure

```
src/
├── components/         # Reusable components
├── context/           # React context (state management)
├── pages/             # Page components
├── services/          # API service functions
└── main.jsx          # App entry point
```
