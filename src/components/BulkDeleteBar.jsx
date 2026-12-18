import React from 'react';
import { Trash2, CheckSquare, Square, X } from 'lucide-react';

export default function BulkDeleteBar({
  totalCount = 0,
  selectedIds = [],
  onToggleSelectAll,
  onClear,
  onBulkDelete,
  label = 'items',
  busy = false,
}) {
  if (!totalCount) return null;
  const count = selectedIds.length;
  const allSelected = totalCount > 0 && count === totalCount;

  return (
    <div className={`sz-bulk-bar ${count > 0 ? 'has-selection' : ''}`}>
      <button
        type="button"
        className="sz-bulk-select-btn"
        onClick={onToggleSelectAll}
      >
        {allSelected ? <CheckSquare size={15} /> : <Square size={15} />}
        <span>{allSelected ? `Deselect All (${totalCount})` : `Select All (${totalCount})`}</span>
      </button>

      {count > 0 && (
        <div className="sz-bulk-actions">
          <span className="sz-bulk-count">
            {count} {label} selected
          </span>
          <button
            type="button"
            className="sz-bulk-clear-btn"
            onClick={onClear}
            disabled={busy}
          >
            <X size={13} /> Clear
          </button>
          <button
            type="button"
            className="sz-bulk-del-btn"
            onClick={onBulkDelete}
            disabled={busy}
          >
            <Trash2 size={14} /> {busy ? 'Deleting...' : `Delete Selected (${count})`}
          </button>
        </div>
      )}
    </div>
  );
}
