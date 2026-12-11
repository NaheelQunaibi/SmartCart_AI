import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../api';
import { errorMessage } from '../api/client';

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! Ask about products, availability, shipping or your orders.' },
  ]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  const ask = useMutation({
    mutationFn: (message) => api.askChatbot(message),
    onSuccess: (data) => setMessages((m) => [...m, { from: 'bot', text: data.answer }]),
    onError: (err) => {
      toast.error(errorMessage(err));
      setMessages((m) => [...m, { from: 'bot', text: errorMessage(err), error: true }]);
    },
  });

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, ask.isPending]);

  const send = (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || ask.isPending) return;
    setMessages((m) => [...m, { from: 'user', text: message }]);
    setText('');
    ask.mutate(message);
  };

  return (
    <section>
      <h1>AI assistant</h1>
      <div className="chat card" aria-live="polite">
        {messages.map((m, i) => <div key={i} className={`bubble ${m.from}${m.error ? ' error' : ''}`}>{m.text}</div>)}
        {ask.isPending && <div className="bubble bot muted">Thinking…</div>}
        <div ref={endRef} />
      </div>
      <form className="toolbar" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question" aria-label="Your question" />
        <button className="btn" disabled={ask.isPending || !text.trim()}>Send</button>
      </form>
    </section>
  );
}
