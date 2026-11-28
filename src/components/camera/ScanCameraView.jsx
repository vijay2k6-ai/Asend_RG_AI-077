import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  Image as ImageIcon,
  RotateCcw,
  RefreshCw,
  Shield,
  Loader2,
  Check,
  Copy,
  AlertTriangle,
  ArrowRight,
  Eye,
  Sparkles
} from 'lucide-react';
import Tesseract from 'tesseract.js';
import { useAppContext } from '../../contexts/AppContext';
import { analyzeSubmission } from '../../services/apiContract';
import StatusBadge from '../common/StatusBadge';

export default function ScanCameraView({
  onRecordAnalysis,
  onInspectResult,
  onInsertToDetector
}) {
  const { t, language } = useAppContext();

  // Stages: 'ready' | 'camera' | 'processing' | 'review' | 'result' | 'error'
  const [stage, setStage] = useState('ready');
  const [facingMode, setFacingMode] = useState('environment');
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState('');
  const [ocrLang, setOcrLang] = useState('eng');
  const [errorMsg, setErrorMsg] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    if (language === 'hi') setOcrLang('hin');
    else if (language === 'kn') setOcrLang('kan');
    else setOcrLang('eng');
  }, [language]);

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

  useEffect(() => {
    return () => stopStream();
  }, [stopStream]);

  const startCamera = useCallback(async (facing = facingMode) => {
    stopStream();
    setErrorMsg('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(t('camera.notSupported'));
      setStage('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1920, min: 640 },
          height: { ideal: 1080, min: 480 }
        },
        audio: false
      });
      streamRef.current = stream;
      setStage('camera');
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch (err) {
      const isDenied = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      setErrorMsg(isDenied ? t('camera.permDenied') : t('camera.notSupported'));
      setStage('error');
    }
  }, [facingMode, stopStream, t]);

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    startCamera(nextFacing);
  };

  const runOCR = async (imgData) => {
    setStage('processing');
    setOcrProgress(5);
    setOcrStatus(t('upload.ocrProgress'));

    try {
      let recognizedText = '';
      try {
        const result = await Tesseract.recognize(imgData, ocrLang, {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              const p = Math.round((m.progress || 0) * 100);
              setOcrProgress(p);
              setOcrStatus(`${t('upload.ocrProgress')} (${p}%)`);
            } else if (m.status) {
              setOcrStatus(m.status);
            }
          }
        });
        recognizedText = result?.data?.text?.trim() || '';
      } catch (ocrErr) {
        if (ocrLang !== 'eng') {
          setOcrStatus('Retrying with English OCR...');
          const fallbackResult = await Tesseract.recognize(imgData, 'eng', {
            logger: (m) => {
              if (m.status === 'recognizing text') {
                setOcrProgress(Math.round((m.progress || 0) * 100));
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
      setExtractedText('');
      setStage('review');
    }
  };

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

  const handleRetake = () => {
    setImageSrc(null);
    setExtractedText('');
    setAnalysisResult(null);
    setErrorMsg('');
    startCamera();
  };

  const handleAnalyzeFraud = async () => {
    if (!extractedText.trim()) return;
    setIsAnalyzing(true);
    setErrorMsg('');
    try {
      const looksLikeUrl = /^https?:\/\/[^\s]+$/i.test(extractedText.trim());
      const result = await analyzeSubmission({
        channel: looksLikeUrl ? 'url' : 'sms',
        content: extractedText.trim()
      });
      setAnalysisResult(result);
      setStage('result');
      onRecordAnalysis?.(result);
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to analyze extracted text.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="view-container camera-page-container">
      <div className="view-header">
        <div className="view-header-main">
          <div className="view-title-wrap">
            <div className="view-icon-badge">
              <Camera size={22} />
            </div>
            <div>
              <h1 className="view-title">{t('camera.scanWithCamera')}</h1>
              <p className="view-subtitle">{t('camera.subtitle')}</p>
            </div>
          </div>

          <div className="camera-page-controls">
            <select
              className="form-control select-control"
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value)}
              aria-label="OCR Language"
            >
              <option value="eng">OCR: English</option>
              <option value="hin">OCR: Hindi (हिन्दी)</option>
              <option value="kan">OCR: Kannada (ಕನ್ನಡ)</option>
              <option value="eng+hin">OCR: English + Hindi</option>
            </select>
          </div>
        </div>
      </div>

      <input
        ref={galleryInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={handleGallerySelect}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div className="card camera-workspace-card">
        {stage === 'ready' && (
          <div className="camera-ready-box">
            <div className="dropzone-icon-circle">
              <Camera size={36} />
            </div>
            <h2 className="dropzone-title">{t('camera.title')}</h2>
            <p className="dropzone-hint">{t('camera.demoNote')}</p>
            <div className="camera-ready-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => startCamera()}
              >
                <Camera size={16} />
                <span>{t('camera.startCamera')}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImageIcon size={16} />
                <span>{t('camera.chooseFromGallery')}</span>
              </button>
            </div>
          </div>
        )}

        {stage === 'camera' && (
          <div className="lens-camera-stage">
            <div className="lens-viewfinder-wrap">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="lens-video"
              />
              <div className="lens-reticle-overlay" aria-hidden="true">
                <div className="lens-corner tl" />
                <div className="lens-corner tr" />
                <div className="lens-corner bl" />
                <div className="lens-corner br" />
                <div className="lens-scan-line" />
              </div>
              <p className="lens-viewfinder-hint">
                Align suspicious SMS, WhatsApp message, or URL inside frame
              </p>
            </div>

            <div className="lens-camera-controls">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImageIcon size={16} />
                <span>{t('camera.chooseFromGallery')}</span>
              </button>

              <button
                type="button"
                className="lens-shutter-btn"
                onClick={handleCapture}
                title={t('camera.capture')}
                aria-label={t('camera.capture')}
              >
                <span className="lens-shutter-inner" />
              </button>

              {hasMultipleCameras ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSwitchCamera}
                >
                  <RefreshCw size={16} />
                  <span>{t('camera.switchCamera')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => { stopStream(); setStage('ready'); }}
                >
                  <span>{t('common.cancel')}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {stage === 'processing' && (
          <div className="lens-processing-stage">
            {imageSrc && (
              <div className="lens-processing-preview">
                <img src={imageSrc} alt="Captured scan" className="lens-preview-img" />
                <div className="lens-scanning-beam" />
              </div>
            )}
            <div className="lens-ocr-progress-box">
              <div className="lens-ocr-spinner-row">
                <Loader2 size={20} className="spin" />
                <span className="lens-ocr-status-text">{ocrStatus}</span>
              </div>
              <div className="lens-progress-bar">
                <div className="lens-progress-fill" style={{ width: `${ocrProgress}%` }} />
              </div>
            </div>
          </div>
        )}

        {stage === 'review' && (
          <div className="lens-review-stage">
            <div className="lens-review-grid">
              {imageSrc && (
                <div className="lens-review-image-col">
                  <p className="lens-col-label">{t('upload.preview')}</p>
                  <div className="lens-review-img-frame">
                    <img src={imageSrc} alt="Captured source" className="lens-preview-img" />
                  </div>
                  <div className="lens-review-img-actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={handleRetake}>
                      <RotateCcw size={14} />
                      <span>{t('camera.retake')}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => galleryInputRef.current?.click()}
                    >
                      <ImageIcon size={14} />
                      <span>{t('camera.chooseFromGallery')}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="lens-review-text-col">
                <div className="lens-col-header">
                  <label htmlFor="camera-page-ocr-text" className="lens-col-label">
                    <Sparkles size={14} />
                    {t('camera.extractedTextLabel')}
                  </label>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopyText}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copied ? t('results.copied') : t('upload.copyText')}</span>
                  </button>
                </div>

                <textarea
                  id="camera-page-ocr-text"
                  className="form-control lens-textarea"
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  placeholder="OCR extracted text will appear here. You can edit or type text manually before analyzing..."
                  rows={8}
                />

                {errorMsg && (
                  <div className="upload-alert-box alert-danger" style={{ marginTop: 10 }}>
                    <AlertTriangle size={15} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="lens-review-actions">
                  {onInsertToDetector && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => onInsertToDetector(extractedText.trim())}
                      disabled={!extractedText.trim()}
                    >
                      <span>{t('nav.detection')}</span>
                      <ArrowRight size={15} />
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleAnalyzeFraud}
                    disabled={isAnalyzing || !extractedText.trim()}
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 size={16} className="spin" />
                        <span>{t('dashboard.analyzing')}</span>
                      </>
                    ) : (
                      <>
                        <Shield size={16} />
                        <span>{t('camera.analyzeFraud')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {stage === 'result' && analysisResult && (
          <div className="lens-result-stage">
            <div className="lens-result-header">
              <div className="lens-result-badge-row">
                <StatusBadge classification={analysisResult.classification} />
                <span className="lens-result-score">
                  {t('result.riskScore')}: <strong>{analysisResult.riskScore}/100</strong>
                </span>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleRetake}>
                <RotateCcw size={14} />
                <span>{t('results.newScan')}</span>
              </button>
            </div>

            {analysisResult.explanations?.length > 0 && (
              <div className="lens-result-block">
                <h4 className="lens-block-title">{t('result.whyResult')}</h4>
                <ul className="explanation-list">
                  {analysisResult.explanations.map((exp, idx) => (
                    <li key={idx}>{exp}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysisResult.recommendedAction && (
              <div className="inline-action-box">
                <strong>{t('result.safetyAction')}:</strong> {analysisResult.recommendedAction}
              </div>
            )}

            <div className="lens-result-actions">
              {onInspectResult && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onInspectResult(analysisResult)}
                >
                  <Eye size={15} />
                  <span>{t('upload.viewFullReport')}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {stage === 'error' && (
          <div className="lens-error-container">
            <AlertTriangle size={40} color="#ef4444" />
            <h3 className="lens-error-title">{t('common.error')}</h3>
            <p className="lens-error-desc">{errorMsg}</p>
            <div className="lens-error-actions">
              <button type="button" className="btn btn-primary" onClick={() => startCamera()}>
                <RefreshCw size={15} />
                <span>{t('camera.startCamera')}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImageIcon size={15} />
                <span>{t('camera.chooseFromGallery')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
