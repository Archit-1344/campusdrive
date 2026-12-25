import { useState, type FormEvent } from 'react';
import { Cloud, Lock } from 'lucide-react';
import { api, setStoredToken } from '../api';
import type { SessionData } from '../types';

type AuthMode = 'login' | 'create' | 'join';

export function AuthScreen({ onAuthenticated }: { onAuthenticated: (session: SessionData) => void }) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [tenantName, setTenantName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      let session: SessionData;
      if (mode === 'create') {
        session = await api.registerTenant({ tenant_name: tenantName, name, email, password });
      } else if (mode === 'join') {
        session = await api.joinTenant({ invite_code: inviteCode, name, email, password });
      } else {
        session = await api.login({ email, password });
      }
      setStoredToken(session.token);
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-icon">
            <Cloud size={24} />
          </div>
          <h1>CampusDrive</h1>
          <p>Multi-tenant SaaS file vault for ABES clubs &amp; departments</p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => { setMode('login'); setError(null); }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === 'create' ? 'active' : ''}
            onClick={() => { setMode('create'); setError(null); }}
          >
            Create tenant
          </button>
          <button
            type="button"
            className={mode === 'join' ? 'active' : ''}
            onClick={() => { setMode('join'); setError(null); }}
          >
            Join invite
          </button>
        </div>

        {error && (
          <div className="alert error" style={{ marginBottom: 14 }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'create' && (
            <div className="field">
              <label htmlFor="tenant-name">Club / Department Name</label>
              <input
                id="tenant-name"
                type="text"
                required
                placeholder="e.g. ABES Coding Club"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
              />
            </div>
          )}

          {mode === 'join' && (
            <div className="field">
              <label htmlFor="invite-code">Tenant Invite Code</label>
              <input
                id="invite-code"
                type="text"
                required
                placeholder="e.g. A1B2C3D4"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              />
            </div>
          )}

          {mode !== 'login' && (
            <div className="field">
              <label htmlFor="full-name">Your Full Name</label>
              <input
                id="full-name"
                type="text"
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              required
              placeholder="name@abes.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: 11 }} disabled={loading}>
            <Lock size={15} />
            {loading
              ? 'Please wait…'
              : mode === 'create'
                ? 'Create Tenant Space (Owner)'
                : mode === 'join'
                  ? 'Join Tenant Space (Member)'
                  : 'Sign In to Workspace'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.76rem', color: '#64748b', marginTop: 16 }}>
          15 MB quota per tenant · 3 versions max · 10-min expiring share links
        </p>
      </div>
    </div>
  );
}
