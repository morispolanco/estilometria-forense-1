import React, { useState, useCallback, useRef } from 'react';
import { AttributionReport } from './types';
import { identifyAuthor } from './services/geminiService';
import Header from './components/Header';
import ReportDisplay from './components/ReportDisplay';
import Loader from './components/Loader';

interface AuthorSample {
  id: number;
  name: string;
  text: string;
}

const App: React.FC = () => {
  const [anonymousText, setAnonymousText] = useState<string>('');
  const [authorSamples, setAuthorSamples] = useState<AuthorSample[]>([
    { id: Date.now(), name: 'Autor 1', text: '' }
  ]);
  const [report, setReport] = useState<AttributionReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<{ type: 'anonymous' | 'sample'; id?: number } | null>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && uploadTarget) {
      if (file.type === "text/plain") {
        const reader = new FileReader();
        reader.onload = (e) => {
          const textContent = e.target?.result as string;
          if (uploadTarget.type === 'anonymous') {
            setAnonymousText(textContent);
          } else if (uploadTarget.type === 'sample' && uploadTarget.id) {
            setAuthorSamples(prev => prev.map(sample => 
              sample.id === uploadTarget.id ? { ...sample, text: textContent } : sample
            ));
          }
          setError(null);
        };
        reader.onerror = () => {
          setError("Error al leer el archivo.");
        };
        reader.readAsText(file);
      } else {
        setError("Por favor, suba un archivo de texto plano (.txt).");
      }
    }
    if(event.target) event.target.value = "";
    setUploadTarget(null);
  }, [uploadTarget]);

  const triggerFileUpload = (target: { type: 'anonymous' | 'sample'; id?: number }) => {
    setUploadTarget(target);
    fileInputRef.current?.click();
  };

  const handleAddAuthor = () => {
    setAuthorSamples(prev => [
      ...prev,
      { id: Date.now(), name: `Autor ${prev.length + 1}`, text: '' }
    ]);
  };

  const handleRemoveAuthor = (id: number) => {
    setAuthorSamples(prev => prev.filter(sample => sample.id !== id));
  };

  const handleSampleChange = (id: number, field: 'name' | 'text', value: string) => {
    setAuthorSamples(prev => prev.map(sample => 
      sample.id === id ? { ...sample, [field]: value } : sample
    ));
  };

  const handleAnalysis = useCallback(async () => {
    if (!anonymousText.trim()) {
      setError('Por favor, ingrese el texto anónimo.');
      return;
    }
    if (authorSamples.every(s => !s.text.trim())) {
        setError('Por favor, ingrese al menos una muestra de autor válida.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setReport(null);

    try {
      const validSamples = authorSamples.filter(s => s.text.trim() && s.name.trim());
      const result = await identifyAuthor(anonymousText, validSamples);
      setReport(result);
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error durante el análisis. Es posible que el modelo haya devuelto un formato inesperado. Por favor, inténtelo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  }, [anonymousText, authorSamples]);

  const canAnalyze = anonymousText.trim().length > 0 && authorSamples.some(s => s.text.trim().length > 0) && !isLoading;

  return (
    <div className="min-h-screen bg-slate-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-lg text-slate-400 mb-8">
            Proporcione un texto de autoría desconocida y una o más muestras de autores conocidos para identificar al autor más probable.
          </p>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
            <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
              <h2 className="text-xl font-semibold mb-4 text-blue-400">Texto Anónimo</h2>
              <textarea
                value={anonymousText}
                onChange={(e) => setAnonymousText(e.target.value)}
                placeholder="Pegue el texto de autoría desconocida aquí..."
                className="w-full h-48 p-4 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition duration-300 resize-y text-slate-300"
                disabled={isLoading}
                aria-label="Texto Anónimo"
              />
               <button
                onClick={() => triggerFileUpload({ type: 'anonymous' })}
                disabled={isLoading}
                className="w-full mt-2 px-4 py-2 bg-slate-700 text-slate-300 font-semibold rounded-lg shadow-sm hover:bg-slate-600 disabled:bg-slate-800 transition-colors"
              >
                Subir Muestra (.txt)
              </button>
            </div>
            <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
              <h2 className="text-xl font-semibold mb-4 text-blue-400">Muestras de Autores Conocidos</h2>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {authorSamples.map((sample) => (
                  <div key={sample.id} className="p-3 bg-slate-900/50 rounded-md border border-slate-600">
                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="text"
                        value={sample.name}
                        onChange={(e) => handleSampleChange(sample.id, 'name', e.target.value)}
                        className="flex-grow bg-transparent font-semibold focus:outline-none"
                        aria-label={`Nombre del autor ${sample.name}`}
                      />
                       <button onClick={() => handleRemoveAuthor(sample.id)} className="text-red-400 hover:text-red-300 text-xl font-bold">&times;</button>
                    </div>
                    <textarea
                      value={sample.text}
                      onChange={(e) => handleSampleChange(sample.id, 'text', e.target.value)}
                      placeholder={`Muestra de texto para ${sample.name}...`}
                      className="w-full h-24 p-2 bg-slate-800 border border-slate-700 rounded-md focus:ring-1 focus:ring-blue-500 text-sm resize-y"
                      disabled={isLoading}
                      aria-label={`Muestra de texto para ${sample.name}`}
                    />
                     <button
                        onClick={() => triggerFileUpload({ type: 'sample', id: sample.id })}
                        disabled={isLoading}
                        className="w-full mt-2 px-3 py-1.5 text-sm bg-slate-700 text-slate-300 font-semibold rounded-lg hover:bg-slate-600 disabled:bg-slate-800"
                    >
                        Subir Muestra (.txt)
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={handleAddAuthor} className="w-full mt-4 px-4 py-2 bg-blue-600/20 text-blue-300 border border-blue-500 rounded-lg hover:bg-blue-600/40 transition-colors">
                + Añadir Autor
              </button>
            </div>
          </div>

          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".txt,text/plain" />

          <div className="text-center mb-8">
            <button
              onClick={handleAnalysis}
              disabled={!canAnalyze}
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:text-slate-400 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {isLoading ? 'Analizando...' : 'Identificar Autor'}
            </button>
          </div>
          
          {isLoading && <Loader />}

          {error && (
            <div className="text-center bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
              <p>{error}</p>
            </div>
          )}

          {report && !isLoading && (
            <div className="mt-8 animate-fade-in">
              <ReportDisplay report={report} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
