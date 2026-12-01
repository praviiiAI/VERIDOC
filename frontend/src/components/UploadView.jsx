import React, { useState } from 'react';
import { UploadCloud, FileCheck, ShieldAlert, Cpu, Sparkles, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';

export default function UploadView({ onAnalyze, isAnalyzing, currentStage }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [docType, setDocType] = useState('auto');
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileSelect = (file) => {
    if (!file) return;
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedFile) {
      onAnalyze(selectedFile, docType);
    }
  };

  const pipelineStages = [
    { id: 1, label: "Deskewing & Image Preprocessing" },
    { id: 2, label: "Running OCR & Field Extraction" },
    { id: 3, label: "Validating Verhoeff Checksum (UIDAI)" },
    { id: 4, label: "Error Level Analysis & Image Forensics" },
    { id: 5, label: "Fusing Multi-Factor Risk Score" }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero Banner */}
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          AI Document Tampering & Fraud Detection
        </h2>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
          Upload Aadhaar cards, PAN cards, or passports to evaluate mathematical checksums, 
          digital image manipulation signatures, and field consistency in real time.
        </p>
      </div>

      {/* Upload Panel Card */}
      <div className="glass-panel p-8 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dropzone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[260px] relative overflow-hidden ${
              isDragOver
                ? 'border-blue-500 bg-blue-500/10 scale-[1.01]'
                : selectedFile
                ? 'border-emerald-500/50 bg-slate-900/60'
                : 'border-slate-700 hover:border-slate-500 bg-slate-900/40 hover:bg-slate-900/60'
            }`}
          >
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />

            {previewUrl ? (
              <div className="space-y-4 z-0">
                <img
                  src={previewUrl}
                  alt="Selected Document"
                  className="max-h-48 rounded-lg shadow-xl border border-slate-700 object-contain mx-auto"
                />
                <div className="flex items-center justify-center gap-2 text-emerald-400 text-xs font-semibold">
                  <FileCheck className="w-4 h-4" />
                  <span>{selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 z-0">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/20 shadow-inner">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-white font-semibold text-base">Drag & drop document image here</p>
                  <p className="text-slate-400 text-xs mt-1">Supports PNG, JPG, JPEG, WEBP (up to 15MB)</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls Bar: Doc Type & Submit */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Document Type:
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="auto">Auto-detect Document Type</option>
                <option value="Aadhaar Card">Aadhaar Card (UIDAI)</option>
                <option value="PAN Card">PAN Card (Income Tax)</option>
                <option value="Passport">Indian Passport</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!selectedFile || isAnalyzing}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-lg ${
                !selectedFile || isAnalyzing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-blue-500/25 hover:scale-[1.02]'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 spin-slow" />
                  Analyzing Document...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                  Analyze Document
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* 5-Stage Live Progress Indicator Overlay */}
        {isAnalyzing && (
          <div className="mt-8 p-6 rounded-2xl bg-slate-900/90 border border-blue-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-blue-400 animate-pulse" />
                <h4 className="text-sm font-bold text-white">Running 5-Stage Screening Pipeline</h4>
              </div>
              <span className="text-xs text-blue-400 font-mono">Stage {currentStage} / 5</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
              {pipelineStages.map((stage) => {
                const isActive = stage.id === currentStage;
                const isCompleted = stage.id < currentStage;

                return (
                  <div
                    key={stage.id}
                    className={`p-3 rounded-xl border text-xs font-medium space-y-1 transition-all ${
                      isCompleted
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : isActive
                        ? 'bg-blue-500/20 border-blue-500/50 text-blue-300 animate-pulse'
                        : 'bg-slate-950/40 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : isActive ? (
                        <Loader2 className="w-3.5 h-3.5 spin-slow text-blue-400" />
                      ) : (
                        <span className="w-3.5 h-3.5 text-slate-600 font-mono text-[10px] flex items-center justify-center">
                          {stage.id}
                        </span>
                      )}
                      <span>Step {stage.id}</span>
                    </div>
                    <p className="text-[11px] leading-snug">{stage.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
