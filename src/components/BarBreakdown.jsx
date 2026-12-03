const BarBreakdown = ({ title, items, activeKey, onSelect, format = (item) => item.value }) => {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <section className="breakdown panel">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            <button
              type="button"
              className={`breakdown-row ${activeKey === item.key ? 'is-active' : ''}`}
              onClick={() => onSelect?.(item.key)}
              aria-pressed={activeKey === item.key}
            >
              <span className="breakdown-label">{item.label}</span>
              <span className="breakdown-track">
                <span style={{ width: `${(item.value / max) * 100}%` }} />
              </span>
              <span className="breakdown-value">{format(item)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default BarBreakdown;
