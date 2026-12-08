import { useEffect, useId, useRef, useState } from 'react';
import { RefreshCw, RotateCcw, Upload, X } from 'lucide-react';
import { useScreenshotManager } from '../../hooks/useScreenshotManager';
import { ProjectCover } from '../ProjectCover/ProjectCover';
import './ProjectImageManager.css';

const MAX_UPLOAD_BYTES = 1.5 * 1024 * 1024;

const SOURCE_LABELS = {
  manual: 'Manual cover',
  automatic: 'Automatic screenshot',
  opengraph: 'GitHub Open Graph',
  fallback: 'Typographic fallback',
};

const STATUS_LABELS = {
  pending: 'Pending',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
};

function formatCapturedAt(iso) {
  if (!iso) return 'Not captured yet';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function ProjectImageManager({ project, onClose }) {
  const {
    apiAvailable,
    resolveImage,
    captureScreenshot,
    setManualCover,
    updateLiveUrl,
    resetToAutomatic,
  } = useScreenshotManager();

  const resolved = resolveImage(project);
  const titleId = useId();
  const liveUrlId = useId();
  const coverUrlId = useId();
  const fileInputRef = useRef(null);
  const closeButtonRef = useRef(null);

  const [liveUrlInput, setLiveUrlInput] = useState(resolved.liveUrl || '');
  const [coverUrlInput, setCoverUrlInput] = useState(
    resolved.source === 'manual' &&
      resolved.src &&
      !resolved.src.startsWith('data:')
      ? resolved.src
      : ''
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const title = project?.title || project?.name || 'Project';
  const subtitleKey =
    project?.screenshotKey ||
    (project?.kind === 'production' && project?.id
      ? `production/${project.id}`
      : project?.owner && project?.name
        ? `${project.owner}/${project.name}`
        : '');
  const isManual = resolved.source === 'manual';
  const isProcessing = busy || resolved.status === 'processing';

  const handleSaveLiveUrl = (event) => {
    event.preventDefault();
    const res = updateLiveUrl(project, liveUrlInput);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setFeedback({
      type: 'ok',
      text: res.liveUrl ? 'Live URL saved.' : 'Live URL cleared.',
    });
  };

  const handleCapture = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await captureScreenshot(project, liveUrlInput);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setFeedback({ type: 'ok', text: 'Website screenshot captured.' });
  };

  const handleApplyManualUrl = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await setManualCover(project, coverUrlInput, liveUrlInput);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setFeedback({ type: 'ok', text: 'Manual cover saved.' });
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'Please select an image file.' });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setFeedback({
        type: 'error',
        text: 'Image file must be 1.5 MB or smaller.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setBusy(true);
      setFeedback(null);
      const res = await setManualCover(project, dataUrl, liveUrlInput);
      setBusy(false);
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error });
      } else {
        setCoverUrlInput('');
        setFeedback({ type: 'ok', text: `Uploaded "${file.name}" as manual cover.` });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setFeedback({ type: 'error', text: 'Could not read the selected image.' });
    };
    reader.readAsDataURL(file);
  };

  const handleResetToAutomatic = async () => {
    setBusy(true);
    setFeedback(null);
    await resetToAutomatic(project);
    setBusy(false);
    setCoverUrlInput('');
    setFeedback({
      type: 'ok',
      text: 'Switched back to automatic preview resolution.',
    });
  };

  return (
    <div
      className="pim-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="pim-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="pim-header">
          <div>
            <h3 id={titleId} className="pim-title">
              Preview image — {title}
            </h3>
            {subtitleKey && <p className="pim-repo">{subtitleKey}</p>}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="pim-close"
            onClick={onClose}
            aria-label="Close preview manager"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="pim-body">
          <div className="pim-preview">
            <ProjectCover
              project={project}
              resolvedImage={resolved}
              variant="card"
              showStatus
            />
          </div>

          <dl className="pim-meta">
            <div>
              <dt>Source</dt>
              <dd>{SOURCE_LABELS[resolved.source] || 'Fallback'}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                {resolved.status ? STATUS_LABELS[resolved.status] || resolved.status : 'Idle'}
              </dd>
            </div>
            <div>
              <dt>Last captured</dt>
              <dd>{formatCapturedAt(resolved.lastCapturedAt)}</dd>
            </div>
          </dl>

          {resolved.error && !feedback && (
            <p className="pim-notice pim-notice--error" role="status">
              {resolved.error}
            </p>
          )}

          {feedback && (
            <p
              className={`pim-notice pim-notice--${feedback.type}`}
              role="status"
              aria-live="polite"
            >
              {feedback.text}
            </p>
          )}

          <form className="pim-section" onSubmit={handleSaveLiveUrl}>
            <label htmlFor={liveUrlId} className="pim-label">
              Live website URL
            </label>
            <div className="pim-row">
              <input
                id={liveUrlId}
                type="url"
                className="pim-input"
                value={liveUrlInput}
                onChange={(e) => setLiveUrlInput(e.target.value)}
                placeholder="https://your-project.vercel.app"
              />
              <button type="submit" className="pim-btn">
                Save URL
              </button>
            </div>
            <div className="pim-actions">
              <button
                type="button"
                className="pim-btn pim-btn--primary"
                onClick={handleCapture}
                disabled={isProcessing || isManual}
              >
                <RefreshCw size={14} aria-hidden="true" />
                {isProcessing
                  ? 'Capturing…'
                  : resolved.status === 'failed'
                    ? 'Retry capture'
                    : 'Capture screenshot'}
              </button>

              {isManual && (
                <button
                  type="button"
                  className="pim-btn"
                  onClick={handleResetToAutomatic}
                  disabled={isProcessing}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Use automatic preview
                </button>
              )}
            </div>
            {isManual && (
              <p className="pim-hint">
                Manual cover is active and protected from automatic overwrites.
              </p>
            )}
            {!apiAvailable && (
              <p className="pim-hint">
                Automatic screenshot capture runs in local development mode only.
              </p>
            )}
          </form>

          <form className="pim-section" onSubmit={handleApplyManualUrl}>
            <label htmlFor={coverUrlId} className="pim-label">
              Manual cover image (URL, /path, or upload)
            </label>
            <div className="pim-row">
              <input
                id={coverUrlId}
                type="text"
                className="pim-input"
                value={coverUrlInput}
                onChange={(e) => setCoverUrlInput(e.target.value)}
                placeholder="/projects/cover.svg or https://..."
              />
              <button
                type="submit"
                className="pim-btn"
                disabled={isProcessing || !coverUrlInput.trim()}
              >
                Apply cover
              </button>
            </div>
            <div className="pim-actions">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleFileChange}
              />
              <button
                type="button"
                className="pim-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
              >
                <Upload size={14} aria-hidden="true" />
                Upload image file
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
