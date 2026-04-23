import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const container = document.getElementById('root');

if (!container) {
  // Fail fast with a clear message so developer can fix index.html
  throw new Error("Missing root element: expected an element with id='root' in index.html");
}

const root = createRoot(container);

function render(Component = App) {
  try {
    root.render(
      <React.StrictMode>
        <Component />
      </React.StrictMode>
    );
  } catch (err) {
    // Log and show a minimal fallback so the page isn't blank
    // Keep details in console for debugging
    // eslint-disable-next-line no-console
    console.error('Render error:', err);
    container.innerHTML =
      '<div style="padding:16px;color:#c00;font-family:system-ui,Segoe UI,Helvetica,Arial,sans-serif;">' +
      'An error occurred while rendering the application. Check the console for details.' +
      '</div>';
  }
}

render();

// Enable Vite HMR for App component
if (import.meta.hot) {
  import.meta.hot.accept('./App.jsx', (updatedModule) => {
    const NextApp = updatedModule?.default ?? App;
    render(NextApp);
  });
}