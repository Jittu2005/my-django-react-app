import { useState, useEffect, useCallback } from "react";

const API = "http://127.0.0.1:8000/api";

const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": `Token ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw data;
  return data;
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --black: #0a0a0a; --card: #16181c; --border: #252830;
    --accent: #f0c040; --accent2: #e07b3a; --text: #e8e8e8; --muted: #666b77; --danger: #e05555;
  }
  body { font-family: 'DM Sans', sans-serif; background: var(--black); color: var(--text); min-height: 100vh; }

  .auth-bg { min-height: 100vh; display: grid; place-items: center; background: var(--black); background-image: radial-gradient(ellipse 60% 40% at 20% 20%, rgba(240,192,64,0.07) 0%, transparent 70%), radial-gradient(ellipse 50% 50% at 80% 80%, rgba(224,123,58,0.06) 0%, transparent 70%); padding: 24px; }
  .auth-card { width: 100%; max-width: 420px; background: var(--card); border: 1px solid var(--border); border-radius: 20px; padding: 44px 40px; animation: slideUp 0.4s cubic-bezier(.16,1,.3,1); }
  @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
  .auth-logo { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; }
  .auth-logo span { color: var(--accent); }
  .auth-sub { color: var(--muted); font-size: 14px; margin-bottom: 32px; }
  .tabs { display: flex; gap: 4px; background: var(--black); border-radius: 10px; padding: 4px; margin-bottom: 28px; }
  .tab { flex: 1; padding: 9px; border: none; border-radius: 8px; background: transparent; color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.2s; }
  .tab.active { background: var(--card); color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,0.4); }
  .field { margin-bottom: 16px; }
  .field label { display: block; font-size: 12px; font-weight: 500; color: var(--muted); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px; }
  .field input { width: 100%; padding: 12px 16px; background: var(--black); border: 1px solid var(--border); border-radius: 10px; color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 15px; outline: none; transition: border-color 0.2s; }
  .field input:focus { border-color: var(--accent); }
  .btn-primary { width: 100%; padding: 13px; background: var(--accent); color: var(--black); border: none; border-radius: 10px; font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; cursor: pointer; margin-top: 8px; transition: all 0.2s; }
  .btn-primary:hover { background: #f5d060; transform: translateY(-1px); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .error-msg { background: rgba(224,85,85,0.1); border: 1px solid rgba(224,85,85,0.3); color: #e05555; padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 16px; }

  .app-layout { max-width: 640px; margin: 0 auto; padding: 0 16px; }
  .topbar { display: flex; align-items: center; justify-content: space-between; padding: 20px 0 16px; border-bottom: 1px solid var(--border); position: sticky; top: 0; background: rgba(10,10,10,0.92); backdrop-filter: blur(12px); z-index: 10; }
  .topbar-logo { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; }
  .topbar-logo span { color: var(--accent); }
  .topbar-right { display: flex; align-items: center; gap: 14px; }
  .user-chip { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--muted); }
  .avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--accent2)); display: flex; align-items: center; justify-content: center; font-family: 'Syne', sans-serif; font-weight: 700; font-size: 13px; color: var(--black); flex-shrink: 0; }
  .btn-ghost { padding: 7px 14px; background: transparent; border: 1px solid var(--border); border-radius: 8px; color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; transition: all 0.2s; }
  .btn-ghost:hover { border-color: var(--danger); color: var(--danger); }

  .compose-box { padding: 20px 0; border-bottom: 1px solid var(--border); }
  .compose-inner { display: flex; gap: 12px; }
  .compose-right { flex: 1; display: flex; flex-direction: column; gap: 12px; }
  .compose-textarea { width: 100%; background: transparent; border: none; color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 17px; font-weight: 300; resize: none; outline: none; min-height: 70px; line-height: 1.5; }
  .compose-textarea::placeholder { color: var(--muted); }
  .compose-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 10px; border-top: 1px solid var(--border); }
  .char-count { font-size: 13px; color: var(--muted); }
  .char-count.warn { color: var(--accent2); }
  .char-count.over { color: var(--danger); }
  .btn-tweet { padding: 9px 22px; background: var(--accent); color: var(--black); border: none; border-radius: 20px; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
  .btn-tweet:hover { background: #f5d060; }
  .btn-tweet:disabled { opacity: 0.4; cursor: not-allowed; }

  .feed { padding-bottom: 60px; }
  .tweet-card { display: flex; gap: 12px; padding: 18px 0; border-bottom: 1px solid var(--border); animation: slideUp 0.3s cubic-bezier(.16,1,.3,1); }
  .tweet-body { flex: 1; min-width: 0; }
  .tweet-header { display: flex; align-items: baseline; gap: 8px; margin-bottom: 6px; }
  .tweet-username { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: var(--text); }
  .tweet-time { font-size: 12px; color: var(--muted); }
  .tweet-content { font-size: 15px; line-height: 1.55; word-break: break-word; font-weight: 300; color: #d8d8d8; }
  .tweet-actions { display: flex; justify-content: flex-end; margin-top: 8px; }
  .btn-delete { background: none; border: none; color: var(--muted); font-size: 12px; cursor: pointer; padding: 3px 8px; border-radius: 6px; transition: all 0.2s; }
  .btn-delete:hover { color: var(--danger); background: rgba(224,85,85,0.08); }
  .empty-state { text-align: center; padding: 60px 0; color: var(--muted); }
  .empty-state .big { font-size: 40px; margin-bottom: 12px; }
  .loading { text-align: center; padding: 40px; color: var(--muted); font-size: 14px; }
`;

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return new Date(dateStr).toLocaleDateString();
}

function AuthPage({ onAuth }) {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ username: "", password: "", email: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/login/" : "/register/";
      const body = tab === "login"
        ? { username: form.username, password: form.password }
        : { username: form.username, password: form.password, email: form.email };
      const data = await api(endpoint, { method: "POST", body: JSON.stringify(body) });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onAuth(data.user);
    } catch (err) {
      console.error("Auth error:", err);
      setError(err.error || err.username?.[0] || err.password?.[0] || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-logo">tw<span>ee</span>t.</div>
        <div className="auth-sub">Your thoughts, unfiltered.</div>
        <div className="tabs">
          <button className={`tab ${tab === "login" ? "active" : ""}`} onClick={() => { setTab("login"); setError(""); }}>Sign In</button>
          <button className={`tab ${tab === "register" ? "active" : ""}`} onClick={() => { setTab("register"); setError(""); }}>Register</button>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handle}>
          <div className="field">
            <label>Username</label>
            <input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="yourhandle" required autoFocus />
          </div>
          {tab === "register" && (
            <div className="field">
              <label>Email (optional)</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
          )}
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Please wait..." : tab === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

function MainApp({ user, onLogout }) {
  const [tweets, setTweets] = useState([]);
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTweets = useCallback(async () => {
    try {
      const data = await api("/tweets/");
      setTweets(data);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchTweets(); }, [fetchTweets]);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(fetchTweets, 5000);
    return () => clearInterval(interval);
  }, [fetchTweets]);

  const postTweet = async () => {
    if (!content.trim() || content.length > 280) return;
    setPosting(true);
    try {
      const tweet = await api("/tweets/", { method: "POST", body: JSON.stringify({ content }) });
      setTweets(prev => [tweet, ...prev]);
      setContent("");
    } catch (_) {}
    setPosting(false);
  };

  const deleteTweet = async (id) => {
    try {
      await api(`/tweets/${id}/`, { method: "DELETE" });
      setTweets(prev => prev.filter(t => t.id !== id));
    } catch (_) {}
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onLogout();
  };

  const charLeft = 280 - content.length;

  return (
    <div className="app-layout">
      <div className="topbar">
        <div className="topbar-logo">tw<span>ee</span>t.</div>
        <div className="topbar-right">
          <div className="user-chip">
            <div className="avatar">{user.username[0].toUpperCase()}</div>
            <span>@{user.username}</span>
          </div>
          <button className="btn-ghost" onClick={handleLogout}>Logout</button>
        </div>
      </div>
      <div className="compose-box">
        <div className="compose-inner">
          <div className="avatar" style={{ marginTop: 2 }}>{user.username[0].toUpperCase()}</div>
          <div className="compose-right">
            <textarea className="compose-textarea" placeholder="What's happening?" value={content}
              onChange={e => setContent(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && e.ctrlKey) postTweet(); }} rows={3} />
            <div className="compose-footer">
              <span className={`char-count ${charLeft < 20 ? "warn" : ""} ${charLeft < 0 ? "over" : ""}`}>
                {charLeft < 50 ? charLeft : ""}
              </span>
              <button className="btn-tweet" onClick={postTweet} disabled={posting || !content.trim() || charLeft < 0}>
                {posting ? "Posting…" : "Tweet"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="feed">
        {loading ? (
          <div className="loading">Loading tweets…</div>
        ) : tweets.length === 0 ? (
          <div className="empty-state"><div className="big">✦</div><p>No tweets yet. Be the first!</p></div>
        ) : tweets.map(tweet => (
          <div className="tweet-card" key={tweet.id}>
            <div className="avatar">{tweet.username[0].toUpperCase()}</div>
            <div className="tweet-body">
              <div className="tweet-header">
                <span className="tweet-username">@{tweet.username}</span>
                <span className="tweet-time">{timeAgo(tweet.created_at)}</span>
              </div>
              <div className="tweet-content">{tweet.content}</div>
              {tweet.username === user.username && (
                <div className="tweet-actions">
                  <button className="btn-delete" onClick={() => deleteTweet(tweet.id)}>Delete</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  return (
    <>
      <style>{styles}</style>
      {user
        ? <MainApp user={user} onLogout={() => setUser(null)} />
        : <AuthPage onAuth={(u) => setUser(u)} />
      }
    </>
  );
}
