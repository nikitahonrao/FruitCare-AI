
import {
  LayoutDashboard,
  ScanSearch,
  BookOpen,
  History,
  ChartNoAxesCombined,
  Settings,
  Leaf,
  Sprout,
  Bot
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
  { name: "Disease Detection", icon: ScanSearch, id: "detection" },
  { name: "Disease Library", icon: BookOpen, id: "library" },
  { name: "AI Chatbot", icon: Bot, id: "chatbot" },
  { name: "Prediction History", icon: History, id: "history" },
  { name: "Analytics", icon: ChartNoAxesCombined, id: "analytics" }
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-icon">
          <Leaf size={25} />
        </div>

        <div>
          <h2>FruitCare AI</h2>
          <p>SMART AGRICULTURE</p>
        </div>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={
                activePage === item.id
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActivePage(item.id)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">

        <button
          className="nav-item"
          onClick={() => setActivePage("settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="profile">
          <div className="avatar">F</div>

          <div>
            <strong>Farmer User</strong>
            <p>FruitCare Account</p>
          </div>
        </div>

      </div>
    </aside>
  );
}

export default Sidebar;
