import React, { useRef, useState } from 'react';
import { analyzeLegalDocument } from '../services/geminiService';
import { Search, ShieldAlert, Loader2, Upload } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const DocumentAnalyzer: React.FC = () => {
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    setUploadError(null);
    try {
      const content = await file.text();
      setText(content);
      setFileName(file.name);
    } catch (err) {
      setUploadError('No se pudo leer el archivo. Inténtalo con un .txt o copia y pega el contenido.');
      setFileName(null);
    }
  };

  const handleAnalyze = async () => {
    if (!text.trim()) {
      alert('Agrega texto o sube un documento para analizar.');
      return;
    }
    setLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzeLegalDocument(text);
      setAnalysis(result);
    } catch (error) {
      alert("Error en el análisis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="p-6 border-b border-slate-200 bg-white">
        <h2 className="text-2xl font-bold text-slate-800">Analizador Legal IA</h2>
        <p className="text-slate-500">Detecta riesgos, cláusulas abusivas y sugerencias en segundos.</p>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Input Area */}
        <div className="w-full lg:w-1/2 p-6 flex flex-col h-full border-r border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between mb-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Pega el texto o sube tu documento legal:
              </label>
              <p className="text-xs text-slate-500">
                Se aceptan .txt, .pdf o .docx (se extraerá el texto plano disponible).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium hover:border-indigo-500 hover:text-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <Upload size={16} />
                Subir archivo
              </button>
            </div>
          </div>

          <textarea
            className="flex-1 w-full p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none bg-white font-mono text-sm text-slate-900 leading-relaxed shadow-sm"
            placeholder="Ej: CLAUSULA PRIMERA: El arrendador entrega en arriendo..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (e.target.value) {
                setFileName(null);
                setUploadError(null);
              }
            }}
          />

          <div className="mt-2 min-h-[24px] text-sm text-slate-600 flex items-center gap-2">
            {fileName && (
              <>
                <ShieldAlert size={16} className="text-indigo-600" />
                <span>
                  Archivo cargado: <strong>{fileName}</strong>
                </span>
              </>
            )}
            {uploadError && <span className="text-amber-600">{uploadError}</span>}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={loading || !text.trim()}
              className="bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Search size={20} />}
              {loading ? 'Analizando...' : 'Analizar Documento'}
            </button>
          </div>
        </div>

        {/* Results Area */}
        <div className="w-full lg:w-1/2 bg-white flex flex-col h-full overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-semibold text-slate-700 flex items-center gap-2">
              <ShieldAlert size={20} className="text-indigo-600" />
              Resultado del Análisis
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 legal-scroll">
            {analysis ? (
              <div className="prose prose-indigo max-w-none">
                 <ReactMarkdown 
                    components={{
                      h1: ({node, ...props}) => <h1 className="text-xl font-bold text-slate-900 mb-4 pb-2 border-b" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-lg font-semibold text-slate-800 mt-6 mb-3 flex items-center gap-2" {...props} />,
                      li: ({node, ...props}) => <li className="text-slate-700 my-1" {...props} />,
                      strong: ({node, ...props}) => <strong className="font-semibold text-indigo-900" {...props} />,
                    }}
                 >
                   {analysis}
                 </ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                <Search size={64} className="mb-4" strokeWidth={1} />
                <p className="text-center max-w-xs">
                  Los resultados del análisis aparecerán aquí. La IA buscará riesgos, definiciones faltantes y oportunidades de mejora.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentAnalyzer;
