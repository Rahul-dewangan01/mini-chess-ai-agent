import { NavLink } from 'react-router-dom';
import './Navbar.css';

const navItems = [
  { path: '/', label: '♟ Play', title: 'Play Game' },
  { path: '/architecture', label: '🧠 Architecture', title: 'Agent Architecture' },
  { path: '/thinking', label: '💭 AI Thinking', title: 'AI Thinking' },
  { path: '/comparison', label: '📊 Comparison', title: 'Algorithm Comparison' },
  { path: '/aivai', label: '🤖 AI vs AI', title: 'AI vs AI' },
  { path: '/performance', label: '📈 Performance', title: 'Performance Lab' },
  { path: '/history', label: '📜 History', title: 'Game History' },
  { path: '/about', label: 'ℹ About', title: 'About Project' },
];

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">♛</span>
        <div className="brand-text">
          <span className="brand-name">Mini-Chess AI</span>
          <span className="brand-subtitle">5×5 Intelligent Agent</span>
        </div>
      </div>
      <div className="navbar-links">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            title={item.title}
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
