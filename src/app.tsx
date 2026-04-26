import { createRoot } from 'react-dom/client';
import { unstableSetCreateRoot } from '@flowgram.ai/form-materials';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home/Home';
import { Editor } from './editor';

unstableSetCreateRoot(createRoot);

const originalWarn = console.warn;
console.warn = (...args: unknown[]) => {
  const message = args[0]?.toString() || '';
  if (message.includes('findDOMNode is deprecated')) {
    return;
  }
  originalWarn.apply(console, args);
};

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/designer/:id?" element={<Editor />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

const app = createRoot(document.getElementById('root')!);
app.render(<App />);
