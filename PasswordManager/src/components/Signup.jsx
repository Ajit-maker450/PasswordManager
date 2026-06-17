import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Signup = () => {
  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.username.length < 3) {
      setError("Username should be at least 3 characters");
      toast.error("Username should be at least 3 characters");
      return;
    }
    if (form.password.length < 4) {
      setError("Password should be at least 4 characters");
      toast.error("Password should be at least 4 characters");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      toast.error("Passwords do not match");
      return;
    }

    try {
      await signup({ username: form.username, password: form.password });
      toast.success("Signup successful");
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
          Create an account
        </p>

        {error && <div className="text-red-600 mb-3">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            className="border border-green-600 rounded-full p-3"
            placeholder="Choose a username"
          />
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="border border-green-600 rounded-full p-3"
            placeholder="Password"
          />
          <input
            name="confirm"
            type="password"
            value={form.confirm}
            onChange={handleChange}
            className="border border-green-600 rounded-full p-3"
            placeholder="Confirm password"
          />

          <button
            type="submit"
            className="bg-green-500 text-black font-bold rounded-full py-2 px-6 hover:bg-green-300 transition-colors"
          >
            Signup
          </button>
        </form>

        <div className="text-center mt-4 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-green-600 font-semibold">
            Login
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Signup;
