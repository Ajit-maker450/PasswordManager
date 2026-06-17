import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(form);
      toast.success("Login successful");
      navigate("/");
    } catch (err) {
      console.error(err);
      setError(err.message || "Server error");
      toast.error(err.message || "Server error");
    }
  };

  return (
    <section className="mycontainer">
      <div className="max-w-xl mx-auto bg-white shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-2 text-center">
          <span className="text-green-500">&lt;</span>Pass
          <span className="text-green-500">OP/&gt;</span>
        </h2>
        <p className="text-center text-sm text-green-900 mb-4">
          Login to your account
        </p>

        {error && <div className="text-red-600 mb-3">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            className="border border-green-600 rounded-full p-3"
            placeholder="Username"
          />
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="border border-green-600 rounded-full p-3"
            placeholder="Password"
          />

          <button
            type="submit"
            className="bg-green-500 text-black font-bold rounded-full py-2 px-6 hover:bg-green-300 transition-colors"
          >
            Login
          </button>
        </form>

        <div className="text-center mt-4 text-sm">
          Don't have an account?{" "}
          <Link to="/signup" className="text-green-600 font-semibold">
            Signup
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Login;
