import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts.css';
import './styles.css';
import { App } from './App';
import { readingStore } from './lib/stores';
import { applyReading } from './lib/theme';

// Áp giao diện trước lần vẽ đầu để không nháy sai màu.
applyReading(readingStore.get());

const root = document.getElementById('root');
if (!root) throw new Error('Thiếu phần tử #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
