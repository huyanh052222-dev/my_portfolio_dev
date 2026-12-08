import { SORT_OPTIONS } from '../../utils/projectFilters';
import './SortSelect.css';
import '../SearchInput/SearchInput.css';

export function SortSelect({ value, onChange, id = 'project-sort' }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        Sort by
      </label>
      <select
        id={id}
        className="field__control field__control--select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
