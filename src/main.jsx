import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

import App from './App';

import Aspen from './pages/aspen';
import Trailblazer from './pages/tbz';
import Safari from './pages/safari';
import Falcon from './pages/falcon';
import UAVSim from './pages/uavsim';
import Robokin from './pages/robokin';
import AI4Robot from './pages/ai4robot';

import About from './pages/about';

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
  }
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
