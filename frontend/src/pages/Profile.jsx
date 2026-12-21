import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/api';
import FollowButton from '../components/FollowButton';

export default function Profile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.get(`/users/${id}`).then(({ data }) => setUser(data));
  }, [id]);

  if (!user) return <p>Loading...</p>;

  return (
    <div className="page profile-page">
      <img className="avatar" src={user.avatarUrl || 'https://picsum.photos/seed/avatar/200'} alt={user.username} />
      <h1>{user.username}</h1>
      <p>{user.bio}</p>
      <p>
        {user.followersCount} followers · {user.followingCount} following
      </p>
      <FollowButton userId={user._id} initiallyFollowing={false} />
    </div>
  );
}
