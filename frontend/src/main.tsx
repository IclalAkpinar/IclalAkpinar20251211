import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';
import 'dayjs/locale/tr';
import dayjs from 'dayjs';

// Set dayjs locale globally
dayjs.locale('tr');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
