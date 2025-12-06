import { useNavigate } from "react-router-dom";
import "./Blocked.css";

const Blocked = () => {
  const navigate = useNavigate();

  return (
    <div className="blocked-page">
      <div className="blocked-container">
        <div className="blocked-icon">🚫</div>
        <h1 className="blocked-title">Account Blocked</h1>
        <p className="blocked-message">
          Your account has been blocked by the administrator.
        </p>
        <p className="blocked-details">
          Please contact the administrator for further details regarding your account status.
        </p>
        <button 
          className="btn btn-primary blocked-button"
          onClick={() => navigate("/login")}
        >
          Return to Login
        </button>
      </div>
    </div>
  );
};

export default Blocked;

