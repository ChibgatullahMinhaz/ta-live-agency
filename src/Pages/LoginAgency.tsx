import { useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../provider/useAuth";
import type { IUser } from "../types/auth.types";

interface LoginForm {
  agencyId: string;
  password: string;
}

interface LoginResponse {
  data?: {
    user: IUser;
    accessToken: string;
  };
  user?: IUser;
  accessToken?: string;
}

export default function LoginAgency() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  const [form, setForm] = useState<LoginForm>({
    agencyId: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post<LoginResponse>(
        `${import.meta.env.VITE_BASE_URL}/auth/login/agency`,
        form,
        {
          withCredentials: true,
        },
      );

      if (res.data) {
        const userData = res.data.data?.user || res.data.user;
        const accessToken = res.data.data?.accessToken || res.data.accessToken;

        if (userData && accessToken) {
          setAuth(userData, accessToken);
          toast.success(`Welcome back! Agency ${form.agencyId} logged in.`);
          setTimeout(() => {
            navigate("/");
          }, 100);
        } else {
          toast.error("Invalid login response from server");
        }
      }
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Authentication failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-slate-200/50 blur-3xl"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-slate-200/50 blur-3xl"></div>
      </div>

      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-10 space-y-8 border border-slate-100 relative z-10">
        {/* Header / Logo Section */}
        <div className="text-center space-y-2">
          <img
            src={`${import.meta.env.BASE_URL}talivelogo.jpeg`}
            alt="TA Live logo"
            width={64}
            height={64}
            className="inline-block w-16 h-16 rounded-2xl object-contain mb-4 shadow-lg"
          />
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            TA Live Agency Portal
          </h2>
          <p className="text-slate-500 text-sm">
            Enter your credentials to access your dashboard
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* AGENCY ID */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 ml-1">
              Agency ID
            </label>
            <input
              name="agencyId"
              type="text"
              required
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:outline-none transition-all duration-200 text-slate-800 placeholder:text-slate-400"
              placeholder="e.g. AG12345"
              value={form.agencyId}
              onChange={handleChange}
            />
          </div>

          {/* PASSWORD */}
          <div className="space-y-1.5 relative">
            <div className="flex justify-between items-center ml-1">
              <label className="text-sm font-semibold text-slate-700">
                Password
              </label>
            </div>

            <div className="relative">
              <input
                name="password"
                required
                type={showPassword ? "text" : "password"}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:outline-none transition-all duration-200 text-slate-800 placeholder:text-slate-400 pr-12"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer hover:text-slate-900 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-2xl text-base font-bold shadow-[0_10px_20px_rgba(0,0,0,0.1)] hover:shadow-[0_15px_25px_rgba(0,0,0,0.15)] active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Authenticating...
              </span>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer link */}
        <p className="text-center text-slate-500 text-sm pt-4">
          Having trouble logging in? <br />
          <span className="text-slate-900 font-bold cursor-pointer hover:underline">
            Contact Support
          </span>
        </p>
      </div>
    </div>
  );
}
