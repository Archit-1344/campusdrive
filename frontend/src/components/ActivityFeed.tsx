import type { ActivityEntry } from '../types';

export function ActivityFeed({ logs }: { logs: ActivityEntry[] }) {
  if (logs.length === 0) {
    return (
      <div className="empty-state">
        <p style={{ margin: 0 }}>No activity recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="activity-list">
      {logs.map((entry) => (
        <div className="activity-item" key={entry.id}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className={`action-chip ${entry.action}`}>{entry.action.replace('_', ' ')}</span>
            <strong>{entry.user_name}</strong>
            {entry.file_name && <span style={{ color: '#1d4ed8', fontWeight: 600 }}>{entry.file_name}</span>}
            {entry.details && <span style={{ color: '#64748b' }}>— {entry.details}</span>}
          </div>
          <span style={{ color: '#64748b', fontSize: '0.76rem', whiteSpace: 'nowrap' }}>
            {new Date(entry.created_at).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}
