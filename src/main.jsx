import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { ThemeProvider } from './theme/ThemeContext';

import App from './App';

import Aspen from './pages/aspen';
import Trailblazer from './pages/tbz';
import Safari from './pages/safari';
import Falcon from './pages/falcon';
import UAVSim from './pages/uavsim';
import Robokin from './pages/robokin';
import AI4Robot from './pages/ai4robot';

import About from './pages/about';
import Resume from './pages/resume';

import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";


const router = createBrowserRouter([
  {
    path:"/",
    element:<App/>
  },
  {
    path:"aspen",
    element:<Aspen/>
  },
  {
    path:"trailblazer",
    element:<Trailblazer/>
  },
  {
    path:"safari",
    element:<Safari/>
  },
  {
    path:"falcon",
    element:<Falcon/>
  },
  {
    path:"rl",
    element:<UAVSim/>
  },
  {
    path:"robokin",
    element:<Robokin/>
  },
  {
    path:"ai4robot",
    element:<AI4Robot/>
  },
  {
    path:"about",
    element:<About/>
  },
  {
    path:"resume",
    element:<Resume/>
  }
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </React.StrictMode>
);
