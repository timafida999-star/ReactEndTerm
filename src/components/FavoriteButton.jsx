const FavoriteButton = ({ active, onClick, compact = false }) => (
  <button
    type="button"
    className={`favorite-button ${active ? 'is-active' : ''} ${compact ? 'is-compact' : ''}`}
    onClick={onClick}
    aria-pressed={active}
    aria-label={active ? 'Remove from watchlist' : 'Add to watchlist'}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.6-9.3C1 8.3 3.2 4.5 7 4.5c2.1 0 3.6 1.1 5 2.8 1.4-1.7 2.9-2.8 5-2.8 3.8 0 6 3.8 4.6 7.2C19.5 16.4 12 21 12 21z" />
    </svg>
    {!compact && <span>{active ? 'Watching' : 'Watch'}</span>}
  </button>
);

export default FavoriteButton;
