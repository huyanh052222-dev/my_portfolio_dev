import './LanguageFilter.css';
import '../SearchInput/SearchInput.css';

/** Language select; options come from real repository data with counts. */
export function LanguageFilter({
  languages,
  selected,
  onChange,
  total,
  id = 'project-language',
}) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        Language
      </label>
      <select
        id={id}
        className="field__control field__control--select"
        value={selected}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="all">All languages ({total})</option>
        {languages.map(({ language, count }) => (
          <option key={language} value={language}>
            {language} ({count})
          </option>
        ))}
      </select>
    </div>
  );
}
