import { Outlet } from 'react-router-dom';

import Navbar from './Navbar.jsx';

const AppLayout = () => (
  <div className="app-shell">
    <div className="ambient-bg" aria-hidden="true" />
    <Navbar />
    <main className="page-shell">
      <Outlet />
    </main>
  </div>
);

export default AppLayout;
