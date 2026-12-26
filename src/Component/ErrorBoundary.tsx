import { AlertTriangle, RefreshCcw } from "lucide-react";
import  { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-premium p-10 text-center border border-slate-100">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>

            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-2">
              Something went wrong
            </h2>
            <p className="text-slate-500 text-sm mb-8 leading-relaxed">
              An unexpected error occurred in the application. We've been
              notified and are looking into it.
            </p>

            <button
              onClick={this.handleReset}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-2xl font-bold transition-all active:scale-95 shadow-lg shadow-slate-200"
            >
              <RefreshCcw size={18} />
              Return to Dashboard
            </button>

           
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
