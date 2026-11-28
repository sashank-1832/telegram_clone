import { useState } from 'react';

const colors = ['#e17076', '#7bc862', '#e5ca77', '#65aadd', '#a695e7', '#ee7aae', '#6ec9cb', '#faa774'];
export const Avatar = ({ name = '?', size = 48 }) => (
  <div className="avatar" style={{ width: size, height: size, background: colors[name.charCodeAt(0) % colors.length], fontSize: size / 2.3 }}>
    {name.slice(0, 1).toUpperCase()}
  </div>
);

export default function Sidebar({ users, active, unread, onSelect, me, onLogout }) {
  const [q, setQ] = useState('');
  const list = users.filter((u) => u.username.toLowerCase().includes(q.toLowerCase()));
  return (
    <aside className="sidebar">
      <div className="side-top">
        <button className="icon" title="Log out" onClick={onLogout}>☰</button>
        <input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="chat-list">
        {list.map((u) => (
          <div key={u.id} className={`chat-item ${active?.id === u.id ? 'active' : ''}`} onClick={() => onSelect(u)}>
            <Avatar name={u.username} />
            <div className="meta"><b>{u.username}</b><span>Tap to open chat</span></div>
            {unread[u.id] > 0 && <div className="badge">{unread[u.id]}</div>}
          </div>
        ))}
        {!list.length && <p className="empty">No users found</p>}
      </div>
      <div className="me">Signed in as <b>{me}</b></div>
    </aside>
  );
}
