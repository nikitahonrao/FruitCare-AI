
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Detection from "./pages/Detection";
import DiseaseLibrary from "./pages/DiseaseLibrary";
import Chatbot from "./pages/Chatbot";

import FloatingChatbot from "./components/FloatingChatbot";

import "./App.css";

const pageTitles = {
  dashboard: "Dashboard Overview",
  detection: "Disease Detection",
  library: "Disease Library",
  chatbot: "FruitCare AI Chatbot",
  history: "Prediction History",
  analytics: "Analytics",
  settings: "Settings"
};

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;

      case "detection":
        return <Detection />;

      case "library":
        return <DiseaseLibrary />;

      case "chatbot":
        return <Chatbot />;

      default:
        return (
          <div className="placeholder-page">
            <h2>{pageTitles[activePage] || "Coming Soon"}</h2>
            <p>
              This section will be developed in the next phase.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main">
        <Navbar title={pageTitles[activePage]} />

        {renderPage()}

        <footer>
          © 2026 FruitCare AI | Intelligent Fruit Health Monitoring
        </footer>
      </main>

      <FloatingChatbot />
    </div>
  );
}

export default App;
