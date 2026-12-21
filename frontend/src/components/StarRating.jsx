import React, { useState } from 'react';

/**
 * Displays a recipe's average rating, and (if interactive) lets the
 * logged-in user submit their own star rating.
 */
export default function StarRating({ value = 0, count = 0, interactive = false, onRate }) {
  const [hovered, setHovered] = useState(0);

  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="star-rating" aria-label={`${value} out of 5 stars`}>
      {stars.map((s) => (
        <span
          key={s}
          className={`star ${s <= (hovered || Math.round(value)) ? 'filled' : ''}`}
          onMouseEnter={() => interactive && setHovered(s)}
          onMouseLeave={() => interactive && setHovered(0)}
          onClick={() => interactive && onRate && onRate(s)}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >
          ★
        </span>
      ))}
      <span className="rating-meta">
        {value.toFixed(1)} ({count})
      </span>
    </div>
  );
}
