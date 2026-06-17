import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [localUser, setLocalUser] = useState(user);
  const navigate = useNavigate();

  useEffect(() => {
    setLocalUser(user);
  }, [user]);

  const handleLogout = () => {
    logout();
    toast.info("Logged out");
    navigate("/login");
  };

  return (
    <nav className="bg-slate-800 text-white">
      <div className="mycontainer flex flex-col md:flex-row justify-between items-center px-4 py-5 h-auto md:h-15 gap-4 md:gap-0">
        <div className="logo font-bold text-2xl">
          <span className="text-green-500">{"<"}</span>
          Pass
          <span className="text-green-500">{"OP/>"}</span>
          {localUser && (
            <span className="text-white ml-4"> {localUser.username}</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          {!localUser && (
            <>
              <Link
                to="/login"
                className="text-white px-4 py-2 rounded-full hover:bg-slate-700 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="text-black bg-green-500 px-4 py-2 rounded-full font-bold hover:bg-green-300 transition-colors"
              >
                Signup
              </Link>
            </>
          )}
          {localUser && (
            <button
              onClick={handleLogout}
              className="text-white bg-red-600 px-4 py-2 rounded-full hover:bg-red-500 transition-colors"
            >
              Logout
            </button>
          )}
          <a
            href="https://github.com/Ajit-maker450"
            target="_blank"
            rel="noopener noreferrer"
            className=" cursor-pointer flex justify-between items-center bg-green-500 hover:bg-green-300 transition-all duration-500 ease-in-out text-black rounded-full md:mr-5 ring-white ring-2"
          >
            <img className="p-2" src="/github.svg" alt="github logo" />
            <span className="font-bold pr-3">GitHub</span>
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
