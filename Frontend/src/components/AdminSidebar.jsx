import { NavLink } from "react-router-dom";

const AdminSidebar = ({ sections, activeSection, onSectionClick, isOpen, onClose }) => {
  const handleClick = (section, e) => {
    if (section.path.startsWith("#")) {
      e.preventDefault();
      const sectionId = section.id || section.path.substring(1);
      if (onSectionClick) {
        onSectionClick(sectionId);
      }
    }
  };

  return (
    <>
      {isOpen && <div className="admin-sidebar-overlay" onClick={onClose}></div>}
      <aside className={`admin-sidebar card ${isOpen ? "open" : ""}`}>
        <div className="admin-sidebar-header">
          <h3>Admin Panel</h3>
          <button className="admin-sidebar-close" onClick={onClose} aria-label="Close sidebar">
            ×
          </button>
        </div>
        <ul>
          {sections.map((section) => (
            <li key={section.path}>
              {section.path.startsWith("#") ? (
                <a
                  href={section.path}
                  className={activeSection === (section.id || section.path.substring(1)) ? "active" : ""}
                  onClick={(e) => handleClick(section, e)}
                >
                  {section.label}
                </a>
              ) : (
                <NavLink 
                  to={section.path}
                  onClick={() => onSectionClick && onSectionClick(section.id)}
                >
                  {section.label}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
};

export default AdminSidebar;

