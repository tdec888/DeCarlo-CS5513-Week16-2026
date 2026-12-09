//added loader for ionic pwa elements
import { defineCustomElements } from '@ionic/pwa-elements/loader';

import React from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';


//call the element loader
defineCustomElements(window);

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
