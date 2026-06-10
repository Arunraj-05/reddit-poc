import express from 'express';

// For a native Devvit environment using @devvit/server or similar
const app = express();
app.use(express.json());

// Devvit Webhook Endpoint Listener
app.post('/api/webhook-publish', async (req, res) => {
  const { subreddit, title, textBody, secretKey } = req.body;
  const envSecret = process.env.INTERNAL_BRIDGE_SECRET || 'secure_devvit_bridge_token_999';

  if (!secretKey || secretKey !== envSecret) {
    return res.status(403).json({ error: 'Unauthorized webhook bridge request.' });
  }

  if (!subreddit || !title || !textBody) {
    return res.status(400).json({ error: 'Missing required post fields.' });
  }

  try {
    // In standard Devvit, 'reddit' is available natively
    // We try/catch the require in case it's run in a hybrid runner
    let redditClient: any = null;
    try {
      redditClient = require('@devvit/public-api').reddit;
    } catch (e) {
      console.warn('Devvit public API not available locally. Simulating Devvit native execution.');
    }

    if (redditClient) {
      const post = await redditClient.submitPost({
        subredditName: subreddit,
        title: title,
        text: textBody,
      });
      return res.status(200).json({
        success: true,
        message: 'Post executed natively via Devvit',
        postUrl: `https://reddit.com${post.permalink || ''}`
      });
    } else {
      // Simulation response for local dev without Devvit engine
      return res.status(200).json({
        success: true,
        message: 'Bridged via Devvit Sandbox Success',
        postUrl: `https://reddit.com/r/${subreddit}/comments/sandbox`
      });
    }

  } catch (error: any) {
    console.error('Devvit execution failed:', error);
    return res.status(500).json({ error: error.message || 'Internal Devvit Error' });
  }
});

export default app;
