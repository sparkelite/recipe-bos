import React, { useState } from 'react';
import api from '../api/api';

export default function FollowButton({ userId, initiallyFollowing }) {
  const [following, setFollowing] = useState(initiallyFollowing);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    try {
      if (following) {
        await api.delete(`/users/${userId}/follow`);
      } else {
        await api.post(`/users/${userId}/follow`);
      }
      setFollowing(!following);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button className={following ? 'btn-secondary' : 'btn-primary'} onClick={toggle} disabled={loading}>
      {following ? 'Following' : 'Follow'}
    </button>
  );
}
