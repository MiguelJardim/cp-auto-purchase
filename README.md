# CP Auto Purchase

A self-hosted scheduler that automates ticket purchases on the Comboios de Portugal website. Schedule a purchase in advance through the web UI, and the app will open a browser at the exact time, log in, search for the train, and navigate to the payment page — leaving the payment step for you to complete manually.

---

## Quick start (Docker)

### 1. Clone and configure

```bash
git clone https://github.com/your-username/cp-auto-purchase.git
cd cp-auto-purchase
cp .env.example .env
```

Edit `.env` and fill in your credentials:

```env
EMAIL=your@email.com
PASSWORD=yourpassword
CP_CARD_NUMBER=123456789
CITIZEN_CARD_NUMBER=12345678
```

### 2. Build and run

```bash
docker-compose up -d
```

The first build downloads browser dependencies and takes a few minutes. Subsequent starts are fast.

Open **http://localhost:3000** in your browser.

### 3. Schedule a purchase

1. Click **New Purchase**
2. Fill in origin, destination, travel date, and desired departure time
3. Set the date and time when the automation should start (a few minutes before ticket sales open)
4. Click **Schedule Purchase**

When the scheduled time arrives, the app launches a headless Chromium browser, logs in, searches for your train, and navigates to the payment page. Complete the payment on the CP website yourself.

> **Note:** Because the browser runs headless inside Docker, you cannot see it. The automation will reach the payment step and wait 10 minutes before closing. Plan to visit the CP website yourself at that time to complete the purchase in a fresh session, or run the app [locally](#running-locally) where the browser opens visibly on your desktop.

### Updating

```bash
docker-compose pull
docker-compose up -d --build
```

Data (scheduled purchases) is stored in a named Docker volume and persists across updates.

---

## Configuration

All configuration is done via environment variables, set in `.env`:

| Variable | Required | Description |
|---|---|---|
| `EMAIL` | Yes | CP login email |
| `PASSWORD` | Yes | CP login password |
| `CP_CARD_NUMBER` | Yes | CP card number |
| `CITIZEN_CARD_NUMBER` | Yes | Portuguese citizen card number |
| `PORT` | No | Server port (default: `3000`) |

---

## Running locally

Useful for development or when you want the browser to open visibly on your desktop.

### Prerequisites

- Node.js 22+
- npm

### Setup

```bash
# Install root dependencies (server + Playwright)
npm install
npm run setup        # downloads Playwright browsers

# Install client dependencies
cd client && npm install && cd ..
```

### Run (dev mode — hot reload on both sides)

```bash
cp .env.example .env  # fill in credentials
npm run dev
```

- **Frontend** (Angular dev server with HMR): http://localhost:4200
- **API** (Express): http://localhost:3000

### Run (production-like)

```bash
cd client && node_modules/.bin/ng build && cd ..
npm run server
```

The Express server serves both the API and the Angular app on port 3000.

---

## Project structure

```
cp-auto-purchase/
├── client/               Angular frontend
│   └── src/app/
│       └── purchases/    Purchase list + create form
├── server/               Express API + Playwright automation
│   ├── pages/            Playwright page objects
│   │   ├── loginPage.ts
│   │   ├── mainPage.ts
│   │   ├── passengerInformationPage.ts
│   │   └── searchResultsPage.ts
│   ├── config.ts         Environment variable loader
│   ├── purchaseRunner.ts Playwright orchestration
│   ├── scheduler.ts      node-schedule job manager
│   ├── server.ts         Express API server
│   └── store.ts          JSON file persistence
├── Dockerfile
├── docker-compose.yml
└── .env.example
```
