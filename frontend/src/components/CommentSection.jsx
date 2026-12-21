import React, { useState } from 'react';
import api from '../api/api';

export default function CommentSection({ recipeId, comments: initial }) {
  const [comments, setComments] = useState(initial || []);
  const [text, setText] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const { data } = await api.post(`/recipes/${recipeId}/comments`, { text });
    setComments([...comments, data]);
    setText('');
  };

  return (
    <div className="comment-section">
      <h3>Comments ({comments.length})</h3>
      <form onSubmit={submit} className="comment-form">
        <input
          type="text"
          placeholder="Share a tip or ask a question..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Post</button>
      </form>
      <ul className="comment-list">
        {comments.map((c) => (
          <li key={c._id}>
            <strong>{c.author?.username || 'user'}</strong>: {c.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
