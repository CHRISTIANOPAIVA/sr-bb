import React from 'react';
import ReactDOM from 'react-dom/client';
import SrBB from './SrBB.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <SrBB />
    </ErrorBoundary>
  </React.StrictMode>
);
