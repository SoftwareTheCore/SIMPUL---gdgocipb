import React from 'react';

function ReviewCard({ item }) {
  return (
    <article className="lp-marquee-card">
      <div className="lp-marquee-card-head">
        <img
          className="lp-marquee-avatar"
          src={item.profile}
          width="32"
          height="32"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div className="lp-marquee-author">
          <p className="lp-marquee-name">{item.name}</p>
          <p className="lp-marquee-role">{item.role}</p>
        </div>
      </div>
      <p className="lp-marquee-quote">&ldquo;{item.quote}&rdquo;</p>
    </article>
  );
}

function MarqueeRow({ items, reverse = false }) {
  const loop = [...items, ...items];

  return (
    <div className={`lp-marquee-row${reverse ? ' lp-marquee-row--reverse' : ''}`}>
      <div className="lp-marquee-track">
        {loop.map((item, index) => (
          <div
            className="lp-marquee-item"
            key={`${item.name}-${index}`}
            aria-hidden={index >= items.length ? 'true' : undefined}
          >
            <ReviewCard item={item} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TestimonialMarquee({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="lp-marquee" role="region" aria-label="Testimoni pengguna SIMPUL">
      <MarqueeRow items={items} />
      <MarqueeRow items={[...items].reverse()} reverse />
    </div>
  );
}
