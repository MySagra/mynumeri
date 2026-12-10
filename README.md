<div align="center">

<p align="center">
  <img src="public/banner.png" alt="Banner" width="100%" />
</p>

# 🔢 MyNumeri

**Real-time Order Display & Queue Management System**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Next.js](https://img.shields.io/badge/Next.js-16.0-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)

[Features](#-features) • [Installation](#-installation) • [Docker](#-docker-deployment) • [Tech Stack](#-tech-stack) • [Contributing](#-contributing)

</div>

---

## 📖 About

**MyNumeri** is a real-time order queue display system built with Next.js. Designed for restaurants, cafes, and food events like sagre and festivals, it provides a public-facing screen showing customers when their order is ready, and an internal management panel for staff to advance orders through each preparation stage.

Part of the **MySagra** ecosystem, MyNumeri integrates seamlessly with backend services to deliver a complete order tracking solution.

## ✨ Features

### 🎯 Core Functionality
- **Customer Display Screen** — public screen showing order numbers by pickup station with automatic pagination
- **Staff Manager Panel** — advance orders at each pickup station through *In Preparation* → *Ready* → *Picked Up* stages
- **Real-time Updates** — instant order state changes via Server-Sent Events (SSE)
- **Centralized Monitors** — monitors (displays) are configured on the MySagra backend (`GET /v1/displays`); each device picks which monitor to show
- **Display Notices** — per-monitor scrolling banner at the bottom of the display screen, edited from the manager panel (max 250 characters)
- **Workday-aware Filtering** — orders are automatically scoped to the current day's shift (08:00–07:59)

### 🖥️ Monitors & Display Modes
Each monitor defines its pickup stations, view mode, number zoom (50–200%) and notice. The view mode comes from the backend:
- **`READY`** — shows orders ready for pickup at each station
- **`PREPARING`** — shows orders being prepared at each station
- **`HYBRID`** — shows both stages per station (falls back to preparation with more than three stations)

Zoom and notice changes are pushed live to every client through the `display-update` SSE event.

- **Monitor picker** — the manager remembers its chosen monitor (localStorage); the display asks for the monitor every time it is opened or reloaded
- **Open manager option** — the picker can also open the manager panel for the selected monitor in one step

Orders without a pickup station are not displayed.

### 🎨 User Experience
- **Modern UI** — built with shadcn/ui components and Radix UI primitives
- **Dark/Light Mode** — theme switching with next-themes
- **Internationalization** — Italian and English UI (i18next)
- **Auto Pagination** — cycles through pages automatically when orders overflow the grid
- **Progress Bar** — animated countdown showing time until next page turn
- **Responsive Layout** — optimized for large TV/monitor displays

### 🔐 Security & Authentication
- **Backend Sessions** — login goes through the MySagra backend; the session is kept in an HTTP-only cookie
- **Protected Routes** — `/manager` and `/settings` require login (enforced by `proxy.ts`)
- **Display API Key** — the `/display` page opens without login using a read-only `DISPLAY` API key (`ms_ds_…`) created in the MySagra panel; if the key is missing or rejected, the display shows an explanatory alert instead of the login

## 🚀 Installation

### Prerequisites

- **Node.js** 20.x or higher
- **npm** or **yarn**
- Access to MySagra backend API

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/MySagra/mynumeri.git
   cd mynumeri
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the project root (see `.env.template`):
   ```env
   # Backend API URL
   API_URL=http://mysagra-backend:4300

   # DISPLAY API key (ms_ds_) created in the MySagra panel: opens /display without login
   DISPLAY_API_KEY=ms_ds_your-display-api-key-here
   ```

   > **Note**: `API_URL` and `DISPLAY_API_KEY` are used server-side only and are never exposed to the client. Sagra name, time zone and ticket number display (`tickets.showNumbers`) are read from the backend's centralized settings (`GET /v1/settings`) and updated live through the `settings-update` SSE event.

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3033](http://localhost:3033)

## 🐳 Docker Deployment

MyNumeri includes full Docker support for production deployments.

### Using Docker Compose

1. **Ensure you have a `.env` file configured** (see Installation section)

2. **Build and run the container**
   ```bash
   docker compose up -d
   ```

3. **Access the application**

   The application will be available at [http://localhost:3033](http://localhost:3033)

### Docker Configuration

The application uses a multi-stage Dockerfile for optimized builds:
- **Dependencies stage** — installs npm packages
- **Builder stage** — builds the Next.js application
- **Runner stage** — minimal production image running as a non-root user

The container connects to the `mysagra_default` external network to communicate with the backend.

```bash
# Create the network if it doesn't exist yet
docker network create mysagra_default
```

## 🛠️ Tech Stack

### Frontend Framework
- **[Next.js 16](https://nextjs.org/)** — React framework with App Router
- **[React 19](https://reactjs.org/)** — UI library
- **[TypeScript 5](https://www.typescriptlang.org/)** — type safety

### UI Components & Styling
- **[shadcn/ui](https://ui.shadcn.com/)** — re-usable component library
- **[Radix UI](https://www.radix-ui.com/)** — unstyled, accessible components
- **[Tailwind CSS 4](https://tailwindcss.com/)** — utility-first CSS framework
- **[Lucide React](https://lucide.dev/)** — icon library

### Forms & Validation
- **[React Hook Form](https://react-hook-form.com/)** — form state management
- **[Zod](https://zod.dev/)** — schema validation
- **[@hookform/resolvers](https://github.com/react-hook-form/resolvers)** — form validation integration

### Internationalization
- **[i18next](https://www.i18next.com/)** + **[react-i18next](https://react.i18next.com/)** — Italian/English translations

### Real-time & API
- **[@microsoft/fetch-event-source](https://github.com/Azure/fetch-event-source)** — Server-Sent Events support
- **Next.js API Routes** — server-side proxy to backend

### Utilities
- **[clsx](https://github.com/lukeed/clsx)** — conditional className utility
- **[tailwind-merge](https://github.com/dcastil/tailwind-merge)** — merge Tailwind classes
- **[sonner](https://sonner.emilkowal.ski/)** — toast notifications
- **[vaul](https://vaul.emilkowal.ski/)** — drawer component
- **[@teispace/next-themes](https://www.npmjs.com/package/@teispace/next-themes)** — dark/light mode

## 📁 Project Structure

```
mynumeri/
├── app/
│   ├── (login)/           # Login page
│   ├── 500/               # Error page
│   ├── api/               # API routes (proxy to backend: orders, stations, displays, settings, SSE)
│   ├── display/           # Public customer display screen
│   ├── manager/           # Staff order management panel
│   └── settings/          # App settings page
├── actions/               # Server actions (login/logout)
├── components/
│   ├── display/           # Display screen components (incl. API key alert)
│   ├── login/             # Login card and form
│   ├── manager/           # Manager panel components
│   ├── settings/          # Settings card components
│   └── ui/                # Base UI components (shadcn/ui)
├── hooks/                 # Custom React hooks
├── lib/                   # Auth, monitors, SSE, settings, i18n and shared utilities
├── types/                 # TypeScript type definitions
├── utils/                 # Shared utility functions
├── public/                # Static assets
├── proxy.ts               # Route protection for /manager and /settings
├── Dockerfile             # Docker configuration
└── docker-compose.yml     # Docker Compose configuration
```

## 📄 Pages

| Route | Description | Access |
|-------|-------------|--------|
| `/` | Login | Public |
| `/manager` | Staff order management panel | Authenticated |
| `/display` | Customer display screen (title "MyDisplay") | Login or `DISPLAY_API_KEY` |
| `/settings` | General info (read-only), monitor zoom & appearance | Authenticated |

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3033 |
| `npm run build` | Build production bundle |
| `npm start` | Start production server on port 3033 |
| `npm run lint` | Run ESLint for code quality |

## 🔧 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `API_URL` | Backend API URL (server-side only) | `http://mysagra-backend:4300` |
| `DISPLAY_API_KEY` | Read-only `DISPLAY` API key for the `/display` page (server-side only) | `ms_ds_…` |

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork the repository**

2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Commit your changes**
   ```bash
   git commit -m 'Add some amazing feature'
   ```

4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```

5. **Open a Pull Request**

### Development Guidelines

- Follow the existing code style and conventions
- Write meaningful commit messages
- Update documentation for significant changes
- Test your changes thoroughly before submitting
- Ensure TypeScript types are properly defined

## 📄 License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**.

This means:
- ✅ You can use, modify, and distribute this software
- ✅ You must disclose source code of any modifications
- ✅ You must license derivative works under AGPL-3.0
- ✅ Network use counts as distribution (must provide source)

See the [LICENSE](LICENSE) file for full details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/) by Vercel
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Part of the [MySagra](https://github.com/MySagra) ecosystem

## 📞 Support

If you encounter any issues or have questions:

- 🐛 [Open an issue](https://github.com/MySagra/mynumeri/issues)
- 💬 Check existing issues for solutions
- 📧 Contact the MySagra team

---

<div align="center">

**Made with ❤️ by the MySagra Team**

[⬆ Back to Top](#-mynumeri)

</div>
