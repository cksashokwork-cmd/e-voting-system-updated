import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Captcha from "../components/Captcha";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showSuccess, showError } = useToast();
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "student",
    captcha: "",
    captchaToken: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      // Clear captcha when switching away from student role
      if (name === "role" && value !== "student") {
        return { ...prev, [name]: value, captcha: "", captchaToken: "" };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form);
      showSuccess("Login successful!");
      setTimeout(() => {
        if (form.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/ballot");
        }
      }, 500);
    } catch (err) {
      // Check if user is blocked
      if (err.response?.status === 403 && err.response?.data?.isBlocked) {
        const blockedMessage = err.response?.data?.message || "Your account has been blocked by the administrator. Please contact the admin for further details.";
        showError(blockedMessage);
        // Redirect to blocked page after showing toast
        setTimeout(() => {
          navigate("/blocked");
        }, 2000);
      } else {
        showError(err.response?.data?.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card form-card">
      <h2>Portal Login</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Role
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="student">Student</option>
            <option value="candidate">Candidate</option>
            <option value="admin">Administrator</option>
          </select>
        </label>
        <label>
          Username
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </label>
        {form.role === "student" && (
          <Captcha
            value={form.captcha}
            onChange={(value) => setForm((prev) => ({ ...prev, captcha: value }))}
            onTokenChange={(token) => setForm((prev) => ({ ...prev, captchaToken: token }))}
          />
        )}
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Authenticating..." : "Login"}
        </button>
      </form>
    </section>
  );
};

export default Login;

