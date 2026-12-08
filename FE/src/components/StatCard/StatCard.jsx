import { formatNumber } from '../../utils/formatters';
import './StatCard.css';

/** One plain figure: value over label. Renders an em dash when unavailable. */
export function StatCard({ label, value, isLoading = false }) {
  const hasValue = !isLoading && value !== null && value !== undefined;
  return (
    <div className="stat-cell">
      <dt className="stat-cell__label">{label}</dt>
      <dd className="stat-cell__value">
        {isLoading ? '…' : hasValue ? formatNumber(value) : '—'}
      </dd>
    </div>
  );
}
