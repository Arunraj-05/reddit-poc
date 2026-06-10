require('dotenv').config({ path: '../.env' }); // Load from root .env
const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));

const PORT = process.env.PORT || 3001;
const DEVVIT_WEBHOOK_URL = process.env.DEVVIT_WEBHOOK_URL || 'http://localhost:3002/api/webhook-publish';
const INTERNAL_BRIDGE_SECRET = process.env.INTERNAL_BRIDGE_SECRET || 'secure_devvit_bridge_token_999';

// ============================================
// SaaS Orchestration Endpoint (Proxy to Devvit)
// ============================================
app.post('/api/posts/schedule', async (req, res) => {
  const { targetSubreddit, title, content } = req.body;

  if (!targetSubreddit || !title || !content) {
    return res.status(400).json({ error: 'Missing required payload parameters.' });
  }

  try {
    console.log(`[SaaS Proxy] Forwarding draft to Devvit Webhook at ${DEVVIT_WEBHOOK_URL}`);
    
    // Execute secure fetch() call directly to Devvit deployment (native Node 18+ fetch)
    const response = await fetch(DEVVIT_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        subreddit: targetSubreddit,
        title: title,
        textBody: content,
        secretKey: INTERNAL_BRIDGE_SECRET
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to bridge post via Devvit Sandbox');
    }

    return res.status(200).json({
      success: true,
      message: 'Bridged via Devvit Sandbox Success',
      details: data
    });

  } catch (error) {
    console.error('[SaaS Proxy] Error:', error.message);
    return res.status(500).json({ error: error.message });
  }
});

// For local testing of the webhook behavior if Devvit is not spun up separately
try {
  // If ts-node or similar is running, we can mount it locally for development
  if (process.env.MOUNT_LOCAL_DEVVIT === 'true') {
    const devvitApp = require('./src/server/index.ts').default;
    app.use(devvitApp);
  }
} catch(e) {
  // Ignore typescript require errors in prod
}

app.listen(PORT, () => {
  console.log(`🚀 SaaS Orchestration Proxy running on port ${PORT}`);
});
