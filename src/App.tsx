import React, { useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AnalyzePage } from './pages/AnalyzePage';
import { ComparePage } from './pages/ComparePage';
import { HistoryPage } from './pages/HistoryPage';
import { ModelPage } from './pages/ModelPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { SettingsModal } from './components/SettingsModal';
import { SamplePreset } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedPreset, setSelectedPreset] = useState<SamplePreset | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [uncertaintyThreshold, setUncertaintyThreshold] = useState<number>(0.60);

  const handleNavigateToAnalyze = (preset?: SamplePreset) => {
    if (preset) {
      setSelectedPreset(preset);
    } else {
      setSelectedPreset(null);
    }
    setActiveTab('analyze');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-200">
      {/* Premium Sticky Navbar with Model Status */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'home' && (
          <HomePage
            onNavigateToAnalyze={handleNavigateToAnalyze}
            onNavigateToHowItWorks={() => handleTabChange('how-it-works')}
          />
        )}

        {activeTab === 'analyze' && (
          <AnalyzePage
            initialPreset={selectedPreset}
            onClearInitialPreset={() => setSelectedPreset(null)}
          />
        )}

        {activeTab === 'compare' && <ComparePage />}

        {activeTab === 'history' && (
          <HistoryPage
            onNavigateToAnalyze={() => handleTabChange('analyze')}
          />
        )}

        {activeTab === 'model' && <ModelPage />}

        {activeTab === 'how-it-works' && (
          <HowItWorksPage
            onNavigateToAnalyze={() => handleTabChange('analyze')}
          />
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        uncertaintyThreshold={uncertaintyThreshold}
        onThresholdChange={setUncertaintyThreshold}
      />

      {/* Footer */}
      <Footer onNavigateTab={handleTabChange} />
    </div>
  );
}
