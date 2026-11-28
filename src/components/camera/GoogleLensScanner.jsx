import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  Image as ImageIcon,
  RotateCcw,
  RefreshCw,
  X,
  Shield,
  Loader2,
  Check,
  Copy,
  AlertTriangle,
  ArrowRight,
  Eye,
  Sparkles,
  Info
} from 'lucide-react';
import Tesseract from 'tesseract.js';
import { useAppContext } from '../../contexts/AppContext';
import { analyzeSubmission } from '../../services/apiContract';
import StatusBadge from '../common/StatusBadge';

export default function GoogleLensScanner({
  isOpen,
  onClose,
  onInsertToDetector,
  onAnalysisComplete,
  initialMode = 'camera' // 'camera' or 'gallery'
}) {
  const { t, language } = useAppContext();

  // Stages: 'camera' | 'processing' | 'review' | 'result' | 'error'
  const [stage, setStage] = useState('camera');
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' | 'user'
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState('');
  const [ocrLang, setOcrLang] = useState('eng'); // 'eng' | 'hin' | 'kan' | 'eng+hin'
  const [errorMsg, setErrorMsg] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const galleryInputRef = useRef(null);

  // Sync default OCR language with app language if applicable
  useEffect(() => {
    if (language === 'hi') setOcrLang('hin');
    else if (language === 'kn') setOcrLang('kan');
    else setOcrLang('eng');
  }, [language]);

  // Check available camera devices
  useEffect(() => {
    if (navigator.mediaDevices?.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices().then((devices) => {
        const videoDevices = devices.filter((d) => d.kind === 'videoinput');
        setHasMultipleCameras(videoDevices.length > 1);
      }).catch(() => {});
    }
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Stop camera when closing
  const handleClose = useCallback(() => {
    stopStream();
    onClose();
  }, [stopStream, onClose]);

  // Start camera stream
  const startCamera = useCallback(async (facing = facingMode) => {
    stopStream();
    setErrorMsg('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(t('camera.notSupported') || 'Camera access is not supported by your browser.');
      setStage('error');
      return;
    }

    try {
      const constraints = {
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1920, min: 640 },
          height: { ideal: 1080, min: 480 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setStage('camera');

      // Bind to video element
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch (err) {
      console.warn('Camera error:', err);
      const isDenied = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      setErrorMsg(
        isDenied
          ? (t('camera.permDenied') || 'Camera permission was denied. Please allow camera permissions in your browser or select an image from your gallery.')
          : (t('camera.notSupported') || 'Unable to access camera on this device.')
      );
      setStage('error');
    }
  }, [facingMode, stopStream, t]);

  // Initial mode handling
  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }

    if (initialMode === 'gallery') {
      stopStream();
      setStage('camera'); // gallery can be triggered immediately
      setTimeout(() => galleryInputRef.current?.click(), 150);
    } else {
      startCamera();
    }

    return () => {
      stopStream();
    };
  }, [isOpen, initialMode, startCamera, stopStream]);

  // Switch between front and rear cameras
  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    startCamera(nextFacing);
  };

  // Perform Real OCR via Tesseract.js
  const runOCR = async (imgData) => {
    setStage('processing');
    setOcrProgress(5);
    setOcrStatus('Initializing AI OCR Engine...');

    try {
      // First attempt with user's selected language
      let recognizedText = '';
      try {
        const result = await Tesseract.recognize(imgData, ocrLang, {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              const p = Math.round((m.progress || 0) * 100);
              setOcrProgress(p);
              setOcrStatus(`Extracting text with Tesseract OCR (${p}%)...`);
            } else if (m.status) {
              setOcrStatus(m.status);
            }
          }
        });
        recognizedText = result?.data?.text?.trim() || '';
      } catch (ocrErr) {
        // If non-eng language data download fails, fallback smoothly to 'eng'
        if (ocrLang !== 'eng') {
          setOcrStatus('Falling back to English OCR engine...');
          const fallbackResult = await Tesseract.recognize(imgData, 'eng', {
            logger: (m) => {
              if (m.status === 'recognizing text') {
                const p = Math.round((m.progress || 0) * 100);
                setOcrProgress(p);
              }
            }
          });
          recognizedText = fallbackResult?.data?.text?.trim() || '';
        } else {
          throw ocrErr;
        }
      }

      setExtractedText(recognizedText);
      setStage('review');
    } catch (err) {
      console.error('OCR Error:', err);
      // Even if OCR fails due to poor image contrast, let user type/correct manually
      setExtractedText('');
      setStage('review');
    }
  };

  // Capture current video frame
  const handleCapture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;

    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    setImageSrc(dataUrl);
    stopStream();
    runOCR(dataUrl);
  };

  // Handle gallery file selection
  const handleGallerySelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    stopStream();
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      setImageSrc(dataUrl);
      runOCR(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Retake photo or select another image
  const handleRetake = () => {
    setImageSrc(null);
    setExtractedText('');
    setAnalysisResult(null);
    startCamera();
  };

  // Execute Scam Fraud Detection
  const handleAnalyzeFraud = async () => {
    if (!extractedText.trim()) return;

    setIsAnalyzing(true);
    try {
      const result = await analyzeSubmission({
        channel: 'sms',
        content: extractedText.trim()
      });
      setAnalysisResult(result);
      setStage('result');
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to analyze text for fraud.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Send to main detector form
  const handleInsertToDetector = () => {
    if (onInsertToDetector) {
      onInsertToDetector(extractedText.trim());
    }
    handleClose();
  };

  // View in full results view
  const handleInspectFullResult = () => {
    if (onAnalysisComplete && analysisResult) {
      onAnalysisComplete(analysisResult);
    }
    handleClose();
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay lens-modal-overlay" role="dialog" aria-modal="true" aria-label="SmartShield Lens Scanner">
      <div className="modal-card lens-modal-card">
        {/* Header */}
        <div className="lens-modal-header">
          <div className="lens-header-brand">
            <div className="lens-brand-badge">
              <Camera size={18} />
            </div>
            <div>
              <h2 className="lens-title">
                {t('camera.scanWithCamera') || 'Scan with Camera'}
              </h2>
              <p className="lens-subtitle">
                Google Lens-style scam detection for messages, QR codes &amp; emails
              </p>
            </div>
          </div>

          <div className="lens-header-actions">
            {/* OCR Language Selector */}
            <select
              className="lens-lang-select"
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value)}
              title="Select OCR Language"
              aria-label="Select OCR Language"
            >
              <option value="eng">English (eng)</option>
              <option value="hin">हिन्दी (Hindi)</option>
              <option value="kan">ಕನ್ನಡ (Kannada)</option>
            </select>

            <button
              type="button"
              className="modal-close-btn"
              onClick={handleClose}
              aria-label="Close scanner"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Hidden inputs & canvas */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/jpg"
          style={{ display: 'none' }}
          onChange={handleGallerySelect}
        />
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* ── STAGE 1: LIVE CAMERA VIEWFINDER ── */}
        {stage === 'camera' && (
          <div className="lens-viewfinder-container">
            <div className="lens-viewfinder">
              <video
                ref={videoRef}
                className="lens-video"
                autoPlay
                playsInline
                muted
              />

              {/* Google Lens Reticle Overlay */}
              <div className="lens-reticle-overlay" aria-hidden="true">
                <div className="lens-reticle-box">
                  <span className="reticle-corner reticle-tl" />
                  <span className="reticle-corner reticle-tr" />
                  <span className="reticle-corner reticle-bl" />
                  <span className="reticle-corner reticle-br" />
                  <div className="lens-scan-beam" />
                </div>
                <p className="lens-hint-text">
                  Align suspicious message or link within frame
                </p>
              </div>
            </div>

            {/* Viewfinder Controls Bar */}
            <div className="lens-controls-bar">
              {/* Gallery button */}
              <button
                type="button"
                className="lens-icon-btn"
                onClick={() => galleryInputRef.current?.click()}
                title={t('camera.chooseFromGallery') || 'Choose from Gallery'}
                aria-label="Upload image from gallery"
              >
                <ImageIcon size={22} />
                <span>Gallery</span>
              </button>

              {/* Shutter Button */}
              <button
                type="button"
                className="lens-shutter-btn"
                onClick={handleCapture}
                title="Capture Photo"
                aria-label="Capture photo for scanning"
              >
                <span className="lens-shutter-inner" />
              </button>

              {/* Switch camera (front / rear) */}
              <button
                type="button"
                className="lens-icon-btn"
                onClick={handleSwitchCamera}
                title={t('camera.switchCamera') || 'Switch Camera'}
                aria-label="Switch front or rear camera"
                disabled={!hasMultipleCameras}
              >
                <RefreshCw size={20} />
                <span>Flip</span>
              </button>
            </div>
          </div>
        )}

        {/* ── STAGE 2: OCR PROCESSING ANIMATION ── */}
        {stage === 'processing' && (
          <div className="lens-processing-container">
            {imageSrc && (
              <div className="lens-processing-preview-wrap">
                <img src={imageSrc} alt="Scanning" className="lens-processing-img" />
                <div className="lens-scan-beam" />
              </div>
            )}
            <div className="lens-progress-card">
              <div className="lens-progress-header">
                <Sparkles size={18} className="pulse-cyan" />
                <span>{ocrStatus || 'Extracting text using Tesseract.js OCR...'}</span>
              </div>
              <div className="lens-progress-track">
                <div
                  className="lens-progress-bar"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
              <span className="lens-progress-num mono">{ocrProgress}%</span>
            </div>
          </div>
        )}

        {/* ── STAGE 3: OCR REVIEW & EDIT TEXT ── */}
        {stage === 'review' && (
          <div className="lens-review-container">
            {/* Image thumbnail & actions */}
            <div className="lens-review-top">
              {imageSrc && (
                <div className="lens-thumbnail-wrap">
                  <img src={imageSrc} alt="Captured" className="lens-thumbnail" />
                </div>
              )}
              <div className="lens-thumbnail-meta">
                <p className="lens-ocr-badge">
                  <Sparkles size={14} />
                  <span>OCR Text Extracted</span>
                </p>
                <p className="lens-review-hint">
                  Review and edit any characters before running scam detection.
                </p>
                <div className="lens-thumbnail-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleRetake}
                  >
                    <RotateCcw size={14} />
                    {t('camera.retake') || 'Retake'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => galleryInputRef.current?.click()}
                  >
                    <ImageIcon size={14} />
                    {t('camera.chooseFromGallery') || 'Gallery'}
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Text Area */}
            <div className="lens-textarea-wrap">
              <div className="lens-textarea-header">
                <label htmlFor="lens-extracted-input" className="lens-textarea-label">
                  {t('camera.extractedTextLabel') || 'Extracted Text (Editable)'}
                </label>
                <div className="lens-textarea-tools">
                  <span className="assistant-char-count mono">
                    {extractedText.length} chars
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleCopyText}
                    disabled={!extractedText}
                  >
                    {copied ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <textarea
                id="lens-extracted-input"
                className="lens-textarea"
                rows={5}
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                placeholder="No text was automatically detected. You can type or paste the message here..."
                aria-label="Extracted message text"
              />
            </div>

            {/* Bottom Actions */}
            <div className="lens-review-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleInsertToDetector}
                disabled={!extractedText.trim()}
                title="Paste text into the Scam Detection page"
              >
                Paste to Detector Form
              </button>

              <button
                type="button"
                className="assistant-analyze-btn"
                onClick={handleAnalyzeFraud}
                disabled={isAnalyzing || !extractedText.trim()}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Shield size={16} />
                    <span>{t('camera.analyzeFraud') || 'Analyze for Fraud'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── STAGE 4: SCAM DETECTION RESULT ── */}
        {stage === 'result' && analysisResult && (
          <div className="lens-result-container">
            <div className="lens-result-card">
              <div className="assistant-result-top">
                <div className="assistant-result-badges">
                  <StatusBadge classification={analysisResult.classification} />
                  <span className="channel-pill">
                    <Camera size={13} />
                    Lens Scan
                  </span>
                </div>

                <div className="assistant-score-pill">
                  <span className="assistant-score-label">{t('result.riskScore') || 'Risk Score'}</span>
                  <span
                    className="assistant-score-value mono"
                    style={{
                      color:
                        analysisResult.classification === 'Safe'
                          ? '#16a34a'
                          : analysisResult.classification === 'Potentially Fraudulent'
                          ? '#dc2626'
                          : '#ea580c'
                    }}
                  >
                    {analysisResult.riskScore}/100
                  </span>
                </div>
              </div>

              {/* Score bar */}
              <div className="assistant-score-bar-track" aria-hidden="true">
                <div
                  className="assistant-score-bar-fill"
                  style={{
                    width: `${analysisResult.riskScore}%`,
                    backgroundColor:
                      analysisResult.classification === 'Safe'
                        ? '#16a34a'
                        : analysisResult.classification === 'Potentially Fraudulent'
                        ? '#dc2626'
                        : '#ea580c'
                  }}
                />
              </div>

              {/* Explanations & Indicators */}
              <div className="lens-result-body">
                {analysisResult.suspiciousPhrases?.length > 0 && (
                  <div className="lens-result-block">
                    <p className="lens-block-title">
                      <AlertTriangle size={15} color="#ea580c" />
                      Detected Suspicious Indicators:
                    </p>
                    <div className="chip-list">
                      {analysisResult.suspiciousPhrases.map((phrase, i) => (
                        <span key={i} className="phrase-chip">{phrase}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="lens-result-block">
                  <p className="lens-block-title">
                    <Info size={15} color="#0891b2" />
                    Explanation:
                  </p>
                  <p className="assistant-explanation-text">
                    {analysisResult.explanations?.[0] || 'Content checked against threat heuristics.'}
                  </p>
                </div>

                <div className="assistant-safety-box">
                  <div>
                    <strong className="assistant-safety-title">Recommended Safety Action</strong>
                    <p className="assistant-safety-text">{analysisResult.recommendedAction}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Result actions */}
            <div className="lens-result-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleRetake}
              >
                <RotateCcw size={15} />
                Scan Another
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleInspectFullResult}
              >
                <span>View Full Analysis</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* ── STAGE 5: CAMERA ERROR / PERMISSION DENIED ── */}
        {stage === 'error' && (
          <div className="lens-error-container">
            <AlertTriangle size={42} color="#ea580c" />
            <h3 className="lens-error-title">Camera Permission Required</h3>
            <p className="lens-error-desc">{errorMsg}</p>

            <div className="lens-error-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImageIcon size={16} />
                {t('camera.chooseFromGallery') || 'Choose from Gallery'}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => startCamera()}
              >
                <RotateCcw size={15} />
                Try Camera Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
