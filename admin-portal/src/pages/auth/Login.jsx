import { useState } from "react";
import { useContext } from "react";
import { AdminContext } from "../../context/AdminContext";
import axios from "axios";
import { toast } from "react-toastify";
import { DoctorContext } from "../../context/DoctorContext";
import DoctorRegister from "./DoctorRegister";

const Login = () => {
  const [state, setState] = useState("Admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showRegister, setShowRegister] = useState(false);

  const { setAToken, backendUrl } = useContext(AdminContext);
  const { setDToken } = useContext(DoctorContext);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try {
      if (state === "Admin") {
        const { data } = await axios.post(backendUrl + "/api/admin/login", {
          email,
          password,
        });
        if (data.success) {
          localStorage.setItem("aToken", data.token);
          setAToken(data.token);
          toast.success("Admin logged in successfully");
        }
      } else {
        const { data } = await axios.post(backendUrl + "/api/doctor/login", {
          email,
          password,
        });
        if (data.success) {
          localStorage.setItem("dToken", data.token);
          setDToken(data.token);
          toast.success("Doctor logged in successfully");
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Invalid credentials";
      const status = error.response?.data?.status;
      if (status === "pending") {
        toast.warn(msg);
      } else if (status === "rejected") {
        toast.error(msg);
      } else {
        toast.error(msg);
      }
    }
  };

  // Show the doctor registration form
  if (showRegister) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col gap-3 m-auto items-start p-8 w-full max-w-lg border border-gray-100 rounded-xl text-[#5E5E5E] text-sm shadow-lg overflow-y-auto max-h-[90vh]">
          <DoctorRegister onBack={() => setShowRegister(false)} />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmitHandler} className="min-h-[80vh] flex items-center">
      <div className="flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border border-gray-100 rounded-xl text-[#5E5E5E] text-sm shadow-lg">
        <p className="text-2xl font-semibold m-auto">
          <span className="text-primary">{state}</span> Login
        </p>
        <div className="w-full">
          <p>Email</p>
          <input
            className="border border-[#DADADA] rounded w-full p-2 mt-1"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            type="email"
            required
          />
        </div>
        <div className="w-full">
          <p>Password</p>
          <input
            className="border border-[#DADADA] rounded w-full p-2 mt-1"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            type="password"
            required
          />
        </div>
        <button className="bg-primary text-white w-full py-2 rounded-md text-base cursor-pointer">
          Login
        </button>

        {state === "Admin" ? (
          <p className="text-xs text-gray-500 mt-2">
            Are you a Doctor?{" "}
            <span
              className="text-primary underline cursor-pointer"
              onClick={() => setState("Doctor")}
            >
              Click here
            </span>
          </p>
        ) : (
          <div className="w-full space-y-1">
            <p className="text-xs text-gray-500">
              Are you an Admin?{" "}
              <span
                className="text-primary underline cursor-pointer"
                onClick={() => setState("Admin")}
              >
                Click here
              </span>
            </p>
            <p className="text-xs text-gray-500">
              New doctor?{" "}
              <span
                className="text-primary underline cursor-pointer font-medium"
                onClick={() => setShowRegister(true)}
              >
                Sign Up here
              </span>
            </p>
          </div>
        )}
      </div>
    </form>
  );
};

export default Login;
