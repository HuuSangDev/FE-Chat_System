import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './app/App';
import { ENV } from './lib/constants';

async function prepareApp() {
  if (ENV.MOCK_ENABLED && process.env.NODE_ENV !== 'production') {
    try {
      const { worker } = await import('./mocks/browser');
      await worker.start({
        onUnhandledRequest: 'bypass',
      });
      const { startFakeSocketSimulation } = await import('./mocks/fakeSocket');
      startFakeSocketSimulation();
    } catch (e) {
      console.warn('MSW worker could not start:', e);
    }
  }
}

void prepareApp().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
