import React from 'react';
import './LoginPage.css';

interface LoginPageProps {
  error?: string | null;
}

const LoginPage: React.FC<LoginPageProps> = ({ error }) => {
  return (
    <div className="login-container">
      <div className="login-card">
        <div className="logo">🔗 Reddit POC</div>
        <h1>Reddit Publishing Platform</h1>
        <p className="subtitle">Post to Reddit subreddits using OAuth2 authentication</p>

        <div className="features">
          <div className="feature">
            <div className="feature-icon">📝</div>
            <div className="feature-text">
              <h3>Post Text Content</h3>
              <p>Share text posts and discussions</p>
            </div>
          </div>
          <div className="feature">
            <div className="feature-icon">🔗</div>
            <div className="feature-text">
              <h3>Post Links</h3>
              <p>Share external links to subreddits</p>
            </div>
          </div>
          <div className="feature">
            <div className="feature-icon">📊</div>
            <div className="feature-text">
              <h3>Check Eligibility</h3>
              <p>Verify karma and account requirements</p>
            </div>
          </div>
        </div>

        {error && <div className="error-message">Error: {error}</div>}

        <a href="http://localhost:3001/auth/reddit" className="btn btn-primary">
          🔓 Login with Reddit
        </a>

        <div className="info-box">
          <h4>How it works:</h4>
          <ol>
            <li>Click "Login with Reddit" to authorize the app</li>
            <li>Select subreddits you want to post to</li>
            <li>Compose and publish your content</li>
            <li>View your posts on Reddit</li>
          </ol>
        </div>

        <div className="requirements">
          <h4>Requirements:</h4>
          <ul>
            <li>Valid Reddit account (age &gt; 30 days)</li>
            <li>Subreddit-specific minimum karma</li>
            <li>Account must not be shadowbanned</li>
            <li>Rate limits apply (check Reddit docs)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
