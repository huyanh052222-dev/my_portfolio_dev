import { SearchInput } from '../SearchInput/SearchInput';
import { LanguageFilter } from '../LanguageFilter/LanguageFilter';
import { SortSelect } from '../SortSelect/SortSelect';
import './ProjectToolbar.css';

export function ProjectToolbar({
  searchQuery,
  onSearchChange,
  selectedLanguage,
  onLanguageChange,
  sortBy,
  onSortChange,
  availableLanguages,
  totalLoadedCount,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className="project-toolbar" role="search" aria-label="Filter repositories">
      <SearchInput value={searchQuery} onChange={onSearchChange} />
      <LanguageFilter
        languages={availableLanguages}
        selected={selectedLanguage}
        onChange={onLanguageChange}
        total={totalLoadedCount}
      />
      <SortSelect value={sortBy} onChange={onSortChange} />
      {hasActiveFilters && (
        <button type="button" className="project-toolbar__clear" onClick={onClearFilters}>
          Clear filters
        </button>
      )}
    </div>
  );
}
