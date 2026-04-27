import Dashboard from './components/Dashboard';

/**
 * App — Root component. Renders the header and the Dashboard.
 */
function App() {
  return (
    <div className="app">
      <header className="header">
        <div className="header__icon">🗑️</div>
        <h1 className="header__title">SmartBINN</h1>
        <p className="header__subtitle">Real-time IoT Bin Monitor — bin_1</p>
      </header>

      <Dashboard />
    </div>
  );
}

export default App;
