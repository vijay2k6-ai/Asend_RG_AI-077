/**
 * File Storage Manager for SmartShield AI
 * Manages tracking of uploaded files, metadata, previews, and deletion policies in localStorage.
 */

const STORAGE_KEY_FILES = 'smartshield_uploaded_files_v1';
const STORAGE_KEY_PREFS = 'smartshield_privacy_prefs_v1';

export const DEFAULT_PRIVACY_PREFS = {
  autoDeleteAfterAnalysis: false,
  doNotRetainLonger: true,
  retentionPeriod: '24h' // 'session' | '24h' | '7d' | 'manual'
};

// Initial sample files for demonstration
export const INITIAL_DEMO_FILES = [
  {
    id: 'file-demo-01',
    name: 'Suspicious_Banking_SMS.png',
    type: 'image/png',
    size: 245760, // 240 KB
    uploadedAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hrs ago
    extractedSnippet: 'Dear Customer, your bank account is suspended. Verify KYC immediately at http://bit.ly/bank-auth',
    previewUrl: null
  },
  {
    id: 'file-demo-02',
    name: 'Urgent_Invoice_Overdue.pdf',
    type: 'application/pdf',
    size: 512000, // 500 KB
    uploadedAt: new Date(Date.now() - 3600000 * 22).toISOString(), // 22 hrs ago
    extractedSnippet: 'FINAL DEMAND: Outstanding invoice of $450.00 requires immediate clearance. Pay via link.',
    previewUrl: null
  },
  {
    id: 'file-demo-03',
    name: 'WhatsApp_Lottery_Message.txt',
    type: 'text/plain',
    size: 1420, // 1.4 KB
    uploadedAt: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
    extractedSnippet: 'CONGRATULATIONS! You have won $2,500,000 in the International Mobile Lottery. Contact claims agent.',
    previewUrl: null
  }
];

export function loadStoredFiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FILES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('Failed to load stored files from localStorage', err);
  }
  return INITIAL_DEMO_FILES;
}

export function saveStoredFiles(files) {
  try {
    localStorage.setItem(STORAGE_KEY_FILES, JSON.stringify(files));
  } catch (err) {
    console.warn('Failed to save files to localStorage', err);
  }
}

export function addUploadedFileRecord(fileObj, previewUrl = null, extractedText = '') {
  const current = loadStoredFiles();
  const newRecord = {
    id: `upload-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: fileObj.name,
    type: fileObj.type || (fileObj.name.endsWith('.pdf') ? 'application/pdf' : 'text/plain'),
    size: fileObj.size,
    uploadedAt: new Date().toISOString(),
    extractedSnippet: extractedText ? extractedText.slice(0, 200) : '',
    previewUrl: previewUrl && previewUrl.startsWith('data:image/') ? previewUrl : null
  };
  const updated = [newRecord, ...current];
  saveStoredFiles(updated);
  return newRecord;
}

export function deleteStoredFile(id) {
  const current = loadStoredFiles();
  const next = current.filter((f) => f.id !== id);
  saveStoredFiles(next);
  return next;
}

export function deleteStoredFilesBulk(ids) {
  const idSet = new Set(ids);
  const current = loadStoredFiles();
  const next = current.filter((f) => !idSet.has(f.id));
  saveStoredFiles(next);
  return next;
}

export function clearAllStoredFiles() {
  saveStoredFiles([]);
  return [];
}

export function loadPrivacyPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (raw) {
      return { ...DEFAULT_PRIVACY_PREFS, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.warn('Failed to load privacy prefs', err);
  }
  return DEFAULT_PRIVACY_PREFS;
}

export function savePrivacyPrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
  } catch (err) {
    console.warn('Failed to save privacy prefs', err);
  }
}
