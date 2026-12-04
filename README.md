# CaloriesCounter

A full-stack nutrition, macronutrient, and hydration tracking web application built with ASP.NET Core, React, PostgreSQL, and Redis.

Designed to make daily diet tracking fast and structured: users get automatically calculated calorie and macro targets based on their body metrics and fitness goals, search real nutritional data via the USDA database with Redis caching for instant repeat lookups, log daily meals and water intake, and monitor progress through interactive charts.

## Live Demo

- **Web Application:** [calories-counter-app.vercel.app](https://calories-counter-app.vercel.app) *(click **Try Demo Account** on the login page for instant access with pre-seeded data - no registration required)*
- **REST API & Swagger UI:** [caloriescounter-ubie.onrender.com](https://caloriescounter-ubie.onrender.com)

> **Cold Start Note:** The backend is hosted on Render's free tier and spins down after 15 minutes of inactivity. The first request after a pause may take 30–50 seconds while the container wakes up; all subsequent requests respond immediately.


## Screenshots

### Daily Overview
Track remaining calories, macronutrient progress, daily water intake, and meals in one view.
![Daily Overview](docs/dashboard.png)

### Nutrition Analytics
Monitor 7-, 14-, and 30-day calorie trends, target consistency and macro distribution.
![Nutrition Analytics](docs/analytics.png)

### Food Search & Custom Products
Browse the built-in catalog, query the USDA database online with Redis caching, or create custom foods.
![Food Search](docs/food-search.png)

### Profile & Goal Targets
Manage user metrics and recalculate daily calorie, macro, and hydration targets on the fly.
![Profile](docs/profile.png)

## Key Features

- **Authentication & One-Click Demo:** JWT Bearer authentication, email verification and password reset via Brevo API, plus an instant pre-seeded Demo Account.
- **Food Search & Redis Caching:** Integration with the USDA FoodData Central API backed by Redis caching for fast repeat lookups, alongside custom user-created products.
- **Daily Nutrition & Hydration Log:** Meal logging by category (Breakfast, Lunch, Dinner, Snacks) with automatic calorie and macro breakdown (Protein, Carbs, Fats), daily water intake tracking, and quick-copy from previous days.
- **Personalized Targets:** Automated BMR/TDEE calorie and macro goal calculation based on user metrics, activity level, and fitness goal.
- **Interactive Analytics:** Visual charts tracking daily calorie intake, macro distribution, and hydration trends over time.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | C#, ASP.NET Core Minimal APIs (.NET 10), Entity Framework Core, FluentValidation, JWT Auth |
| **Database & Cache** | PostgreSQL (Neon), Redis (Upstash) |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, Axios |
| **Testing & DevOps** | xUnit, Docker, Docker Compose, Render (API), Vercel (Client) |

## Project Structure

```text
CaloriesCounter/
├── CaloriesCounter.Api/                # ASP.NET Core Minimal API, EF Core migrations, services & validators
│   ├── Data/                           # DbContext & DemoSeeder
│   ├── DTOs/                           # Request/response contracts
│   ├── Endpoints/                      # Modular Minimal API route groups
│   ├── Middleware/                     # Global exception handling middleware
│   ├── Migrations/                     # EF Core PostgreSQL migrations
│   ├── Models/                         # Domain entities
│   ├── Services/                       # Business logic, calculators, Redis cache & email integration
│   └── Validators/                     # FluentValidation rules
├── CaloriesCounter.Client/             # React + TypeScript + Vite frontend
│   └── src/
│       ├── api/                        # Axios client & API request modules
│       ├── components/                 # Reusable UI & feature components
│       ├── context/                    # Auth & global app state context
│       ├── hooks/                      # Custom React hooks
│       ├── pages/                      # Main application views (Dashboard, Analytics, Auth, Profile)
│       ├── types/                      # TypeScript interfaces & DTO types
│       └── utils/                      # Formatting & calculation helpers
├── CaloriesCounter.Tests/              # xUnit unit tests
│   ├── MetabolismCalculatorTests.cs    # BMR/TDEE calculation tests
│   └── NutritionCalculatorTests.cs     # Calorie & macro goal tests
├── Dockerfile                          # Multi-stage Docker build for the API
└── docker-compose.yml                  # One-command local stack (API + PostgreSQL + Redis)
```

## Running Locally

### 1. Clone the Repository

```bash
git clone https://github.com/rflx747/CaloriesCounter.git
cd CaloriesCounter
```

### 2. Start the Backend Stack (API + PostgreSQL + Redis)

Make sure [Docker Desktop](https://www.docker.com/products/docker-desktop/) is running, then execute from the repository root:

```bash
docker compose up --build
```

EF Core migrations and demo account seeding run automatically on startup. Once ready, Swagger UI is available at `http://localhost:5119`.

### 3. Start the Frontend

```bash
cd CaloriesCounter.Client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Running Tests

```bash
dotnet test
```
