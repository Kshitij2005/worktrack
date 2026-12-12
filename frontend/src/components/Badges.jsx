export function PriorityBadge({ priority }) {
  const cls =
    priority === 'High'
      ? 'badge badge-high'
      : priority === 'Low'
      ? 'badge badge-low'
      : 'badge badge-medium';

  return <span className={cls}>{priority}</span>;
}

export function StatusBadge({ status }) {
  const cls =
    status === 'Completed'
      ? 'badge badge-completed'
      : status === 'In Progress'
      ? 'badge badge-in-progress'
      : 'badge badge-pending';

  return <span className={cls}>{status}</span>;
}