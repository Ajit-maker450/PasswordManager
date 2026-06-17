import React from "react";
import { useRef, useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Manager = () => {
  const ref = useRef();
  const passwordRef = useRef();
  const [form, setform] = useState({ site: "", username: "", password: "" });
  const [passwordArray, setPasswordArray] = useState([]);
  const [passwordVisibility, setPasswordVisibility] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const { token } = useAuth();

  const API_URLS = [
    import.meta.env.VITE_API_URL,
    "https://passwordmanager-mbje.onrender.com",
    "http://localhost:3001"
  ].filter(Boolean);

  const API = API_URLS[0];

  // Helper function to try multiple API URLs
  const fetchWithFallback = async (endpoint, options = {}) => {
    for (const baseUrl of API_URLS) {
      try {
        const url = `${baseUrl}${endpoint}`;
        const response = await fetch(url, options);
        return response; // Return successful response
      } catch (error) {
        console.warn(`Failed to fetch from ${baseUrl}, trying next...`, error);
        continue; // Try next URL
      }
    }
    throw new Error('All API endpoints failed');
  };

  const getPasswords = async () => {
    try {
      const req = await fetchWithFallback('/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!req.ok) {
        toast.error("Failed to fetch passwords");
        return;
      }
      const passwords = await req.json();
      setPasswordArray(passwords);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch passwords");
    }
  };

  useEffect(() => {
    getPasswords();
  }, []);

  const copyText = (text) => {
    navigator.clipboard.writeText(text).then(
      () => {
        toast.success(`${text} copied`);
      },
      (err) => console.error(err)
    );
  };

  const showPassword = () => {
    passwordRef.current.type = "text";
    console.log(ref.current.src);

    if (ref.current.src.includes("/eye-off.svg")) {
      ref.current.src = "/eye.svg";
      passwordRef.current.type = "password";
      toast.info("Hide password");
    } else {
      ref.current.src = "/eye-off.svg";
      passwordRef.current.type = "text";
      toast.info("Show password");
    }
  };

  const savePassword = async () => {
    if (
      form.site.length > 3 &&
      form.username.length > 3 &&
      form.password.length > 3
    ) {
      if (isEditing) {
        // Update existing password
        const res = await fetchWithFallback('/', {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });
        if (!res.ok) {
          toast.error("Failed to update password");
          return;
        }
        setPasswordArray(
          passwordArray.map((item) => (item.id === form.id ? form : item))
        );
        getPasswords(); // Refresh the list from backend
        setform({ site: "", username: "", password: "" });
        setIsEditing(false);
        toast.success(`Updated ${form.site}'s password`);
      } else {
        // Check for duplicates
        const isDuplicate = passwordArray.some(
          (item) =>
            item.site === form.site &&
            item.username === form.username &&
            item.password === form.password
        );
        if (isDuplicate) {
          alert("This password already exists!");
          return;
        }
        // Save new password
        const newId = uuidv4();
        setPasswordArray([...passwordArray, { ...form, id: newId }]);
        const res = await fetchWithFallback('/', {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...form, id: newId }),
        });
        if (!res.ok) {
          toast.error("Failed to save password");
          return;
        }
        setform({ site: "", username: "", password: "" });
        toast.success(`Saved ${form.site}'s password`);
      }
    } else {
      toast.error("Please fill all fields");
    }
  };

  const deletePassword = async (id) => {
    console.log("Deleting password with id ", id);
    let c = confirm("Do you really want to delete this password?");
    if (c) {
      try {
        const res = await fetchWithFallback('/', {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id }),
        });
        if (!res.ok) {
          throw new Error(`Failed to delete: ${res.status}`);
        }
        setPasswordArray(passwordArray.filter((item) => item.id !== id));
        toast.success("Password Deleted!");
      } catch (err) {
        console.error(err);
        toast.error("Failed to delete password");
      }
    }
  };

  const editPassword = (id) => {
    const passwordToEdit = passwordArray.find((item) => item.id === id);

    if (passwordToEdit) {
      setform({ ...passwordToEdit });
      setIsEditing(true);
    }
  };

  const handlechange = (e) => {
    setform({ ...form, [e.target.name]: e.target.value });
  };

  const togglePasswordVisibility = (id) => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section>
      <div className="absolute inset-0 -z-10 h-full w-full bg-green-100 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_800px_at_100%_200px,#d5c5ff,transparent)]"></div>
      </div>

      <div className="p-2 md:m-5 md:p-0 md:mycontainer ">
        <h1 className="text-4xl font-bold text-center">
          <span className="text-green-500">&lt;</span>
          Pass
          <span className="text-green-500">OP/&gt; </span>
        </h1>
        <p className="text-green-900 text-center text-lg">
          Your own Password Manager
        </p>

        <div className="text-black flex flex-col items-center p-4 gap-5">
          <input
            value={form.site}
            onChange={handlechange}
            placeholder="Enter Website Name"
            className="border border-green-600 w-full rounded-full p-4 py-1"
            type="text"
            name="site"
          />

          <div className="flex flex-col md:flex-row w-full justify-between md:gap-4 gap-2">
            <input
              value={form.username}
              onChange={handlechange}
              placeholder="Enter Username"
              className="border border-green-600 md:w-1/2 rounded-full p-4 py-1"
              type="text"
              name="username"
            />
            <div className="relative md:w-1/2">
              <input
                value={form.password}
                onChange={handlechange}
                ref={passwordRef}
                placeholder="Enter Password"
                className="border border-green-600 w-full rounded-full p-4 py-1"
                type="password"
                name="password"
              />
              <span
                className="absolute right-0 cursor-pointer"
                onClick={showPassword}
              >
                <img ref={ref} className="p-1" src="/eye.svg" alt="visible" />
              </span>
            </div>
          </div>
          <button
            onClick={savePassword}
            className="cursor-pointer flex justify-center items-center gap-2 bg-green-500 rounded-full px-8 py-2 w-fit hover:bg-green-300 border-2 border-green-700 transition-all duration-500 ease-in-out"
          >
            <lord-icon
              src="https://cdn.lordicon.com/efxgwrkc.json"
              trigger="hover"
            ></lord-icon>
            {isEditing ? "Update Password" : "Add Password"}
          </button>
        </div>
        <div className="passwords m-0 md:m-4">
          <h2 className="font-bold text-2xl py-4">Your Saved Passwords</h2>
          {passwordArray.length === 0 && <div>No Passwords to show</div>}
          {passwordArray.length != 0 && (
            <div className="overflow-x-auto w-full">
              <table className="table-auto w-full overflow-hidden rounded-md">
                <thead className="bg-green-800 text-white">
                  <tr>
                    <th className="py-2">Site</th>
                    <th className="py-2">Username</th>
                    <th className="py-2">Password</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-green-100">
                  {passwordArray.map((item, index) => {
                    return (
                      <tr key={item.id}>
                        <td className="py-2 border border-white text-center">
                          <div className="flex items-center justify-center ">
                            <a href={item.site} target="_blank">
                              {item.site}
                            </a>
                            <div
                              className="lordiconcopy size-7 cursor-pointer"
                              onClick={() => {
                                copyText(item.site);
                              }}
                            >
                              <lord-icon
                                style={{
                                  width: "25px",
                                  height: "25px",
                                  paddingTop: "3px",
                                  paddingLeft: "3px",
                                }}
                                src="https://cdn.lordicon.com/iykgtsbt.json"
                                trigger="hover"
                              ></lord-icon>
                            </div>
                          </div>
                        </td>
                        <td className="py-2 border border-white text-center">
                          <div className="flex items-center justify-center ">
                            <span>{item.username}</span>
                            <div
                              className="lordiconcopy size-7 cursor-pointer"
                              onClick={() => {
                                copyText(item.username);
                              }}
                            >
                              <lord-icon
                                style={{
                                  width: "25px",
                                  height: "25px",
                                  paddingTop: "3px",
                                  paddingLeft: "3px",
                                }}
                                src="https://cdn.lordicon.com/iykgtsbt.json"
                                trigger="hover"
                              ></lord-icon>
                            </div>
                          </div>
                        </td>
                        <td className="py-2 border border-white text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span>
                              {passwordVisibility[item.id]
                                ? item.password || ""
                                : item.password
                                ? "•".repeat(item.password.length)
                                : ""}
                            </span>
                            <div
                              className="cursor-pointer"
                              onClick={() => togglePasswordVisibility(item.id)}
                            >
                              <img
                                src={
                                  passwordVisibility[item.id]
                                    ? "/eye-off.svg"
                                    : "/eye.svg"
                                }
                                alt="toggle visibility"
                                className="w-5 h-5"
                              />
                            </div>
                          </div>
                        </td>
                        <td className="justify-center py-2 border border-white text-center">
                          <span
                            className="cursor-pointer mx-1"
                            onClick={() => {
                              editPassword(item.id);
                            }}
                          >
                            <lord-icon
                              src="https://cdn.lordicon.com/gwlusjdu.json"
                              trigger="hover"
                              style={{ width: "25px", height: "25px" }}
                            ></lord-icon>
                          </span>
                          <span
                            className="cursor-pointer mx-1"
                            onClick={() => {
                              deletePassword(item.id);
                            }}
                          >
                            <lord-icon
                              src="https://cdn.lordicon.com/skkahier.json"
                              trigger="hover"
                              style={{ width: "25px", height: "25px" }}
                            ></lord-icon>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Manager;
