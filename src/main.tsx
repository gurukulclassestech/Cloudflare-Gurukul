import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && window.location.search.includes('_v=')) {
  const cleaned = new URL(window.location.href);
  cleaned.searchParams.delete('_v');
  window.history.replaceState({}, '', cleaned.pathname + cleaned.search + cleaned.hash);
}

createRoot(document.getElementById('root')!).render(<App />);
