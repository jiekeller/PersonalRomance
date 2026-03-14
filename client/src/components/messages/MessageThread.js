import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { styles, btn, colors } from '../../styles';

export default function MessageThread() {
  const { match_id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/messages/${match_id}`)
      .then(({ data }) => setMessages(data))
      .catch(() => setError('Failed to load messages.'))
      .finally(() => setLoading(false));
  }, [match_id]);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post(`/messages/${match_id}`, { content: input.trim() });
      setMessages((prev) => [...prev, data]);
      setInput('');
    } catch (err) {
      setError('Failed to send message. Try again.');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div style={styles.centerPage}><p>Loading messages…</p></div>;

  return (
    <div style={threadLayout}>
      {/* Header */}
      <div style={header}>
        <button style={backBtn} onClick={() => navigate('/matches')}>← Back</button>
        <span style={{ fontWeight: 600, fontSize: 16 }}>Message</span>
        <div style={{ width: 60 }} />
      </div>

      {/* Messages */}
      <div style={messageArea}>
        {error && <p style={styles.error}>{error}</p>}

        {messages.length === 0 && (
          <p style={{ textAlign: 'center', color: colors.muted, marginTop: 40 }}>
            No messages yet. Say hello!
          </p>
        )}

        {messages.map((msg) => {
          const isMine = msg.sender_id === user?.id;
          return (
            <div key={msg.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
              <div style={isMine ? bubbleMine : bubbleTheirs}>
                <p style={{ margin: 0 }}>{msg.content}</p>
                <span style={timestamp}>{formatTime(msg.created_at)}</span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form style={inputRow} onSubmit={send}>
        <input
          style={inputBox}
          placeholder="Type a message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
        />
        <button style={sendBtn} type="submit" disabled={sending || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const threadLayout = {
  display: 'flex', flexDirection: 'column',
  height: 'calc(100vh - 56px)', maxWidth: 600, margin: '0 auto',
};
const header = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '12px 16px', borderBottom: '1px solid #eee', background: '#fff',
};
const backBtn = {
  background: 'none', border: 'none', cursor: 'pointer',
  color: colors.accent, fontWeight: 600, fontSize: 14, padding: 0, width: 60,
};
const messageArea = {
  flex: 1, overflowY: 'auto', padding: '16px',
  display: 'flex', flexDirection: 'column',
};
const bubbleBase = {
  maxWidth: '72%', padding: '10px 14px', borderRadius: 18,
  fontSize: 15, lineHeight: 1.4,
};
const bubbleMine = {
  ...bubbleBase,
  background: colors.accent, color: '#fff',
  borderBottomRightRadius: 4,
};
const bubbleTheirs = {
  ...bubbleBase,
  background: '#f0f0f0', color: '#333',
  borderBottomLeftRadius: 4,
};
const timestamp = {
  display: 'block', fontSize: 11, opacity: 0.7, marginTop: 4, textAlign: 'right',
};
const inputRow = {
  display: 'flex', gap: 10, padding: '12px 16px',
  borderTop: '1px solid #eee', background: '#fff',
};
const inputBox = {
  flex: 1, padding: '10px 16px', borderRadius: 24,
  border: '1.5px solid #ddd', fontSize: 15, outline: 'none',
};
const sendBtn = {
  padding: '10px 20px', borderRadius: 24,
  background: colors.accent, color: '#fff',
  border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: 15,
};
