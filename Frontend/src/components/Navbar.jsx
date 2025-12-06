import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getImageUrl } from "../utils/imageUrl";
import logo from "../assets/logo.png";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMobileMenuOpen(false);
  };

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const profilePhoto = user?.photoUrl || user?.student?.photoUrl || user?.candidate?.photoUrl;

  return (
    <header className="nav">
      <div className="nav__brand" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", height: "60px" }}>
          <img src={logo} alt="CaptainBallot" style={{ width: "80px", height: "80px", objectFit: "contain" }} />
        </Link>
        <Link to="/" style={{ display: "flex", alignItems: "center", height: "60px", fontSize: "2rem", fontWeight: "600" }}>
          CaptainBallot
        </Link>
      </div>
      
      <button 
        className={`nav__toggle ${mobileMenuOpen ? "active" : ""}`}
        onClick={toggleMobileMenu}
        aria-label="Toggle navigation menu"
        aria-expanded={mobileMenuOpen}
      >
        <span className="nav__toggle-icon">
          {mobileMenuOpen ? "✖" : "☰"}
        </span>
      </button>

      {mobileMenuOpen && (
        <div 
          className="nav__overlay" 
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        ></div>
      )}

      <nav className={`nav__links ${mobileMenuOpen ? "open" : ""}`}>
        <NavLink to="/" end onClick={handleLinkClick}>
          Home
        </NavLink>
        <NavLink to="/ballot" onClick={handleLinkClick}>Ballot</NavLink>
        {isAuthenticated && <NavLink to="/gallery" onClick={handleLinkClick}>Gallery</NavLink>}
        {isAuthenticated && <NavLink to="/campaign-feed" onClick={handleLinkClick}>Campaign Feed</NavLink>}
        {user?.role === "candidate" && (
          <>
            <NavLink to="/candidate/dashboard" onClick={handleLinkClick}>My Dashboard</NavLink>
            <NavLink to="/candidate/campaigns" onClick={handleLinkClick}>My Campaigns</NavLink>
          </>
        )}
        {user?.role === "admin" && (
          <>
            <NavLink to="/admin" onClick={handleLinkClick}>Admin Dashboard</NavLink>
            <NavLink to="/admin/students" onClick={handleLinkClick}>Manage Students</NavLink>
            <NavLink to="/admin/candidates" onClick={handleLinkClick}>Manage Candidates</NavLink>
          </>
        )}
        {!isAuthenticated && (
          <>
            <NavLink to="/login" onClick={handleLinkClick}>Login</NavLink>
            <NavLink to="/register/student" onClick={handleLinkClick}>Student Register</NavLink>
            <NavLink to="/register/candidate" onClick={handleLinkClick}>Candidate Register</NavLink>
          </>
        )}
        {isAuthenticated && (
          <div className="nav__user-section">
            <NavLink
              to="/profile"
              onClick={handleLinkClick}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                textDecoration: "none",
                padding: "0.5rem",
                borderRadius: "0.5rem",
                transition: "background-color 0.2s",
              }}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {profilePhoto ? (
                <img
                  src={getImageUrl(profilePhoto)}
                  alt={user?.name || "Profile"}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "2px solid #e2e8f0",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
              ) : null}
              <span
                style={{
                  display: profilePhoto ? "none" : "flex",
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "#e2e8f0",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.875rem",
                  color: "#64748b",
                  fontWeight: "600",
                }}
              >
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </span>
              <span style={{ fontSize: "0.875rem" }}>Profile</span>
            </NavLink>
            <button className="nav__logout" onClick={handleLogout}>
              Logout ({user?.role})
            </button>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;

