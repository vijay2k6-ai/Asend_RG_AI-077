import React, { useState, useRef, useCallback } from 'react';
import {
  Upload,
  X,
  FileText,
  Image as ImageIcon,
  FileType,
  Info,
  Shield,
  Loader2,
  Copy,
  Check,
  AlertTriangle,
  ArrowRight,
  Eye,
  FileCheck,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import Tesseract from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import { useAppContext } from '../../contexts/AppContext';
import { analyzeSubmission } from '../../services/apiContract';
import StatusBadge from '../common/StatusBadge';
import { addUploadedFileRecord, loadPrivacyPrefs } from '../../utils/fileStorage';

// Set up pdfjs worker using unpkg CDN matching version
try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.0.379'}/build/pdf.worker.min.mjs`;
} catch (e) {
  // worker fallback
}

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB limit
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf', 'text/plain'];
const ACCEPT_ATTR = '.jpg,.jpeg,.png,.pdf,.txt';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileTypeDisplay(type, name) {
  if (type === 'image/jpeg' || type === 'image/jpg') return 'JPEG Image';
  if (type === 'image/png') return 'PNG Image';
  if (type === 'application/pdf') return 'PDF Document';
  if (type === 'text/plain') return 'Text Document (TXT)';
  if (name?.endsWith('.txt')) return 'Text Document (TXT)';
  if (name?.endsWith('.pdf')) return 'PDF Document';
  return type || 'File Document';
}

function getFileIcon(type, name) {
  if (type?.startsWith('image/') || /\.(jpg|jpeg|png)$/i.test(name)) return ImageIcon;
  if (type === 'application/pdf' || /\.pdf$/i.test(name)) return FileType;
  return FileText;
}

export default function FileUploadView({ onAnalysisComplete, onRecordAnalysis }) {
  const { t, language } = useAppContext();

  // File state
  const [file, setFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const [isTxt, setIsTxt] = useState(false);
  const [txtPreviewContent, setTxtPreviewContent] = useState('');
  
  // Extraction state
  const [extractedText, setExtractedText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [extractionStatusText, setExtractionStatusText] = useState('');
  const [extractError, setExtractError] = useState('');
  const [fileError, setFileError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(false);

  // Analysis result state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const inputRef = useRef(null);

  // Extract text from PDF
  const extractPdfText = useCallback(async (fileObj) => {
    setIsExtracting(true);
    setExtractionProgress(15);
    setExtractionStatusText(t('upload.pdfProgress'));
    try {
      const arrayBuffer = await fileObj.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      setExtractionProgress(40);

      let fullText = '';
      const numPages = pdf.numPages;
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item) => item.str).join(' ');
        fullText += (pageText ? pageText + '\n\n' : '');
        setExtractionProgress(40 + Math.floor((i / numPages) * 50));
      }

      setExtractionProgress(100);
      const cleaned = fullText.trim();
      setExtractedText(cleaned);
      if (!cleaned) {
        setExtractError(t('upload.noTextWarning'));
      }
    } catch (err) {
      console.error('PDF extraction error:', err);
      setExtractError('Could not read PDF text directly. If this PDF contains scanned images, please take a screenshot and upload as PNG/JPG.');
    } finally {
      setIsExtracting(false);
    }
  }, [t]);

  // Extract text from Image via Tesseract OCR
  const extractImageText = useCallback(async (imageSrcOrFile) => {
    setIsExtracting(true);
    setExtractionProgress(10);
    setExtractionStatusText(t('upload.ocrProgress'));

    try {
      const ocrLangs = language === 'kn' ? 'kan+eng' : language === 'hi' ? 'hin+eng' : 'eng';
      const result = await Tesseract.recognize(imageSrcOrFile, ocrLangs, {
        logger: (m) => {
          if (m.status === 'recognizing text' && m.progress != null) {
            setExtractionProgress(Math.min(95, Math.floor(m.progress * 100)));
            setExtractionStatusText(`${t('upload.ocrProgress')} ${Math.floor(m.progress * 100)}%`);
          } else if (m.status) {
            setExtractionStatusText(m.status);
          }
        }
      });

      setExtractionProgress(100);
      const text = result?.data?.text?.trim() || '';
      setExtractedText(text);
      if (!text) {
        setExtractError(t('upload.noTextWarning'));
      }
    } catch (err) {
      console.error('Image OCR error:', err);
      // Fallback to English only if multilingual worker fails
      try {
        setExtractionStatusText('Retrying with English OCR...');
        const retryResult = await Tesseract.recognize(imageSrcOrFile, 'eng');
        const retryText = retryResult?.data?.text?.trim() || '';
        setExtractedText(retryText);
        if (!retryText) setExtractError(t('upload.noTextWarning'));
      } catch (retryErr) {
        setExtractError('Text extraction failed on this image. You can type or paste the message text manually below.');
      }
    } finally {
      setIsExtracting(false);
    }
  }, [language, t]);

  // Extract text from plain TXT
  const extractTxtFile = useCallback((fileObj) => {
    setIsExtracting(true);
    setExtractionProgress(30);
    setExtractionStatusText('Reading text file...');

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = (e.target.result || '').trim();
      setExtractedText(text);
      setTxtPreviewContent(text.slice(0, 1000));
      setExtractionProgress(100);
      setIsExtracting(false);
      if (!text) {
        setExtractError(t('upload.noTextWarning'));
      }
    };
    reader.onerror = () => {
      setExtractError('Failed to read text file.');
      setIsExtracting(false);
    };
    reader.readAsText(fileObj);
  }, [t]);

  // Process chosen file
  const processFile = useCallback((f) => {
    // Reset prior state
    setFileError('');
    setExtractError('');
    setExtractedText('');
    setAnalysisResult(null);
    setFilePreviewUrl(null);
    setIsPdf(false);
    setIsTxt(false);
    setTxtPreviewContent('');

    if (!f) return;

    // Validate size
    if (f.size > MAX_BYTES) {
      setFileError('File exceeds 10 MB limit. Please select a smaller file.');
      return;
    }

    // Validate type
    const isImage = f.type.startsWith('image/') || /\.(jpg|jpeg|png)$/i.test(f.name);
    const isPdfDoc = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    const isTxtDoc = f.type === 'text/plain' || /\.txt$/i.test(f.name);

    if (!isImage && !isPdfDoc && !isTxtDoc) {
      setFileError('Unsupported file format. Please upload JPG, JPEG, PNG, PDF, or TXT.');
      return;
    }

    setFile(f);

    if (isImage) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target.result;
        setFilePreviewUrl(url);
        extractImageText(url);
        addUploadedFileRecord(f, url);
      };
      reader.readAsDataURL(f);
    } else if (isPdfDoc) {
      setIsPdf(true);
      const url = URL.createObjectURL(f);
      setFilePreviewUrl(url);
      extractPdfText(f);
      addUploadedFileRecord(f);
    } else if (isTxtDoc) {
      setIsTxt(true);
      extractTxtFile(f);
      addUploadedFileRecord(f);
    }
  }, [extractImageText, extractPdfText, extractTxtFile]);

  const handleFileInput = (e) => {
    const f = e.target.files?.[0];
    if (f) processFile(f);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) processFile(f);
  };

  const handleRemoveFile = () => {
    if (filePreviewUrl && isPdf) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setFile(null);
    setFilePreviewUrl(null);
    setIsPdf(false);
    setIsTxt(false);
    setTxtPreviewContent('');
    setExtractedText('');
    setAnalysisResult(null);
    setExtractError('');
    setFileError('');
    setIsExtracting(false);
    setExtractionProgress(0);
  };

  const handleCopyText = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleAnalyze = async () => {
    if (!extractedText.trim()) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      // Infer best channel: if text looks like URL, channel='url'; else 'sms'
      const looksLikeUrl = /^https?:\/\/[^\s]+$/i.test(extractedText.trim());
      const channel = looksLikeUrl ? 'url' : 'sms';
      const submission = {
        channel,
        content: extractedText.trim(),
        targetUrl: looksLikeUrl ? extractedText.trim() : undefined,
        messageBody: !looksLikeUrl ? extractedText.trim() : undefined
      };

      const result = await analyzeSubmission(submission);
      setAnalysisResult(result);
      onRecordAnalysis?.(result);
    } catch (err) {
      console.error('Analysis error:', err);
      setExtractError(err?.message || 'Unable to complete scam analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewFullReport = () => {
    if (analysisResult && onAnalysisComplete) {
      onAnalysisComplete(analysisResult);
    }
  };

  const FileIconComponent = file ? getFileIcon(file.type, file.name) : Upload;

  return (
    <div className="view-container upload-view-container">
      {/* View Header */}
      <div className="view-header">
        <div className="view-header-main">
          <div className="view-title-wrap">
            <div className="view-icon-badge">
              <Upload size={22} />
            </div>
            <div>
              <h1 className="view-title">{t('upload.title')}</h1>
              <p className="view-subtitle">{t('upload.subtitle')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="upload-view-content">
        {/* Upload & Dropzone Area */}
        {!file ? (
          <div
            className={`file-upload-card dropzone-card ${dragOver ? 'dropzone-active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
          >
            <div className="dropzone-icon-circle">
              <Upload size={36} />
            </div>
            <h2 className="dropzone-title">
              {t('upload.dragDrop')}{' '}
              <span className="dropzone-browse-text">{t('upload.browse')}</span>
            </h2>
            <p className="dropzone-hint">{t('upload.supportedHint')}</p>

            <div className="file-format-pills">
              <span className="format-pill">JPG</span>
              <span className="format-pill">JPEG</span>
              <span className="format-pill">PNG</span>
              <span className="format-pill">PDF</span>
              <span className="format-pill">TXT</span>
              <span className="format-pill">Max 10 MB</span>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT_ATTR}
              onChange={handleFileInput}
              style={{ display: 'none' }}
              aria-label="Upload file input"
            />
          </div>
        ) : (
          <div className="uploaded-file-workspace">
            {/* File Info Bar */}
            <div className="uploaded-file-banner">
              <div className="uploaded-file-left">
                <div className="file-badge-icon">
                  <FileIconComponent size={24} />
                </div>
                <div className="file-badge-meta">
                  <h3 className="uploaded-file-name" title={file.name}>{file.name}</h3>
                  <p className="uploaded-file-details">
                    <span>{getFileTypeDisplay(file.type, file.name)}</span>
                    <span className="dot-sep">•</span>
                    <span>{formatBytes(file.size)}</span>
                  </p>
                </div>
              </div>
              <div className="uploaded-file-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm remove-file-btn"
                  onClick={handleRemoveFile}
                  title="Remove this file and select another"
                >
                  <X size={15} />
                  <span>{t('upload.remove')}</span>
                </button>
              </div>
            </div>

            {/* Split Grid: Preview (Left) and Extracted Content (Right) */}
            <div className="upload-panels-grid">
              {/* Left Column: Preview */}
              <div className="upload-panel file-preview-section">
                <div className="upload-panel-header">
                  <div className="panel-title-wrap">
                    <Eye size={16} />
                    <span>{t('upload.preview')}</span>
                  </div>
                  <span className="panel-badge-sub">
                    {file.name.split('.').pop()?.toUpperCase()}
                  </span>
                </div>

                <div className="file-preview-body">
                  {/* Image Preview */}
                  {filePreviewUrl && !isPdf && (
                    <div className="image-preview-wrapper">
                      <img
                        src={filePreviewUrl}
                        alt="Uploaded file preview"
                        className="preview-img-element"
                      />
                    </div>
                  )}

                  {/* PDF Preview */}
                  {isPdf && filePreviewUrl && (
                    <div className="pdf-preview-wrapper">
                      <iframe
                        src={`${filePreviewUrl}#toolbar=0&navpanes=0`}
                        title="PDF Document Preview"
                        className="pdf-preview-frame"
                      />
                    </div>
                  )}

                  {/* TXT Preview */}
                  {isTxt && (
                    <div className="txt-preview-wrapper">
                      <div className="txt-preview-header">
                        <FileText size={16} />
                        <span>Plain Text File Preview</span>
                      </div>
                      <pre className="txt-preview-content">
                        {txtPreviewContent || '(Empty text file)'}
                      </pre>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: OCR / Extracted Text + Analysis */}
              <div className="upload-panel file-extract-section">
                <div className="upload-panel-header">
                  <div className="panel-title-wrap">
                    <FileCheck size={16} />
                    <span>{t('upload.extractedText')}</span>
                  </div>
                  {extractedText && (
                    <div className="header-actions">
                      <button
                        type="button"
                        className="btn-icon-subtle"
                        onClick={handleCopyText}
                        title={t('upload.copyText')}
                      >
                        {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                        <span className="btn-icon-label">{copied ? t('upload.copied') : t('upload.copyText')}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="file-extract-body">
                  {/* Loading/Extracting Status */}
                  {isExtracting && (
                    <div className="extraction-progress-box">
                      <div className="progress-spinner-row">
                        <Loader2 size={20} className="spin" />
                        <span className="progress-status-text">
                          {extractionStatusText || t('upload.extracting')}
                        </span>
                      </div>
                      <div className="progress-bar-track">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${extractionProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Warning / Error Message */}
                  {extractError && !isExtracting && (
                    <div className="upload-alert-box alert-warning">
                      <AlertTriangle size={16} />
                      <span>{extractError}</span>
                    </div>
                  )}

                  {/* Editable Text Area for Extracted Content */}
                  <div className="extracted-textarea-wrap">
                    <textarea
                      className="extracted-textarea"
                      value={extractedText}
                      onChange={(e) => setExtractedText(e.target.value)}
                      placeholder={isExtracting ? 'Extracting text from file...' : 'Extracted text will appear here. You can edit, add, or correct it before scanning.'}
                      rows={8}
                    />
                    <div className="textarea-footer">
                      <span className="char-count">
                        {extractedText.length} {t('upload.chars')}
                      </span>
                      {extractedText.trim() && (
                        <span className="editable-hint">
                          ✓ Review and edit before scanning
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Analyze Button */}
                  <div className="extract-actions-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg analyze-extract-btn"
                      onClick={handleAnalyze}
                      disabled={isAnalyzing || isExtracting || !extractedText.trim()}
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 size={18} className="spin" />
                          <span>{t('dashboard.analyzing')}</span>
                        </>
                      ) : (
                        <>
                          <Shield size={18} />
                          <span>{t('upload.analyzeFile')}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Inline Analysis Results */}
                  {analysisResult && (
                    <div className="inline-analysis-card">
                      <div className="inline-analysis-top">
                        <div className="inline-result-left">
                          <StatusBadge classification={analysisResult.classification} />
                          <span className="inline-risk-score">
                            {t('result.riskScore')}: <strong>{analysisResult.riskScore}/100</strong>
                          </span>
                        </div>
                        <span className="inline-mock-tag">Demo Mode</span>
                      </div>

                      {/* Threat Summary */}
                      {analysisResult.summary && (
                        <p className="inline-result-summary">
                          {analysisResult.summary}
                        </p>
                      )}

                      {/* Indicators */}
                      {analysisResult.indicators && analysisResult.indicators.length > 0 && (
                        <div className="inline-indicators-block">
                          <p className="indicators-label">{t('result.indicators')}:</p>
                          <div className="indicators-pill-wrap">
                            {analysisResult.indicators.map((ind, i) => (
                              <span key={i} className="indicator-pill">
                                <AlertTriangle size={12} />
                                {ind}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Safety Action */}
                      {analysisResult.recommendedAction && (
                        <div className="inline-action-box">
                          <strong>{t('result.safetyAction')}:</strong> {analysisResult.recommendedAction}
                        </div>
                      )}

                      {/* View Full Report Button */}
                      {onAnalysisComplete && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-block full-report-btn"
                          onClick={handleViewFullReport}
                        >
                          <span>{t('upload.viewFullReport')}</span>
                          <ArrowRight size={16} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* File Error Notification */}
        {fileError && (
          <div className="upload-alert-box alert-danger">
            <AlertTriangle size={16} />
            <span>{fileError}</span>
          </div>
        )}
      </div>
    </div>
  );
}
