import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import UploadView from './components/UploadView';
import ResultsView from './components/ResultsView';
import HistoryView from './components/HistoryView';
import { checkApiHealth, analyzeDocument } from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState('analyze'); // 'analyze' or 'history'
  const [apiStatus, setApiStatus] = useState({ status: 'checking' });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStage, setCurrentStage] = useState(1);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);

  // Poll backend health status
  useEffect(() => {
    const checkHealth = async () => {
      const res = await checkApiHealth();
      setApiStatus(res);
    };

    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async (file, docType) => {
    setIsAnalyzing(true);
    setCurrentStage(1);
    setCurrentFile(file);
    setAnalysisResult(null);

    // Simulate realistic 5-stage pipeline step updates for UI feel
    const stageInterval = setInterval(() => {
      setCurrentStage((prev) => (prev < 5 ? prev + 1 : 5));
    }, 600);

    try {
      const result = await analyzeDocument(file, docType);
      clearInterval(stageInterval);
      setCurrentStage(5);
      
      // Brief pause to allow stage 5 highlight to show before revealing results
      setTimeout(() => {
        setAnalysisResult(result);
        setIsAnalyzing(false);
      }, 500);
    } catch (error) {
      clearInterval(stageInterval);
      setIsAnalyzing(false);
      alert(`Analysis failed: ${error.message || 'Server error'}`);
    }
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setCurrentFile(null);
    setIsAnalyzing(false);
    setCurrentStage(1);
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 pb-16">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'analyze') setAnalysisResult(null);
        }}
        apiStatus={apiStatus}
      />

      {/* Main View Area */}
      <main className="px-4 mx-auto max-w-7xl">
        {activeTab === 'analyze' && (
          analysisResult ? (
            <ResultsView
              result={analysisResult}
              imageFile={currentFile}
              onReset={handleReset}
            />
          ) : (
            <UploadView
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              currentStage={currentStage}
            />
          )
        )}

        {activeTab === 'history' && <HistoryView />}
      </main>
    </div>
  );
}
