import { useEffect, useState } from "react";
import axios from "axios";
import {
  registerUser,
  loginUser,
  logoutUser,
  fetchMe,
  checkAdminAccess,
  checkStudentAccess,
} from "./services/authService";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminUsers from "./components/admin/AdminUsers";
import "./styles/admin.css";

function App() {
  const [message, setMessage] = useState("Connecting to backend...");
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [authMessage, setAuthMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [accessMessage, setAccessMessage] = useState("");
  const [activeAdminTab, setActiveAdminTab] = useState("dashboard");

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/health")
      .then((response) => {
        setMessage(response.data.message);
      })
      .catch((error) => {
        console.error("Backend connection error:", error);
        setMessage("Could not connect to backend");
      });
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    fetchMe(token)
      .then((response) => {
        setUser(response.user);
      })
      .catch((error) => {
        console.error("Auth check failed:", error);
        localStorage.removeItem("token");
        setToken("");
        setUser(null);
        setErrorMessage("Session expired or invalid token. Please login again.");
      });
  }, [token]);

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setAuthMessage("");
    setErrorMessage("");

    try {
      const response = await registerUser(registerData);
      setAuthMessage(response.message || "Registration successful");
      setRegisterData({ name: "", email: "", password: "" });
    } catch (error) {
      const apiMessage = error.response?.data?.message;
      setErrorMessage(apiMessage || "Registration failed");
    }
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setAuthMessage("");
    setErrorMessage("");

    try {
      const response = await loginUser(loginData);
      localStorage.setItem("token", response.token);
      setToken(response.token);
      setUser(response.user);
      setAuthMessage(response.message || "Login successful");
      setLoginData({ email: "", password: "" });
    } catch (error) {
      const apiMessage = error.response?.data?.message;
      setErrorMessage(apiMessage || "Login failed");
    }
  };

  const handleLogout = async () => {
    setAuthMessage("");
    setErrorMessage("");
    setAccessMessage("");

    try {
      const response = await logoutUser();
      localStorage.removeItem("token");
      setToken("");
      setUser(null);
      setAuthMessage(response.message || "Logged out");
    } catch (error) {
      localStorage.removeItem("token");
      setToken("");
      setUser(null);
      const apiMessage = error.response?.data?.message;
      setErrorMessage(apiMessage || "Logout failed");
    }
  };

  const handleAdminAccessCheck = async () => {
    setAuthMessage("");
    setErrorMessage("");

    try {
      const response = await checkAdminAccess(token);
      setAccessMessage(response.message || "Admin access granted");
    } catch (error) {
      const apiMessage = error.response?.data?.message;
      setAccessMessage(apiMessage || "Admin access check failed");
    }
  };

  const handleStudentAccessCheck = async () => {
    setAuthMessage("");
    setErrorMessage("");

    try {
      const response = await checkStudentAccess(token);
      setAccessMessage(response.message || "Student access granted");
    } catch (error) {
      const apiMessage = error.response?.data?.message;
      setAccessMessage(apiMessage || "Student access check failed");
    }
  };

  return (
    <div>
      <h1>Quiz Management & Online Assessment Platform</h1>
      <p>{message}</p>

      <section style={{ marginTop: "20px" }}>
        <h2>Register (Student)</h2>
        <form onSubmit={handleRegisterSubmit}>
          <input
            name="name"
            type="text"
            placeholder="Name"
            value={registerData.name}
            onChange={handleRegisterChange}
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={registerData.email}
            onChange={handleRegisterChange}
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={registerData.password}
            onChange={handleRegisterChange}
          />
          <button type="submit">Register</button>
        </form>
      </section>

      <section style={{ marginTop: "20px" }}>
        <h2>Login</h2>
        <form onSubmit={handleLoginSubmit}>
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={loginData.email}
            onChange={handleLoginChange}
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={loginData.password}
            onChange={handleLoginChange}
          />
          <button type="submit">Login</button>
        </form>
      </section>

      <section style={{ marginTop: "20px" }}>
        <h2>Authenticated User</h2>
        {user ? (
          <div>
            <p>ID: {user.id}</p>
            <p>Name: {user.name}</p>
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>
            <p>Status: {user.status}</p>
            <button onClick={handleAdminAccessCheck}>Test Admin Access</button>
            <button onClick={handleStudentAccessCheck} style={{ marginLeft: "10px" }}>
              Test Student Access
            </button>
            <button onClick={handleLogout} style={{ marginLeft: "10px" }}>Logout</button>
          </div>
        ) : (
          <p>Not authenticated</p>
        )}
      </section>

      {user && user.role === "ADMIN" ? (
        <section style={{ marginTop: "20px" }}>
          <AdminLayout
            user={user}
            activeTab={activeAdminTab}
            onTabChange={setActiveAdminTab}
            onLogout={handleLogout}
          >
            {activeAdminTab === "dashboard" ? (
              <AdminDashboard token={token} />
            ) : null}

            {activeAdminTab === "users" ? (
              <AdminUsers token={token} currentUserId={user.id} />
            ) : null}
          </AdminLayout>
        </section>
      ) : null}

      {user && user.role === "STUDENT" ? (
        <section style={{ marginTop: "20px" }}>
          <p>
            You are logged in as STUDENT. Admin dashboard APIs are protected and available only to ADMIN users.
          </p>
        </section>
      ) : null}

      {authMessage ? <p>{authMessage}</p> : null}
      {errorMessage ? <p>{errorMessage}</p> : null}
      {accessMessage ? <p>{accessMessage}</p> : null}
    </div>
  );
}

export default App;