import React from 'react';
import './styles.css';
import Calculator from './components/Calculator';

export default function App() {
  return (
    <div className="app-wrap" role="application" aria-label="Calculator application">
      <header className="app-header">
        <div className="app-brand">
          <h1 className="app-title">Modern Calculator</h1>
          <p className="app-tagline">A clean, responsive calculator for basic arithmetic</p>
        </div>
      </header>

      <main className="app-main">
        <section className="calculator-wrapper" aria-live="polite">
          <Calculator />
        </section>
      </main>

      <footer className="app-footer">
        <small>
          Built with React • {new Date().getFullYear()}
        </small>
      </footer>
    </div>
  );
}