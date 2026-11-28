import React, { useState, useEffect, useCallback } from 'react';
import WelcomeScreen from './components/welcome/WelcomeScreen';
import LoginScreen from './components/auth/LoginScreen';
import Sidebar from './components/layout/Sidebar';
import TopNav from './components/layout/TopNav';
import DemoBanner from './components/common/DemoBanner';
import DashboardView from './components/dashboard/DashboardView';
import DetectionView from './components/detection/DetectionView';
import ResultsView from './components/results/ResultsView';
import HistoryView from './components/history/HistoryView';
import AboutView from './components/about/AboutView';
import { ToastContainer } from './components/common/Toast';
import { INITIAL_DEMO_HISTORY } from './data/demoData';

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
    setEntryStage('dashboard');
    setHasEnteredDashboard(true);
    addToast(`Signed in (Demo Mode) as ${session.email}`, 'info');
  }, [addToast]);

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
    addToast(`Analysis complete — ${newResult.classification} · Score: ${newResult.riskScore}/100`, toastType);
  };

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
          onOpenSidebar={() => setSidebarOpen(true)}
          onQuickAnalyze={() => setActiveTab('detect')}
        />

        <main className="app-content">
          <DemoBanner onNavigateAbout={() => setActiveTab('about')} />

          {activeTab === 'dashboard' && (
            <DashboardView
              history={history}
              onNavigateDetect={() => setActiveTab('detect')}
              onNavigateHistory={handleNavigateHistory}
              onInspectResult={handleInspectResult}
            />
          )}

          {activeTab === 'detect' && (
            <DetectionView
              onAnalysisComplete={handleAnalysisComplete}
              prefillData={prefillData}
              onClearPrefill={handleClearPrefill}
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

          {activeTab === 'about' && <AboutView />}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
