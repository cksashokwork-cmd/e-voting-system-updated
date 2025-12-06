import { useEffect, useState } from "react";
import "./Toast.css";

const Toast = ({ message, type = "error", onClose, duration = 5000, style }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => {
        if (onClose) onClose();
      }, 300); // Wait for fade-out animation
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <div 
      className={`toast toast--${type} ${isVisible ? "toast--show" : ""}`}
      style={style}
    >
      <div className="toast__content">
        <span className="toast__message">{message}</span>
        <button className="toast__close" onClick={() => {
          setIsVisible(false);
          setTimeout(() => {
            if (onClose) onClose();
          }, 300);
        }}>×</button>
      </div>
    </div>
  );
};

export default Toast;

