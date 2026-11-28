import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { supabase } from './lib/supabase';
import { api, API } from './lib/api';
import Login from './components/Login.jsx';
import Sidebar from './components/Sidebar.jsx';
import ChatWindow from './components/ChatWindow.jsx';

export default function App() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [unread, setUnread] = useState({});
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    api('/api/users').then(setUsers).catch(console.error);
    const s = io(API, { auth: { token: session.access_token } });
    setSocket(s);
    return () => s.close();
  }, [session?.user.id]);

  useEffect(() => {
    if (!active) return;
    setUnread((u) => ({ ...u, [active.id]: 0 }));
    api(`/api/messages/${active.id}`).then(setMessages).catch(console.error);
  }, [active?.id]);

  useEffect(() => {
    if (!socket) return;
    const onMessage = (m) => {
      const me = session.user.id;
      const other = m.sender_id === me ? m.receiver_id : m.sender_id;
      if (active?.id === other) setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
      else if (m.sender_id !== me) setUnread((u) => ({ ...u, [other]: (u[other] || 0) + 1 }));
    };
    socket.on('message', onMessage);
    return () => socket.off('message', onMessage);
  }, [socket, active?.id, session]);

  if (!ready) return null;
  if (!session) return <Login />;

  const send = (content) => api('/api/messages', { method: 'POST', body: JSON.stringify({ receiver_id: active.id, content }) });

  return (
    <div className="app">
      <Sidebar users={users} active={active} unread={unread} onSelect={setActive}
        me={session.user.user_metadata?.username || session.user.email} onLogout={() => supabase.auth.signOut()} />
      <ChatWindow user={active} messages={messages} myId={session.user.id} onSend={send} />
    </div>
  );
}
