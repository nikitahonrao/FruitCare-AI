
import { Bell, Search } from "lucide-react";

function Navbar({ title }) {
  return (
    <header className="navbar">

      <div>
        <p className="welcome">WELCOME TO FRUITCARE AI</p>
        <h1>{title}</h1>
      </div>

      <div className="navbar-right">

        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search..." />
        </div>

        <button className="notification">
          <Bell size={20} />
        </button>

        <div className="user-avatar">F</div>

      </div>

    </header>
  );
}

export default Navbar;
