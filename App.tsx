import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import DocumentGenerator from './components/DocumentGenerator';
import DocumentAnalyzer from './components/DocumentAnalyzer';
import LegalAssistant from './components/LegalAssistant';
import { Scale, FileText, Search, MessageSquare, Menu, X, ChevronRight } from 'lucide-react';

const SidebarLink: React.FC<{ to: string; icon: React.ReactNode; label: string; active: boolean; onClick?: () => void }> = ({ 
  to, icon, label, active, onClick 
}) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
      active 
        ? 'bg-blue-50 text-blue-700 font-medium' 
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`}
  >
    {icon}
    <span>{label}</span>
    {active && <ChevronRight size={16} className="ml-auto" />}
  </Link>
);

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/generator', icon: <FileText size={20} />, label: 'Redactar' },
    { path: '/analyzer', icon: <Search size={20} />, label: 'Analizar' },
    { path: '/assistant', icon: <MessageSquare size={20} />, label: 'Asistente' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-blue-700">
            <Scale size={28} strokeWidth={2.5} />
            <span className="text-xl font-bold tracking-tight">LexiGen AI</span>
          </div>
          <p className="text-xs text-slate-400 mt-1 pl-9">Legal Tech Suite</p>
        </div>
        
        <nav className="flex-1 p-4 overflow-y-auto">
          {navItems.map((item) => (
            <SidebarLink 
              key={item.path}
              to={item.path}
              icon={item.icon}
              label={item.label}
              active={location.pathname === item.path}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl p-4 text-white shadow-lg">
            <h4 className="font-semibold text-sm mb-1">Versión Pro</h4>
            <p className="text-xs opacity-90 mb-3">Accede a modelos legales avanzados y firma digital.</p>
            <button className="w-full py-1.5 bg-white/20 hover:bg-white/30 rounded text-xs font-medium transition-colors">
              Próximamente
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-50 px-4 flex items-center justify-between">
         <div className="flex items-center gap-2 text-blue-700">
            <Scale size={24} />
            <span className="font-bold">LexiGen AI</span>
         </div>
         <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600">
            {mobileMenuOpen ? <X /> : <Menu />}
         </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-white z-40 pt-20 px-4 animate-in slide-in-from-top-10 fade-in duration-200">
           <nav className="space-y-2">
            {navItems.map((item) => (
              <SidebarLink 
                key={item.path}
                to={item.path}
                icon={item.icon}
                label={item.label}
                active={location.pathname === item.path}
                onClick={() => setMobileMenuOpen(false)}
              />
            ))}
           </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden pt-16 md:pt-0 relative">
        {children}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/generator" replace />} />
          <Route path="/generator" element={<DocumentGenerator />} />
          <Route path="/analyzer" element={<DocumentAnalyzer />} />
          <Route path="/assistant" element={<LegalAssistant />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
