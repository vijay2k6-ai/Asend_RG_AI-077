import React, { useState, useEffect, useCallback } from 'react';
import WelcomeScreen from './components/welcome/WelcomeScreen';
import LoginScreen from './components/auth/LoginScreen';
import Sidebar from './components/layout/Sidebar';
import TopNav from './components/layout/TopNav';
import DemoBanner from './components/common/DemoBanner';
import DashboardView from './components/dashboard/DashboardView';
import DetectionView from './components/detection/DetectionView';
import ScanCameraView from './components/camera/ScanCameraView';
import FileUploadView from './components/upload/FileUploadView';
import ResultsView from './components/results/ResultsView';
import HistoryView from './components/history/HistoryView';
import SafetyTipsView from './components/tips/SafetyTipsView';
import SettingsView from './components/settings/SettingsView';
import FeedbackView from './components/feedback/FeedbackView';
import PrivacyControlsView from './components/privacy/PrivacyControlsView';
import AboutView from './components/about/AboutView';
import { ToastContainer } from './components/common/Toast';
import { INITIAL_DEMO_HISTORY } from './data/demoData';
import { useAppContext } from './contexts/AppContext';

const STORAGE_KEY = 'ai_ps01_analysis_history_v1';

function loadInitialHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore errors, fallback to demo data
  }
  return INITIAL_DEMO_HISTORY;
}

let _toastIdCounter = 1;

export default function App() {
  const { t, liveAnnouncement } = useAppContext();
  // UI state
  const [entryStage, setEntryStage] = useState('welcome'); // 'welcome' | 'login' | 'dashboard'
  const [hasEnteredDashboard, setHasEnteredDashboard] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState(loadInitialHistory);
  const [selectedResult, setSelectedResult] = useState(() => loadInitialHistory()[0] || null);
  const [historyFilterPreset, setHistoryFilterPreset] = useState('all');
  const [prefillData, setPrefillData] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [userSession, setUserSession] = useState(null);

  // Toast helpers
  const addToast = useCallback((message, type = 'info') => {
    const id = _toastIdCounter++;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Welcome screen -> Demo Login -> Dashboard
  const handleWelcomeContinue = useCallback(() => {
    setEntryStage('login');
  }, []);

  const handleLoginSuccess = useCallback((session) => {
    let savedName = session.name || '';
    if (!savedName) {
      try {
        savedName = localStorage.getItem('smartshield_user_name_v1') || '';
      } catch {}
    }
    const resolvedName = savedName.trim() || session.email.split('@')[0];
    setUserSession({
      email: session.email,
      name: resolvedName,
      isDemoAuth: true
    });
    setEntryStage('dashboard');
    setHasEnteredDashboard(true);
    addToast(`${t('notifications.signedIn')} ${resolvedName}`, 'info');
  }, [addToast, t]);

  const handleSignOut = useCallback(() => {
    setUserSession(null);
    setEntryStage('login');
    addToast(t('notifications.signedOut'), 'info');
  }, [addToast, t]);

  const handleSignInClick = useCallback(() => {
    setEntryStage('login');
  }, []);

  const handleNavigateSection = useCallback((tabId, anchorId) => {
    setActiveTab(tabId);
    if (anchorId) {
      setTimeout(() => {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }, []);

  const handleProfileClick = useCallback(() => {
    if (!userSession) return;
    addToast(`Profile: ${userSession.name} (${userSession.email}) — Demo Session`, 'info');
  }, [userSession, addToast]);

  // Persist history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {}
  }, [history]);

  const handleSelectTab = (tabId) => {
    if (tabId === 'history') setHistoryFilterPreset('all');
    setActiveTab(tabId);
  };

  const handleAnalysisComplete = (newResult) => {
    setHistory((prev) => [newResult, ...prev]);
    setSelectedResult(newResult);
    setActiveTab('results');
    const typeMap = {
      Safe: 'safe',
      Suspicious: 'suspicious',
      'Potentially Fraudulent': 'fraud',
    };
    const toastType = typeMap[newResult.classification] ?? 'info';
    const classLabel = newResult.classification === 'Safe' ? t('classifications.safe') : newResult.classification === 'Suspicious' ? t('classifications.suspicious') : t('classifications.fraudulent');
    addToast(`${t('notifications.analysisComplete')} ${classLabel} · ${t('notifications.score')}: ${newResult.riskScore}/100`, toastType);
  };

  const handleDashboardAnalysis = useCallback(
    (newResult) => {
      setHistory((prev) => [newResult, ...prev]);
      setSelectedResult(newResult);
      const typeMap = {
        Safe: 'safe',
        Suspicious: 'suspicious',
        'Potentially Fraudulent': 'fraud'
      };
      const classLabel = newResult.classification === 'Safe' ? t('classifications.safe') : newResult.classification === 'Suspicious' ? t('classifications.suspicious') : t('classifications.fraudulent');
      addToast(
        `${t('notifications.analysisComplete')} ${classLabel} · ${t('notifications.score')}: ${newResult.riskScore}/100`,
        typeMap[newResult.classification] ?? 'info'
      );
    },
    [addToast, t]
  );

  const handleInspectResult = (item) => {
    setSelectedResult(item);
    setActiveTab('results');
  };

  const handleNavigateHistory = (classificationFilter = 'all') => {
    setHistoryFilterPreset(classificationFilter);
    setActiveTab('history');
  };

  const handleEditAndRescan = (item) => {
    setPrefillData({
      channel: item.channel,
      sender: item.sender || '',
      subject: item.subject || '',
      content: item.content || '',
    });
    setActiveTab('detect');
  };

  const handleClearPrefill = useCallback(() => setPrefillData(null), []);

  const handleDeleteHistoryItem = (id) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (selectedResult?.id === id) setSelectedResult(next[0] || null);
      return next;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    setSelectedResult(null);
  };

  const handleResetDemoHistory = () => {
    setHistory(INITIAL_DEMO_HISTORY);
    setSelectedResult(INITIAL_DEMO_HISTORY[0] || null);
    setHistoryFilterPreset('all');
  };

  if (entryStage === 'welcome') {
    return <WelcomeScreen onContinue={handleWelcomeContinue} />;
  }

  if (entryStage === 'login') {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className={`app-shell ${hasEnteredDashboard ? 'app-shell--enter' : ''}`}>
      <a href="#main-content" className="skip-to-content">
        {t('a11y.skipToContent')}
      </a>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        historyCount={history.length}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main">
        <TopNav
          activeTab={activeTab}
          history={history}
          userSession={userSession}
          onOpenSidebar={() => setSidebarOpen(true)}
          onSelectTab={handleSelectTab}
          onNavigateHistory={handleNavigateHistory}
          onInspectResult={handleInspectResult}
          onNavigateSection={handleNavigateSection}
          onSignInClick={handleSignInClick}
          onSignOut={handleSignOut}
          onProfileClick={handleProfileClick}
        />

        <main id="main-content" tabIndex={-1} className="app-content">
          <DemoBanner onNavigateAbout={() => setActiveTab('about')} />

          {activeTab === 'dashboard' && (
            <DashboardView
              history={history}
              onNavigateDetect={() => setActiveTab('detect')}
              onNavigateHistory={handleNavigateHistory}
              onInspectResult={handleInspectResult}
              onRecordAnalysis={handleDashboardAnalysis}
            />
          )}

          {activeTab === 'detect' && (
            <DetectionView
              onAnalysisComplete={handleAnalysisComplete}
              prefillData={prefillData}
              onClearPrefill={handleClearPrefill}
            />
          )}

          {activeTab === 'camera' && (
            <ScanCameraView
              onRecordAnalysis={handleDashboardAnalysis}
              onInspectResult={handleInspectResult}
              onInsertToDetector={(text) => {
                setPrefillData({ channel: 'sms', sender: '', subject: '', content: text });
                setActiveTab('detect');
              }}
            />
          )}

          {activeTab === 'upload' && (
            <FileUploadView
              onRecordAnalysis={handleDashboardAnalysis}
              onAnalysisComplete={handleInspectResult}
            />
          )}

          {activeTab === 'results' && (
            <ResultsView
              result={selectedResult}
              history={history}
              onSelectResult={setSelectedResult}
              onAnalyzeAnother={() => setActiveTab('detect')}
              onEditAndRescan={handleEditAndRescan}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              history={history}
              initialClassificationFilter={historyFilterPreset}
              onInspectResult={handleInspectResult}
              onEditAndRescan={handleEditAndRescan}
              onDeleteItem={handleDeleteHistoryItem}
              onClearHistory={handleClearHistory}
              onResetDemoHistory={handleResetDemoHistory}
              onNavigateDetect={() => setActiveTab('detect')}
            />
          )}

          {activeTab === 'tips' && <SafetyTipsView />}

          {activeTab === 'settings' && (
            <SettingsView
              history={history}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              onClearHistory={handleClearHistory}
              onNavigateHistory={handleNavigateHistory}
            />
          )}

          {activeTab === 'feedback' && (
            <FeedbackView onNavigateAbout={() => setActiveTab('about')} />
          )}

          {activeTab === 'privacy' && (
            <PrivacyControlsView
              history={history}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              onClearHistory={handleClearHistory}
              onNavigateHistory={handleNavigateHistory}
            />
          )}

          {activeTab === 'about' && (
            <AboutView onNavigatePrivacy={() => setActiveTab('settings')} />
          )}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
