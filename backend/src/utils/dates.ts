export function formatShortDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatAdminShortDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatTimeAgoLabel(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return 'Today';
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

export function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] ?? 'DM').slice(0, 2).toUpperCase();
}

export function deriveDisplayName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'User';
  return trimmed.split(/\s+/)[0] ?? trimmed;
}

export function slugifyId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'opportunity'}-${Date.now().toString(36).slice(-4)}`;
}

export function defaultNextActionForStatus(status: string): string {
  switch (status) {
    case 'interested':
      return 'Review eligibility criteria';
    case 'preparing-documents':
      return 'Prepare required documents';
    case 'ready-to-apply':
      return 'Submit on official portal';
    case 'applied':
      return 'Save application receipt';
    case 'under-review':
      return 'Await screening reply';
    case 'shortlisted':
      return 'Prepare for next round';
    case 'selected':
      return 'Complete acceptance steps';
    case 'rejected':
      return 'Explore similar opportunities';
    case 'withdrawn':
      return 'Archived';
    default:
      return 'Review eligibility criteria';
  }
}
