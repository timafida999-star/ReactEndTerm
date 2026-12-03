const pagesAround = (page, totalPages) => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
};

const Pagination = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;
  const pages = pagesAround(page, totalPages);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="button button-ghost button-small" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Prev
      </button>
      {pages.map((value, index) => (
        <span key={value} className="pagination-item">
          {index > 0 && value - pages[index - 1] > 1 && <span className="muted">…</span>}
          <button
            type="button"
            className={`page-number ${value === page ? 'is-active' : ''}`}
            aria-current={value === page ? 'page' : undefined}
            onClick={() => onChange(value)}
          >
            {value}
          </button>
        </span>
      ))}
      <button type="button" className="button button-ghost button-small" disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
};

export default Pagination;
