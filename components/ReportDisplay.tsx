import React from 'react';
import { AttributionReport, ConfidenceLevel } from '../types';

interface ReportDisplayProps {
  report: AttributionReport;
}

const getConfidenceColor = (level: ConfidenceLevel) => {
  switch (level) {
    case 'Alta': return 'text-green-400';
    case 'Moderada': return 'text-yellow-400';
    case 'Baja': return 'text-orange-400';
    case 'No Concluyente': return 'text-slate-400';
    default: return 'text-gray-200';
  }
};

const ReportSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mb-6 shadow-md">
    <h2 className="text-2xl font-semibold mb-4 text-blue-400 border-b border-slate-600 pb-2">{title}</h2>
    <div className="text-slate-300 space-y-3 prose prose-invert max-w-none">{children}</div>
  </div>
);

const ScoreBar: React.FC<{ score: number }> = ({ score }) => {
    const percentage = Math.round(score * 100);
    let barColor = 'bg-red-500';
    if (percentage > 75) barColor = 'bg-green-500';
    else if (percentage > 50) barColor = 'bg-yellow-500';
    else if (percentage > 25) barColor = 'bg-orange-500';

    return (
        <div className="w-full bg-slate-700 rounded-full h-4">
            <div 
                className={`h-4 rounded-full ${barColor} transition-all duration-500`} 
                style={{ width: `${percentage}%` }}
                role="progressbar"
                aria-valuenow={percentage}
                aria-valuemin={0}
                aria-valuemax={100}
            ></div>
        </div>
    );
};


const ReportDisplay: React.FC<ReportDisplayProps> = ({ report }) => {
  const { executiveSummary, methodology, mostLikelyAuthor, confidenceLevel, comparativeAnalysis } = report;

  return (
    <div className="space-y-8">
      <div className="bg-slate-800 border border-blue-500/50 rounded-lg p-6 text-center shadow-lg">
        <p className="text-lg text-slate-400">Autor Más Probable</p>
        <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 my-2">
          {mostLikelyAuthor}
        </h2>
        <p className="text-lg">
            Nivel de Confianza: 
            <span className={`font-bold ${getConfidenceColor(confidenceLevel)}`}> {confidenceLevel}</span>
        </p>
      </div>

      <ReportSection title="Resumen Ejecutivo">
        <p>{executiveSummary}</p>
      </ReportSection>

      <ReportSection title="Análisis Comparativo">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {comparativeAnalysis.map((item) => (
                <div key={item.authorName} className="bg-slate-900/60 p-4 rounded-lg border border-slate-700">
                    <h3 className="text-xl font-semibold text-cyan-400">{item.authorName}</h3>
                    <div className="flex items-center gap-3 my-3">
                        <span className="text-sm text-slate-400">Similitud</span>
                        <ScoreBar score={item.similarityScore} />
                        <span className="font-mono text-cyan-300">{ (item.similarityScore * 100).toFixed(0) }%</span>
                    </div>
                    <p className="text-sm">{item.justification}</p>
                </div>
            ))}
        </div>
      </ReportSection>

      <ReportSection title="Metodología">
        <p>{methodology.description}</p>
        <h3 className="text-xl font-semibold text-cyan-400 mt-4">Técnicas Aplicadas:</h3>
        <ul className="list-disc pl-5">
          {methodology.techniques.map((tech, index) => (
            <li key={index}>{tech}</li>
          ))}
        </ul>
      </ReportSection>
    </div>
  );
};

export default ReportDisplay;
