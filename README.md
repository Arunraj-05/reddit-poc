# B2B Reddit Publishing POC (Devvit Bridge Architecture)

This project is a Proof of Concept (POC) for a B2B SaaS application that publishes content natively to Reddit. Because traditional Reddit OAuth Client IDs have heavy restrictions and rate limits, this architecture utilizes a **Native Devvit Bridge**.

## 🏗️ Architecture Overview

Our application is split into a "Monorepo" structure with three main components:

1. **Frontend Dashboard (`/frontend`)**: A React/Vite application styled with Tailwind CSS. It provides a clean scheduling interface where users can write drafts (using Markdown) and target specific subreddits.
2. **SaaS Proxy API (`/backend/server.js`)**: An Express server that acts as your SaaS orchestration layer. It receives the draft from the frontend and forwards it securely to the Devvit App using an internal webhook bridge token.
3. **Devvit App (`/backend/src/server/index.ts`)**: This is the application that will ultimately run *inside* Reddit's servers. It exposes a secure Webhook (`POST /api/webhook-publish`) that validates the bridge token and uses the native `reddit.submitPost()` SDK to post the draft natively.

---

## 🚀 How to Run the Application Locally

Follow these step-by-step instructions to spin up the local development environment.

### Step 1: Configure Environment Variables
You need a `.env` file at the absolute root of the project (`/reddit-poc/.env`).
Make sure it looks exactly like this:
```env
# The secret token used to authenticate your Proxy with your Devvit App
INTERNAL_BRIDGE_SECRET=secure_devvit_bridge_token_999

# The URL of your deployed Devvit App. 
# (For local testing, this points to a simulated endpoint)
DEVVIT_WEBHOOK_URL=http://localhost:3002/api/webhook-publish

# Ports
PORT=3001
FRONTEND_URL=http://localhost:3000
```

### Step 2: Start the SaaS Proxy Backend
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
3. Start the proxy server:
   ```bash
   npm run dev
   ```
   *You should see a message: `🚀 SaaS Orchestration Proxy running on port 3001`*

### Step 3: Start the Frontend Dashboard
1. Open a **new, separate terminal** and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install the React and Tailwind dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *You should see a message indicating the app is running on `http://localhost:3000`*

---

## 🧪 Testing the Flow
1. Open your browser to `http://localhost:3000`.
2. You will see the **B2B Reddit Publisher** dashboard.
3. Fill in the "Target Subreddit", "Title", and "Body" fields.
4. Click **Publish Live to Reddit**.

**What happens next?**
- The frontend sends the data to your Node Proxy (`http://localhost:3001/api/posts/schedule`).
- The Proxy attaches the `INTERNAL_BRIDGE_SECRET` from the `.env` file.
- The Proxy executes a secure backend-to-backend `fetch()` call to the `DEVVIT_WEBHOOK_URL`.
- If successful, you will see a green "Bridged via Devvit Sandbox Success" toast notification in the UI!

## 📦 Deploying to Devvit (Production)
When you are ready to move from local testing to a real Reddit sandbox:
1. Use the Devvit CLI (`devvit login` and `devvit new`) to create a real Reddit app.
2. Upload the `devvit.json` and `/src/server/index.ts` code to that Reddit deployment.
3. Update your root `.env` file so that `DEVVIT_WEBHOOK_URL` points to your actual live Devvit deployment URL instead of localhost.