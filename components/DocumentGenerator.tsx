import React, { useState } from 'react';
import { DocumentType, DocumentSchema } from '../types';
import { generateLegalDocument } from '../services/geminiService';
import { FileText, Download, Copy, Loader2, ArrowLeft, PenTool } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

// Predefined schemas for the MVP
const DOCUMENT_SCHEMAS: Record<string, DocumentSchema> = {
  [DocumentType.ARRIENDO]: {
    type: DocumentType.ARRIENDO,
    description: "Contrato estándar para el arriendo de bienes inmuebles habitacionales.",
    fields: [
      { id: 'arrendador', label: 'Nombre Completo Arrendador (Dueño)', placeholder: 'Juan Pérez', type: 'text' },
      { id: 'rut_arrendador', label: 'RUT Arrendador', placeholder: '12.345.678-9', type: 'text' },
      { id: 'arrendatario', label: 'Nombre Completo Arrendatario', placeholder: 'María González', type: 'text' },
      { id: 'rut_arrendatario', label: 'RUT Arrendatario', placeholder: '9.876.543-2', type: 'text' },
      { id: 'direccion', label: 'Dirección de la Propiedad', placeholder: 'Av. Libertador 123, Depto 402', type: 'text' },
      { id: 'renta', label: 'Monto de la Renta (Mensual)', placeholder: '$450.000', type: 'number' },
      { id: 'duracion', label: 'Duración del Contrato (meses)', placeholder: '12', type: 'number' },
    ]
  },
  [DocumentType.PODER_SIMPLE]: {
    type: DocumentType.PODER_SIMPLE,
    description: "Autorización simple para trámites específicos ante terceros.",
    fields: [
      { id: 'mandante', label: 'Yo (Quien otorga el poder)', placeholder: 'Nombre completo', type: 'text' },
      { id: 'rut_mandante', label: 'Mi RUT', placeholder: '11.111.111-1', type: 'text' },
      { id: 'mandatario', label: 'Autorizo a (Quien recibe el poder)', placeholder: 'Nombre completo', type: 'text' },
      { id: 'rut_mandatario', label: 'RUT de quien recibe', placeholder: '22.222.222-2', type: 'text' },
      { id: 'tramite', label: 'Para realizar el trámite de', placeholder: 'Retirar encomienda, cobrar cheque, etc.', type: 'textarea' },
      { id: 'institucion', label: 'Ante la institución', placeholder: 'Correos, Banco, etc.', type: 'text' },
    ]
  },
  [DocumentType.NDA]: {
    type: DocumentType.NDA,
    description: "Acuerdo para proteger información confidencial entre partes.",
    fields: [
      { id: 'parte_reveladora', label: 'Parte Reveladora', placeholder: 'Empresa A o Persona', type: 'text' },
      { id: 'parte_receptora', label: 'Parte Receptora', placeholder: 'Empresa B o Empleado', type: 'text' },
      { id: 'proposito', label: 'Propósito del Intercambio', placeholder: 'Evaluar posible fusión, desarrollo de software, etc.', type: 'textarea' },
      { id: 'vigencia', label: 'Vigencia de la Confidencialidad (Años)', placeholder: '2', type: 'number' },
    ]
  },
  [DocumentType.CONTRATO_TRABAJO]: {
    type: DocumentType.CONTRATO_TRABAJO,
    description: "Contrato laboral indefinido o a plazo fijo.",
    fields: [
      { id: 'empleador', label: 'Nombre Empleador/Empresa', placeholder: 'Tech Solutions SpA', type: 'text' },
      { id: 'rut_empleador', label: 'RUT Empleador', placeholder: '76.xxx.xxx-x', type: 'text' },
      { id: 'trabajador', label: 'Nombre Trabajador', placeholder: 'Pedro Díaz', type: 'text' },
      { id: 'cargo', label: 'Cargo a Desempeñar', placeholder: 'Desarrollador Full Stack', type: 'text' },
      { id: 'sueldo_base', label: 'Sueldo Base Líquido', placeholder: '$1.200.000', type: 'number' },
      { id: 'jornada', label: 'Jornada Laboral', placeholder: '45 horas semanales, Lunes a Viernes', type: 'text' },
    ]
  }
};

const DocumentGenerator: React.FC = () => {
  const [selectedType, setSelectedType] = useState<DocumentType | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [generatedDoc, setGeneratedDoc] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleGenerate = async () => {
    if (!selectedType) return;
    setLoading(true);
    setGeneratedDoc('');
    try {
      const doc = await generateLegalDocument(selectedType, formData);
      setGeneratedDoc(doc);
    } catch (error) {
      alert("Error generando el documento. Por favor intente nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedDoc);
    alert("Texto copiado al portapapeles");
  };

  if (!selectedType) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Generador de Documentos</h2>
        <p className="text-slate-500 mb-8">Seleccione el tipo de documento legal que desea crear hoy.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.values(DOCUMENT_SCHEMAS).map((schema) => (
            <button
              key={schema.type}
              onClick={() => setSelectedType(schema.type)}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-500 transition-all text-left group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <FileText size={24} />
                </div>
              </div>
              <h3 className="font-semibold text-lg text-slate-900 mb-2">{schema.type}</h3>
              <p className="text-sm text-slate-500">{schema.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const schema = DOCUMENT_SCHEMAS[selectedType];

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden">
      {/* Form Section */}
      <div className="w-full md:w-1/3 bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <button 
            onClick={() => { setSelectedType(null); setGeneratedDoc(''); setFormData({}); }}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
          >
            <ArrowLeft size={20} />
          </button>
          <h3 className="font-semibold text-slate-800 truncate">{selectedType}</h3>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-4 legal-scroll">
          {schema.fields.map((field) => (
            <div key={field.id}>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {field.label}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm text-slate-900"
                  rows={3}
                  placeholder={field.placeholder}
                  value={formData[field.id] || ''}
                  onChange={(e) => handleInputChange(field.id, e.target.value)}
                />
              ) : (
                <input
                  type={field.type}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm text-slate-900"
                  placeholder={field.placeholder}
                  value={formData[field.id] || ''}
                  onChange={(e) => handleInputChange(field.id, e.target.value)}
                />
              )}
            </div>
          ))}
          
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full mt-4 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <PenTool size={20} />}
            {loading ? 'Redactando...' : 'Generar Documento'}
          </button>
        </div>
      </div>

      {/* Preview Section */}
      <div className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center">
          <h3 className="font-medium text-slate-600">Vista Previa</h3>
          <div className="flex gap-2">
            <button 
              onClick={handleCopy}
              disabled={!generatedDoc}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-30"
              title="Copiar texto"
            >
              <Copy size={20} />
            </button>
            <button 
              onClick={() => window.print()}
              disabled={!generatedDoc}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-30"
              title="Imprimir / Guardar PDF"
            >
              <Download size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 legal-scroll">
          {generatedDoc ? (
            <div className="max-w-3xl mx-auto bg-white shadow-sm border border-slate-200 p-12 min-h-[29.7cm] text-slate-900 leading-relaxed document-content">
               <div className="prose prose-slate max-w-none prose-p:my-4 prose-headings:font-bold prose-h3:text-lg prose-strong:text-slate-900">
                 <ReactMarkdown>
                   {generatedDoc}
                 </ReactMarkdown>
               </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <FileText size={64} className="mb-4 opacity-20" />
              <p>Complete el formulario y presione Generar para ver su documento aquí.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentGenerator;