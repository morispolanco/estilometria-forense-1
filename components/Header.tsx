
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10 py-4 border-b border-slate-800">
      <div className="container mx-auto px-4 md:px-8 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
          Analizador de Estilometría Forense
        </h1>
        <p className="text-slate-400 mt-1">Atribución de Autoría Impulsada por IA</p>
      </div>
    </header>
  );
};

export default Header;