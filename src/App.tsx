import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import "./styles/template.css";

export default function App() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Dashboard />
      </main>
    </div>
  );
}