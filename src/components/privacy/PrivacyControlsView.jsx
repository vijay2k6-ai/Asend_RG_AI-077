import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Trash2,
  AlertTriangle,
  FileText,
  Image as ImageIcon,
  FileType,
  Eye,
  Check,
  X,
  RefreshCw,
  HardDrive,
  Info,
  CheckSquare,
  Square,
  Lock,
  ExternalLink,
  History,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';
import { isBackendConfigured } from '../../services/apiContract';
import {
  loadStoredFiles,
  saveStoredFiles,
  deleteStoredFile,
  deleteStoredFilesBulk,
  clearAllStoredFiles,
  loadPrivacyPrefs,
  savePrivacyPrefs
} from '../../utils/fileStorage';
import StatusBadge from '../common/StatusBadge';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(isoStr) {
  if (!isoStr) return '—';
  try {
    const d = new Date(isoStr);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return isoStr;
  }
}

function getFileIcon(type, name = '') {
  if (type?.startsWith('image/') || /\.(jpg|jpeg|png)$/i.test(name)) return ImageIcon;
  if (type === 'application/pdf' || /\.pdf$/i.test(name)) return FileType;
  return FileText;
}

export default function PrivacyControlsView({
  history = [],
  onDeleteHistoryItem,
  onClearHistory,
  onNavigateHistory
}) {
  const { t, language } = useAppContext();
  const backendConfigured = isBackendConfigured();

  // Uploaded files state
  const [files, setFiles] = useState(() => loadStoredFiles());
  const [selectedFileIds, setSelectedFileIds] = useState(new Set());
  const [previewFile, setPreviewFile] = useState(null);

  // Privacy preferences
  const [prefs, setPrefs] = useState(() => loadPrivacyPrefs());
  const [prefNotice, setPrefNotice] = useState('');

  // Confirmation dialogs
  const [historyClearModalOpen, setHistoryClearModalOpen] = useState(false);
  const [fileClearModalOpen, setFileClearModalOpen] = useState(false);
  const [fileDeleteTarget, setFileDeleteTarget] = useState(null); // single file to delete
  const [bulkFileDeleteModalOpen, setBulkFileDeleteModalOpen] = useState(false);
  const [historyDeleteTarget, setHistoryDeleteTarget] = useState(null); // single history record to delete

  // Success messages
  const [successToast, setSuccessToast] = useState('');

  const showSuccess = (msg) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(''), 3500);
  };

  // Preference change handler
  const handleTogglePref = (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    savePrivacyPrefs(updated);
    setPrefNotice(t('privacy.prefSaved'));
    setTimeout(() => setPrefNotice(''), 2500);
  };

  // Select all / deselect all files
  const allFilesSelected = files.length > 0 && selectedFileIds.size === files.length;
  const toggleSelectAllFiles = () => {
    if (allFilesSelected) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(files.map((f) => f.id)));
    }
  };

  const toggleSelectFile = (id) => {
    setSelectedFileIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Execute single file deletion
  const confirmDeleteSingleFile = () => {
    if (!fileDeleteTarget) return;
    const remaining = deleteStoredFile(fileDeleteTarget.id);
    setFiles(remaining);
    setSelectedFileIds((prev) => {
      const next = new Set(prev);
      next.delete(fileDeleteTarget.id);
      return next;
    });
    if (previewFile?.id === fileDeleteTarget.id) setPreviewFile(null);
    setFileDeleteTarget(null);
    showSuccess(t('privacy.fileDeletedSuccess'));
  };

  // Execute bulk file deletion
  const confirmDeleteBulkFiles = () => {
    const ids = Array.from(selectedFileIds);
    if (ids.length === 0) return;
    const remaining = deleteStoredFilesBulk(ids);
    setFiles(remaining);
    setSelectedFileIds(new Set());
    if (previewFile && ids.includes(previewFile.id)) setPreviewFile(null);
    setBulkFileDeleteModalOpen(false);
    showSuccess(`${ids.length} ${t('privacy.filesDeletedSuccess')}`);
  };

  // Execute clear all files
  const confirmClearAllFiles = () => {
    const remaining = clearAllStoredFiles();
    setFiles(remaining);
    setSelectedFileIds(new Set());
    setPreviewFile(null);
    setFileClearModalOpen(false);
    showSuccess(t('privacy.allFilesClearedSuccess'));
  };

  // Execute single history item deletion
  const confirmDeleteSingleHistory = () => {
    if (!historyDeleteTarget) return;
    onDeleteHistoryItem?.(historyDeleteTarget.id);
    setHistoryDeleteTarget(null);
    showSuccess(t('privacy.historyItemDeleted'));
  };

  // Execute clear entire history
  const confirmClearEntireHistory = () => {
    onClearHistory?.();
    setHistoryClearModalOpen(false);
    showSuccess(t('privacy.historyClearedSuccess'));
  };

  return (
    <div className="view-container privacy-view-container">
      {/* Header */}
      <div className="view-header">
        <div className="view-header-main">
          <div className="view-title-wrap">
            <div className="view-icon-badge privacy-badge-icon">
              <Lock size={22} />
            </div>
            <div>
              <h1 className="view-title">{t('privacy.title')}</h1>
              <p className="view-subtitle">{t('privacy.subtitle')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification Bar */}
      {successToast && (
        <div className="privacy-success-banner" role="status" aria-live="polite">
          <Check size={16} />
          <span>{successToast}</span>
        </div>
      )}

      {/* Storage Backend Disclaimer Banner */}
      <div className="privacy-info-banner">
        <Info size={18} className="privacy-info-icon" />
        <div className="privacy-info-text">
          <strong>{t('privacy.storageNoticeTitle')}</strong>
          <p>
            {backendConfigured
              ? t('privacy.storageNoticeBackend')
              : t('privacy.storageNoticeLocal')}
          </p>
        </div>
      </div>

      <div className="privacy-content-grid">
        {/* ── Section 1: Analysis History Retention & Erasure ── */}
        <section className="privacy-card">
          <div className="privacy-card-header">
            <div className="card-header-left">
              <History size={18} className="section-icon" />
              <div>
                <h2 className="privacy-card-title">{t('privacy.historyTitle')}</h2>
                <p className="privacy-card-subtitle">{t('privacy.historySubtitle')}</p>
              </div>
            </div>
            <div className="card-header-actions">
              {history.length > 0 && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => setHistoryClearModalOpen(true)}
                >
                  <Trash2 size={14} />
                  <span>{t('privacy.clearAllHistory')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="privacy-card-body">
            <div className="history-summary-strip">
              <span>
                {t('privacy.totalRecords')}: <strong>{history.length}</strong>
              </span>
              <span className="dot-sep">•</span>
              <span>{t('privacy.storageLocation')}: <code>localStorage (browser)</code></span>
            </div>

            {history.length === 0 ? (
              <div className="privacy-empty-box">
                <History size={32} opacity={0.4} />
                <p>{t('privacy.noHistoryRecords')}</p>
              </div>
            ) : (
              <div className="privacy-table-wrap">
                <table className="privacy-table">
                  <thead>
                    <tr>
                      <th>{t('history.channel')}</th>
                      <th>{t('history.preview')}</th>
                      <th>{t('history.classification')}</th>
                      <th>{t('history.timestamp')}</th>
                      <th style={{ textAlign: 'right' }}>{t('history.action')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 5).map((item) => (
                      <tr key={item.id}>
                        <td>
                          <span className="badge-channel">{item.channel?.toUpperCase()}</span>
                        </td>
                        <td className="table-content-preview" title={item.content}>
                          {item.content?.length > 60
                            ? item.content.slice(0, 60) + '…'
                            : item.content || '—'}
                        </td>
                        <td>
                          <StatusBadge classification={item.classification} />
                        </td>
                        <td className="table-date-cell">{formatDate(item.timestamp)}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn-delete-row"
                            title={t('privacy.deleteRecord')}
                            onClick={() => setHistoryDeleteTarget(item)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {history.length > 5 && (
                  <div className="privacy-more-row">
                    <span>
                      {t('privacy.showingRecent')} 5 {t('history.ofRecords')} {history.length}.
                    </span>
                    <button
                      type="button"
                      className="btn-link-action"
                      onClick={() => onNavigateHistory?.()}
                    >
                      <span>{t('privacy.viewManageAllHistory')}</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ── Section 2: Manage Uploaded Files ── */}
        <section className="privacy-card">
          <div className="privacy-card-header">
            <div className="card-header-left">
              <HardDrive size={18} className="section-icon" />
              <div>
                <h2 className="privacy-card-title">{t('privacy.uploadedFilesTitle')}</h2>
                <p className="privacy-card-subtitle">{t('privacy.uploadedFilesSubtitle')}</p>
              </div>
            </div>
            <div className="card-header-actions">
              {selectedFileIds.size > 0 && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => setBulkFileDeleteModalOpen(true)}
                >
                  <Trash2 size={14} />
                  <span>
                    {t('privacy.deleteSelected')} ({selectedFileIds.size})
                  </span>
                </button>
              )}
              {files.length > 0 && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => setFileClearModalOpen(true)}
                >
                  <Trash2 size={14} />
                  <span>{t('privacy.clearAllFiles')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="privacy-card-body">
            {files.length === 0 ? (
              <div className="privacy-empty-box">
                <HardDrive size={32} opacity={0.4} />
                <p>{t('privacy.noUploadedFiles')}</p>
              </div>
            ) : (
              <div className="privacy-table-wrap">
                <table className="privacy-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}>
                        <button
                          type="button"
                          className="btn-checkbox"
                          onClick={toggleSelectAllFiles}
                          title={allFilesSelected ? 'Deselect all' : 'Select all'}
                        >
                          {allFilesSelected ? <CheckSquare size={16} /> : <Square size={16} />}
                        </button>
                      </th>
                      <th>{t('privacy.fileColName')}</th>
                      <th>{t('privacy.fileColType')}</th>
                      <th>{t('privacy.fileColSize')}</th>
                      <th>{t('privacy.fileColDate')}</th>
                      <th style={{ textAlign: 'right' }}>{t('privacy.fileColActions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((file) => {
                      const isSelected = selectedFileIds.has(file.id);
                      const Icon = getFileIcon(file.type, file.name);
                      return (
                        <tr key={file.id} className={isSelected ? 'row-selected' : ''}>
                          <td>
                            <button
                              type="button"
                              className="btn-checkbox"
                              onClick={() => toggleSelectFile(file.id)}
                            >
                              {isSelected ? (
                                <CheckSquare size={16} color="#38bdf8" />
                              ) : (
                                <Square size={16} />
                              )}
                            </button>
                          </td>
                          <td>
                            <div className="file-name-cell">
                              <Icon size={16} className="file-cell-icon" />
                              <span className="file-cell-name" title={file.name}>
                                {file.name}
                              </span>
                            </div>
                          </td>
                          <td className="table-type-cell">
                            {file.type?.split('/')[1]?.toUpperCase() || 'DOCUMENT'}
                          </td>
                          <td className="table-size-cell">{formatBytes(file.size)}</td>
                          <td className="table-date-cell">{formatDate(file.uploadedAt)}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="cell-actions-right">
                              {file.previewUrl && (
                                <button
                                  type="button"
                                  className="btn-view-preview"
                                  onClick={() => setPreviewFile(file)}
                                  title="Preview file"
                                >
                                  <Eye size={14} />
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn-delete-row"
                                onClick={() => setFileDeleteTarget(file)}
                                title={t('privacy.deleteFile')}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* ── Section 3: Privacy Preferences & Retention Policy ── */}
        <section className="privacy-card">
          <div className="privacy-card-header">
            <div className="card-header-left">
              <ShieldCheck size={18} className="section-icon" />
              <div>
                <h2 className="privacy-card-title">{t('privacy.prefsTitle')}</h2>
                <p className="privacy-card-subtitle">{t('privacy.prefsSubtitle')}</p>
              </div>
            </div>
            {prefNotice && (
              <span className="pref-notice-badge">✓ {prefNotice}</span>
            )}
          </div>

          <div className="privacy-card-body">
            <div className="privacy-toggles-list">
              {/* Setting 1: Auto delete temporary uploaded files after analysis */}
              <div className="privacy-toggle-item">
                <div className="toggle-text-block">
                  <h3 className="toggle-label">{t('privacy.autoDeleteTitle')}</h3>
                  <p className="toggle-desc">{t('privacy.autoDeleteDesc')}</p>
                </div>
                <button
                  type="button"
                  className={`privacy-switch ${prefs.autoDeleteAfterAnalysis ? 'active' : ''}`}
                  onClick={() => handleTogglePref('autoDeleteAfterAnalysis')}
                  role="switch"
                  aria-checked={prefs.autoDeleteAfterAnalysis}
                >
                  <span className="switch-thumb" />
                </button>
              </div>

              {/* Setting 2: Do not retain uploaded files longer than necessary */}
              <div className="privacy-toggle-item">
                <div className="toggle-text-block">
                  <h3 className="toggle-label">{t('privacy.retentionTitle')}</h3>
                  <p className="toggle-desc">{t('privacy.retentionDesc')}</p>
                </div>
                <button
                  type="button"
                  className={`privacy-switch ${prefs.doNotRetainLonger ? 'active' : ''}`}
                  onClick={() => handleTogglePref('doNotRetainLonger')}
                  role="switch"
                  aria-checked={prefs.doNotRetainLonger}
                >
                  <span className="switch-thumb" />
                </button>
              </div>
            </div>

            {/* Privacy Transparency Info Section */}
            <div className="privacy-explanation-card">
              <div className="explanation-header">
                <ShieldCheck size={18} color="#38bdf8" />
                <h4>{t('privacy.handlingTitle')}</h4>
              </div>
              <ul className="explanation-bullets">
                <li>
                  <strong>{t('privacy.handlingBullet1Title')}:</strong>{' '}
                  {t('privacy.handlingBullet1Desc')}
                </li>
                <li>
                  <strong>{t('privacy.handlingBullet2Title')}:</strong>{' '}
                  {t('privacy.handlingBullet2Desc')}
                </li>
                <li>
                  <strong>{t('privacy.handlingBullet3Title')}:</strong>{' '}
                  {t('privacy.handlingBullet3Desc')}
                </li>
                <li>
                  <strong>{t('privacy.handlingBullet4Title')}:</strong>{' '}
                  {t('privacy.handlingBullet4Desc')}
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* ── File Preview Modal ── */}
      {previewFile && (
        <div className="modal-backdrop" onClick={() => setPreviewFile(null)}>
          <div
            className="modal-container preview-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-header">
              <div className="modal-title-wrap">
                <Eye size={18} />
                <span>{previewFile.name}</span>
              </div>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setPreviewFile(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body preview-modal-body">
              {previewFile.previewUrl ? (
                <img
                  src={previewFile.previewUrl}
                  alt={previewFile.name}
                  className="modal-preview-img"
                />
              ) : (
                <div className="modal-preview-fallback">
                  <FileText size={48} opacity={0.4} />
                  <p>{previewFile.extractedSnippet || 'Preview not available for this document.'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirm Clear Entire History ── */}
      {historyClearModalOpen && (
        <div className="modal-backdrop" onClick={() => setHistoryClearModalOpen(false)}>
          <div
            className="modal-container confirm-modal"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div className="confirm-modal-icon warning">
              <AlertTriangle size={28} />
            </div>
            <h3 className="confirm-modal-title">{t('privacy.confirmClearHistoryTitle')}</h3>
            <p className="confirm-modal-message">{t('privacy.confirmClearHistoryMsg')}</p>
            <div className="confirm-modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setHistoryClearModalOpen(false)}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmClearEntireHistory}
              >
                {t('privacy.confirmDeleteAllBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirm Delete Single History Record ── */}
      {historyDeleteTarget && (
        <div className="modal-backdrop" onClick={() => setHistoryDeleteTarget(null)}>
          <div
            className="modal-container confirm-modal"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div className="confirm-modal-icon warning">
              <Trash2 size={28} />
            </div>
            <h3 className="confirm-modal-title">{t('privacy.confirmDeleteRecordTitle')}</h3>
            <p className="confirm-modal-message">
              {t('privacy.confirmDeleteRecordMsg')}:
              <br />
              <em>
                {historyDeleteTarget.content?.slice(0, 80) || 'This entry'}
                {historyDeleteTarget.content?.length > 80 ? '…' : ''}
              </em>
            </p>
            <div className="confirm-modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setHistoryDeleteTarget(null)}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmDeleteSingleHistory}
              >
                {t('privacy.deleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirm Delete Single File ── */}
      {fileDeleteTarget && (
        <div className="modal-backdrop" onClick={() => setFileDeleteTarget(null)}>
          <div
            className="modal-container confirm-modal"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div className="confirm-modal-icon warning">
              <Trash2 size={28} />
            </div>
            <h3 className="confirm-modal-title">{t('privacy.confirmDeleteFileTitle')}</h3>
            <p className="confirm-modal-message">
              {t('privacy.confirmDeleteFileMsg')}: <strong>{fileDeleteTarget.name}</strong>?
            </p>
            <div className="confirm-modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFileDeleteTarget(null)}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmDeleteSingleFile}
              >
                {t('privacy.deleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirm Bulk Delete Files ── */}
      {bulkFileDeleteModalOpen && (
        <div className="modal-backdrop" onClick={() => setBulkFileDeleteModalOpen(false)}>
          <div
            className="modal-container confirm-modal"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div className="confirm-modal-icon warning">
              <Trash2 size={28} />
            </div>
            <h3 className="confirm-modal-title">{t('privacy.confirmBulkDeleteTitle')}</h3>
            <p className="confirm-modal-message">
              {t('privacy.confirmBulkDeleteMsg')} ({selectedFileIds.size} files)?
            </p>
            <div className="confirm-modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setBulkFileDeleteModalOpen(false)}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmDeleteBulkFiles}
              >
                {t('privacy.deleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirm Clear All Files ── */}
      {fileClearModalOpen && (
        <div className="modal-backdrop" onClick={() => setFileClearModalOpen(false)}>
          <div
            className="modal-container confirm-modal"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div className="confirm-modal-icon warning">
              <AlertTriangle size={28} />
            </div>
            <h3 className="confirm-modal-title">{t('privacy.confirmClearAllFilesTitle')}</h3>
            <p className="confirm-modal-message">{t('privacy.confirmClearAllFilesMsg')}</p>
            <div className="confirm-modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFileClearModalOpen(false)}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmClearAllFiles}
              >
                {t('privacy.confirmClearAllFilesBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
