import { useEffect, useRef, useState } from 'react';
import './SearchInput.css';

const DEBOUNCE_MS = 200;

/** Text search; local value updates instantly, parent state after ~200ms. */
export function SearchInput({ value, onChange, id = 'project-search' }) {
  const [draft, setDraft] = useState(value);
  const timerRef = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Sync when the parent resets the value (e.g. "Clear filters")
  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function handleChange(e) {
    const next = e.target.value;
    setDraft(next);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onChangeRef.current(next), DEBOUNCE_MS);
  }

  return (
    <div className="field field--search">
      <label htmlFor={id} className="field__label">
        Search
      </label>
      <input
        id={id}
        type="search"
        className="field__control"
        value={draft}
        onChange={handleChange}
        placeholder="Name or description"
        autoComplete="off"
        spellCheck="false"
      />
    </div>
  );
}
