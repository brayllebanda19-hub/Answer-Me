import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import Logo from "../../assets/images/circle-logo.jfif";
import api from "../../services/axiosService";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  // formData state
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const navigate = useNavigate();

  // Input handler
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit Login
  const handleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.post("/api/login", formData);

      // store token if backend returns one
      const data = res.data.data;

      if (data) {
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        if (data.user.role === "student") {
          navigate("/student-dashboard");
        } else {
          navigate("/teacher-dashboard");
        }
      }
      toast.success(data.message || "Login successfully!");
      setErrorMsg({});
    } catch (error) {
      if (error.response && error.response.status === 422) {
        const validationErrors = error.response.data.errors;

        console.log("Validation Errors:", validationErrors);

        setErrorMsg(validationErrors.email);

        return;
      }

      if (error.response && error.response.status === 401) {
        const validationErrors = error.response.data.errors;

        console.log("Validation Errors:", validationErrors);

        setErrorMsg(validationErrors.email);

        return;
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-900 via-teal-800 to-teal-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md ">
        <div className="flex justify-center items-center gap-3 mb-12">
          <div className="w-16 h-16 bg-green-700 rounded-full flex items-center justify-center">
            <img
              src={Logo}
              alt="logo"
              className="w-full h-full object-cover object-center rounded-full"
            />
          </div>
          <h1 className="text-white text-2xl font-serif">ANSWER ME.</h1>
        </div>

        <div className="text-center mb-12">
          <h2 className="text-white text-5xl font-serif mb-2">WELCOME TO</h2>
          <h2 className="text-white text-5xl font-serif">ANSWER ME.</h2>
        </div>

        <div className="space-y-6">
          {errorMsg && (
            <p className="text-center text-red-800 bg-red-300 py-2 w-full rounded-lg">
              {errorMsg}
            </p>
          )}

          <div>
            <label className="text-white text-xl font-serif block mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-gray-100 border-2 border-gray-800"
            />
          </div>

          <div>
            <label className="text-white text-xl font-serif block mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-gray-100 border-2 border-gray-800"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 rounded-full bg-green-400 text-gray-800 text-xl font-serif hover:bg-green-500 transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>

          <p className="text-center text-white text-lg">
            Don't have an account?{" "}
            <Link to={"/signup"} className="text-green-400 hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
