import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function EmptyState({ title, desc, btn, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">✦</div>
      <h2>{title}</h2>
      <p>{desc}</p>
      <button className="btn-dark" onClick={action}>
        {btn} <ArrowRight size={15} />
      </button>
    </div>
  );
}
