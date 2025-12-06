import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router";
import Student from "../../assets/images/student.jfif";
import Teacher from "../../assets/images/teacher.jfif";
import api from "../../services/axiosService";
import { toast } from "sonner";

const SignUp = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState({});
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    role: "",
  });

  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await api.post("/api/register", {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.confirm_password,
        role: formData.role,
      });

      console.log("Signup success:", response.data);
      toast.success("Account created successfully!");
      setFormData({
        full_name: "",
        email: "",
        password: "",
        confirm_password: "",
        role: "",
      });
      setError({});
    } catch (error) {
      console.error("Signup error:", error.response?.data || error.message);
      if (error.response && error.response.status === 422) {
        const validationErrors = error.response.data.errors;

        console.log("Validation Errors:", validationErrors);

        setError(validationErrors);

        return;
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-900 via-teal-800 to-teal-900 p-4 flex items-center justify-center">
      {" "}
      <div className="max-w-6xl mx-auto py-8">
        {" "}
        <div className="mb-8">
          {" "}
          <h1 className="text-green-400 text-3xl font-serif">Sign Up</h1>{" "}
          <p className="text-white text-xl font-serif">Create your Account</p>{" "}
        </div>
        <div className="grid md:grid-cols-2 gap-12">
          {/* LEFT SIDE FORM */}
          <div className="space-y-6">
            <div>
              <label className="text-white text-xl font-serif block mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => handleChange("full_name", e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-gray-200 border-2 border-gray-800"
              />
              {error?.full_name && (
                <p className="text-red-800 bg-red-200 px-4 py-1 rounded-sm mt-1">
                  {error?.full_name?.[0]}
                </p>
              )}
            </div>

            <div>
              <label className="text-white text-xl font-serif block mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-gray-200 border-2 border-gray-800"
              />
              {error?.email && (
                <p className="text-red-800 bg-red-200 px-4 py-1 rounded-sm mt-1">
                  {error?.email?.[0]}
                </p>
              )}
            </div>

            <div>
              <label className="text-white text-xl font-serif block mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-gray-200 border-2 border-gray-800"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {error?.password && (
                <p className="text-red-800 bg-red-200 px-4 py-1 rounded-sm mt-1">
                  {error?.password?.[0]}
                </p>
              )}
            </div>

            <div>
              <label className="text-white text-xl font-serif block mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirm_password}
                  onChange={(e) =>
                    handleChange("confirm_password", e.target.value)
                  }
                  className="w-full px-4 py-3 rounded-lg bg-gray-200 border-2 border-gray-800"
                />
                <button
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE ROLE SELECT */}
          <div>
            <h2 className="text-white text-4xl font-serif text-center mb-8">
              Choose your role
              <br />
              to continue
            </h2>
            {error?.role && (
              <p className="text-red-800 bg-red-200 px-4 py-1 rounded-sm mt-1 text-center">
                {error?.role?.[0]}
              </p>
            )}

            <div className="grid grid-cols-2 gap-6 mb-8">
              <button
                onClick={() => handleChange("role", "teacher")}
                className={`flex flex-col items-center gap-4 p-6 rounded-lg transition ${
                  formData.role === "teacher" ? "bg-gray-200" : "bg-transparent"
                }`}
              >
                <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center">
                  <img
                    src={Teacher}
                    alt="Teacher"
                    className="w-full h-full object-cover object-center rounded-full"
                  />
                </div>
                <span className="text-gray-800 bg-gray-200 px-6 py-2 rounded-full text-lg font-serif">
                  Teacher
                </span>
              </button>

              <button
                onClick={() => handleChange("role", "student")}
                className={`flex flex-col items-center gap-4 p-6 rounded-lg transition ${
                  formData.role === "student" ? "bg-gray-200" : "bg-transparent"
                }`}
              >
                <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center">
                  <img
                    src={Student}
                    alt="Student"
                    className="w-full h-full object-cover object-center rounded-full"
                  />
                </div>
                <span className="text-gray-800 bg-gray-200 px-6 py-2 rounded-full text-lg font-serif">
                  Student
                </span>
              </button>
            </div>

            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3 rounded-full bg-green-400 text-gray-800 text-xl font-serif hover:bg-green-500 transition"
            >
              {loading ? "Submitting..." : "Sign Up"}
            </button>
          </div>
        </div>
        <p className="text-center text-white text-lg mt-12">
          Already have an account?{" "}
          <Link to={"/login"} className="text-green-400 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
