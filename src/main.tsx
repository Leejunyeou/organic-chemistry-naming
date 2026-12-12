import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { BookmarkProvider } from './bookmarks.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BookmarkProvider>
      <App />
    </BookmarkProvider>
  </StrictMode>
);
