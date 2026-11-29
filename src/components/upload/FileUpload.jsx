import React, { useState, useRef, useCallback } from 'react';
import {
  Upload,
  X,
  FileText,
  Image as ImageIcon,
  FileType,
  Info,
  Shield,
  Loader2
} from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf', 'text/plain'];
const ACCEPT_ATTR = '.jpg,.jpeg,.png,.pdf,.txt';

// Demo OCR text for images and PDFs
const DEMO_IMAGE_TEXT =
  'Dear Customer, we detected an unauthorized sign-in to your account. Click http://bit.ly/3xVerify-AccountNow to confirm your identity and avoid suspension. This link expires in 24 hours.';
const DEMO_PDF_TEXT =
  'URGENT NOTICE: Your KYC verification is pending. Visit http://paypa1-secure-verify.com/kyc immediately. Failure to comply may result in account deactivation.';

function getFileIcon(type) {
  if (type.startsWith('image/')) return ImageIcon;
  if (type === 'application/pdf') return FileType;
  return FileText;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUpload({ onAnalyzeText, isAnalyzing }) {
  const { t } = useAppContext();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null); // base64 for images
  const [extractedText, setExtractedText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractNote, setExtractNote] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState('');

  const inputRef = useRef(null);

  const processFile = useCallback((f) => {
    setFileError('');
    setExtractedText('');
    setExtractNote('');
    setPreview(null);

    if (!ACCEPTED.includes(f.type)) {
      setFileError('Unsupported file type. Use JPG, PNG, PDF, or TXT.');
      return;
    }
    if (f.size > MAX_BYTES) {
      setFileError('File exceeds 10 MB limit.');
      return;
    }

    setFile(f);
    setExtracting(true);

    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
        // Demo OCR — real OCR not implemented
        setTimeout(() => {
          setExtractedText(DEMO_IMAGE_TEXT);
          setExtractNote(t('upload.imageNote'));
          setExtracting(false);
        }, 800);
      };
      reader.readAsDataURL(f);
    } else if (f.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result || '';
        setExtractedText(text);
        setExtractNote(t('upload.txtNote'));
        setExtracting(false);
      };
      reader.readAsText(f);
    } else if (f.type === 'application/pdf') {
      // Demo — real PDF parsing not implemented
      setTimeout(() => {
        setExtractedText(DEMO_PDF_TEXT);
        setExtractNote(t('upload.pdfNote'));
        setExtracting(false);
      }, 1000);
    }
  }, [t]);

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) processFile(f);
    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) processFile(f);
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setExtractedText('');
    setExtractNote('');
    setExtracting(false);
    setFileError('');
  };

  const handleAnalyze = () => {
    if (extractedText.trim()) onAnalyzeText(extractedText.trim());
  };

  const FileIcon = file ? getFileIcon(file.type) : Upload;

  return (
    <div className="file-upload-panel">
      <div className="file-upload-header">
        <Upload size={16} className="file-upload-header-icon" />
        <div>
          <p className="file-upload-title">{t('upload.title')}</p>
          <p className="file-upload-subtitle">{t('upload.subtitle')}</p>
        </div>
      </div>

      {!file ? (
        <div
          className={`file-drop-zone ${dragOver ? 'file-drop-zone--active' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          aria-label="Drop zone for file upload"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        >
          <Upload size={30} className="file-drop-icon" />
          <p className="file-drop-text">
            {t('upload.dragDrop')}{' '}
            <span className="file-drop-browse">{t('upload.browse')}</span>
          </p>
          <p className="file-drop-hint">JPG · PNG · PDF · TXT · max 10 MB</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT_ATTR}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>
      ) : (
        <div className="file-preview-panel">
          {/* File meta row */}
          <div className="file-meta-row">
            <div className="file-meta-left">
              <div className="file-type-icon-wrap">
                <FileIcon size={22} />
              </div>
              <div>
                <p className="file-meta-name">{file.name}</p>
                <p className="file-meta-info">
                  {file.type || 'unknown'} · {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleRemove}>
              <X size={14} />
              {t('upload.remove')}
            </button>
          </div>

          {/* Image preview */}
          {preview && (
            <div className="file-img-preview-wrap">
              <img src={preview} alt="Uploaded preview" className="file-img-preview" />
            </div>
          )}

          {/* Extraction status */}
          {extracting ? (
            <div className="file-extracting-row">
              <Loader2 size={15} className="spin" />
              <span>{t('upload.extracting')}</span>
            </div>
          ) : extractedText ? (
            <div className="file-extracted-block">
              {extractNote && (
                <div className="camera-demo-notice" style={{ marginBottom: '8px' }}>
                  <Info size={13} />
                  <span>{extractNote}</span>
                </div>
              )}
              <p className="file-extracted-label">{t('upload.preview')}</p>
              <div className="file-extracted-text">{extractedText.slice(0, 300)}{extractedText.length > 300 ? '…' : ''}</div>
            </div>
          ) : null}

          {fileError && (
            <p className="assistant-error" role="alert" style={{ marginTop: '8px' }}>
              {fileError}
            </p>
          )}

          {/* Analyze button */}
          {extractedText && !extracting && (
            <div className="file-upload-actions">
              <button
                type="button"
                className="assistant-analyze-btn"
                onClick={handleAnalyze}
                disabled={isAnalyzing}
              >
                {isAnalyzing ? (
                  <><Loader2 size={16} className="spin" /><span>{t('dashboard.analyzing')}</span></>
                ) : (
                  <><Shield size={16} /><span>{t('upload.analyzeFile')}</span></>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {fileError && !file && (
        <p className="assistant-error" role="alert" style={{ marginTop: '8px' }}>
          {fileError}
        </p>
      )}
    </div>
  );
}
