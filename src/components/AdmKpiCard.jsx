import React from 'react';
import { ArrowRight } from 'lucide-react';

const TONE_COLORS = {
  purple: '#7c3aed',
  teal: '#0d9488',
  rose: '#e11d48',
  blue: '#2563eb',
  amber: '#b18a51',
  violet: '#8b5cf6',
};

const SPARK_PATHS = [
  'M2,22 C14,20 22,13 34,15 C46,17 56,7 72,4',
  'M2,20 C16,18 24,20 36,12 C48,6 58,9 72,4',
  'M2,19 C15,15 26,18 38,11 C50,7 60,10 72,4',
  'M2,22 C16,20 26,14 40,12 C52,10 60,5 72,2',
  'M2,21 C15,17 28,19 42,10 C54,5 62,8 72,4',
];

export default function AdmKpiCard({
  icon: Icon,
  tone = 'amber',
  label,
  value,
  trend,
  sub = 'Live workspace',
  idx = 0,
  onClick,
  actionLabel = 'View',
}) {
  const color = TONE_COLORS[tone] || '#b18a51';
  const dPath = SPARK_PATHS[idx % SPARK_PATHS.length];
  const gradId = `szAdmSpark-${tone}-${idx}-${String(label || '').replace(/\W+/g, '')}`;
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`adm-kpi-card adm-kpi-v3 ${onClick ? 'adm-kpi-link' : ''}`}
      onClick={onClick}
    >
      <div className="adm-kpi-top-row">
        <div className={`adm-kpi-icon tone-${tone}`}>
          {Icon && <Icon size={17} />}
        </div>
        {trend && <span className="adm-kpi-trend-pill">↑ {trend}</span>}
      </div>
      <div className="adm-kpi-mid-row">
        <div>
          <div className="adm-kpi-label">{label}</div>
          <div className="adm-kpi-val">{value}</div>
        </div>
        <svg className="adm-kpi-spark" viewBox="0 0 74 28" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <path
            className="adm-spark-area"
            d={`${dPath} L72,26 L2,26 Z`}
            fill={`url(#${gradId})`}
          />
          <path
            className="adm-spark-line"
            d={dPath}
            fill="none"
            
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle
            className="adm-spark-pulse"
            cx="72"
            cy={dPath.split(',').pop()}
            r="4.5"
            fill={color}
          />
          <circle
            cx="72"
            cy={dPath.split(',').pop()}
            r="2.4"
            fill="#fff"
            stroke={color}
            strokeWidth="1.8"
          />
        </svg>
      </div>
      <div className="adm-kpi-foot">
        <span className="adm-kpi-sub">{sub}</span>
        {onClick && (
          <span className="adm-kpi-goto">
            {actionLabel} <ArrowRight size={11} />
          </span>
        )}
      </div>
    </Tag>
  );
}
