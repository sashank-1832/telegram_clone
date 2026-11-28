import { useEffect, useRef, useState } from 'react';
import { Avatar } from './Sidebar.jsx';

const time = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function ChatWindow({ user, messages, myId, onSend }) {
  const [text, setText] = useState('');
  const end = useRef();
  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  if (!user) return <main className="chat placeholder"><span>Select a chat to start messaging</span></main>;

  async function submit(e) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText('');
    await onSend(t);
  }

  return (
    <main className="chat">
      <header><Avatar name={user.username} size={42} /><div><b>{user.username}</b><span>online</span></div></header>
      <div className="messages">
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.sender_id === myId ? 'out' : 'in'}`}>
            {m.content}<small>{time(m.created_at)}{m.sender_id === myId && ' ✓✓'}</small>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="composer" onSubmit={submit}>
        <input placeholder="Write a message..." value={text} onChange={(e) => setText(e.target.value)} />
        <button title="Send">➤</button>
      </form>
    </main>
  );
}
