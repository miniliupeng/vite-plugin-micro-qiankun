import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { BrowserRouter } from 'react-router-dom';
import { qiankunWindow, isQiankunEnv } from 'vite-plugin-micro-qiankun/src';

let root: Root | null = null;

interface QiankunProps {
  container?: HTMLElement;
}

console.log('=== sub-react-app ===');
console.log('qiankunWindow: ', qiankunWindow);
console.log('isQiankunEnv: ', isQiankunEnv);
console.log('=== sub-react-app ===');

function render({ container }: QiankunProps) {
  const dom = container ? container.querySelector('#root') : document.getElementById('root');

  if (!dom) return;
  root = createRoot(dom);
  root.render(
    <StrictMode>
      <BrowserRouter basename={isQiankunEnv ? '/sub-react-app' : ''}>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
}

if (!isQiankunEnv) render({});

export async function bootstrap() {
  // console.log("react app bootstraped");
}

export async function mount(props: QiankunProps) {
  render(props);
}

export async function unmount() {
  root?.unmount();
  root = null;
}
