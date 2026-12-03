import { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';

const SearchInput = ({ value, onSearch, placeholder = 'Search', delay = 450 }) => {
  const [text, setText] = useState(value);
  const debounced = useDebounce(text, delay);

  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(() => {
    if (debounced.trim() !== value) onSearch(debounced.trim());
  }, [debounced]);

  return (
    <label className="search-input">
      <span className="visually-hidden">{placeholder}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.2 4.2-1.4 1.4-4.2-4.2A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z" />
      </svg>
      <input type="search" value={text} placeholder={placeholder} onChange={(event) => setText(event.target.value)} />
      {text && (
        <button type="button" className="search-clear" onClick={() => setText('')} aria-label="Clear search">
          ×
        </button>
      )}
    </label>
  );
};

export default SearchInput;
