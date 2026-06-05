import { ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600 mb-6 shadow-sm animate-pulse">
        <ShieldAlert size={44} strokeWidth={1.8} />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        Access Denied
      </h1>

      <p className="mt-4 max-w-md text-base text-gray-500">
        You do not have the required permissions to view this page. If you believe this is an error, please contact your administrator.
      </p>

      <div className="mt-8 flex gap-4">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          Go Back
        </button>
        <button
          onClick={() => navigate("/dashboard")}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}
