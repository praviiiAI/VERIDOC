import React, { useEffect, useRef } from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle, XCircle, FileText, Cpu, ArrowLeft, RefreshCw } from 'lucide-react';

export default function ResultsView({ result, imageFile, onReset }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!result || !imageFile || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.src = URL.createObjectURL(imageFile);
    img.onload = () => {
      // Scale canvas to image aspect ratio
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Draw red bounding boxes for tampered regions
      if (result.bounding_boxes && result.bounding_boxes.length > 0) {
        result.bounding_boxes.forEach((box) => {
          const { x, y, w, h, label } = box;

          // Draw translucent red highlight box
          ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.fillRect(x, y, w, h);

          // Draw thick glowing red outline
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = Math.max(3, Math.floor(canvas.width / 250));
          ctx.setLineDash([8, 4]);
          ctx.strokeRect(x, y, w, h);
          ctx.setLineDash([]);

          // Draw label badge
          const fontSize = Math.max(14, Math.floor(canvas.width / 45));
          ctx.font = `bold ${fontSize}px "Plus Jakarta Sans", sans-serif`;
          const textMetrics = ctx.measureText(label || "ELA Tampering Detected");
          const pad = 8;
          
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(x, Math.max(0, y - fontSize - pad * 2), textMetrics.width + pad * 2, fontSize + pad);

          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(label || "ELA Tampering Detected", x + pad, Math.max(fontSize, y - pad));
        });
      }
    };
  }, [result, imageFile]);

  if (!result) return null;

  const isHighRisk = result.risk_level === 'HIGH RISK';
  const isMediumRisk = result.risk_level === 'MEDIUM RISK';
  const isLowRisk = result.risk_level === 'LOW RISK';

  const checksumValid = result.breakdown.checksum_validation.is_valid;
  const ocrConf = result.breakdown.ocr_confidence;
  const forensicScore = result.breakdown.forensic_score;
  const exifFlags = result.breakdown.exif_flags || [];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header bar with Back button & Risk Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-semibold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Scan Another Document
        </button>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-400 font-mono">Scan ID: #{result.scan_id || '9841'}</span>
          <span className="text-xs text-slate-400 font-mono">{result.created_at || 'Just now'}</span>
        </div>
      </div>

      {/* Main Risk Score Header Card */}
      <div
        className={`glass-panel p-6 border-l-8 flex flex-wrap items-center justify-between gap-6 ${
          isHighRisk
            ? 'border-l-red-500 bg-red-950/20'
            : isMediumRisk
            ? 'border-l-amber-500 bg-amber-950/20'
            : 'border-l-emerald-500 bg-emerald-950/20'
        }`}
      >
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span
              className={`px-4 py-1 rounded-full text-sm font-extrabold tracking-wider ${
                isHighRisk
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                  : isMediumRisk
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              }`}
            >
              {result.risk_level}
            </span>
            <span className="text-slate-400 text-xs font-semibold">{result.doc_type}</span>
          </div>
          <p className="text-white text-base font-semibold">{result.summary}</p>
        </div>

        {/* Big Numeric Score Gauge */}
        <div className="text-right flex items-center gap-4 bg-slate-900/80 px-6 py-4 rounded-2xl border border-slate-800">
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Unified Risk Score</div>
            <div
              className={`text-4xl font-extrabold font-mono ${
                isHighRisk ? 'text-red-400' : isMediumRisk ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {result.overall_risk_score}%
            </div>
          </div>
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isHighRisk ? 'bg-red-500/20 text-red-400' : isMediumRisk ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
            }`}
          >
            {isHighRisk ? <ShieldAlert className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
          </div>
        </div>
      </div>

      {/* Grid: Canvas Preview & Forensic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Document Image Canvas Overlay */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-panel p-4 space-y-3">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">Document Forensic Overlay View</h3>
              </div>
              {result.bounding_boxes?.length > 0 && (
                <span className="text-xs font-bold text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/30">
                  {result.bounding_boxes.length} Tampered Region Detected
                </span>
              )}
            </div>

            <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950 flex items-center justify-center p-2">
              <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg shadow-2xl object-contain" />
            </div>

            <p className="text-xs text-slate-400 text-center italic">
              Red dashed bounding boxes highlight localized Error Level Analysis (ELA) anomalies.
            </p>
          </div>
        </div>

        {/* Right: Metrics & Risk Factor Breakdown */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-400" />
              Risk Breakdown Panel
            </h3>

            {/* Metric 1: Checksum Validation */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">ID Checksum Validation</span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                    checksumValid ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {checksumValid ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {checksumValid ? 'PASS' : 'FAIL'}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono leading-relaxed">
                {result.breakdown.checksum_validation.reason}
              </p>
              <div className="text-[11px] text-slate-500 font-medium pt-1">
                Algorithm: {result.breakdown.checksum_validation.algorithm}
              </div>
            </div>

            {/* Metric 2: Forensic Score Meter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Forensic Tamper Score</span>
                <span className={`font-mono font-bold ${forensicScore > 40 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {forensicScore}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${
                    forensicScore > 40 ? 'bg-red-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${forensicScore}%` }}
                />
              </div>
            </div>

            {/* Metric 3: OCR Confidence Meter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">OCR Extraction Confidence</span>
                <span className="font-mono font-bold text-blue-400">{ocrConf}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-1000"
                  style={{ width: `${ocrConf}%` }}
                />
              </div>
            </div>

            {/* Metric 4: EXIF Flags */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-300">EXIF Metadata Analysis</div>
              {exifFlags.length > 0 ? (
                <div className="space-y-1">
                  {exifFlags.map((flag, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-red-400 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{flag}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>No digital editing software tags detected in metadata.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Extracted Fields Table */}
      <div className="glass-panel p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          Extracted Document Attributes
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <th className="py-3 px-4 font-semibold">Attribute Name</th>
                <th className="py-3 px-4 font-semibold">Extracted Value</th>
                <th className="py-3 px-4 font-semibold text-right">Extraction Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {result.extracted_fields?.map((field, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 text-slate-300 font-medium">{field.name}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-white">{field.value}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {Math.round(field.confidence * 100)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
