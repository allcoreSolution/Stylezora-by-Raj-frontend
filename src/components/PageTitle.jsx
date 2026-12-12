import React from 'react';

export default function PageTitle({ eyebrow, title, desc = '' }) {
  return (
    <div className="page-title">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {desc && <p>{desc}</p>}
    </div>
  );
}
