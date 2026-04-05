import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundaryClass extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="glass-card max-w-md w-full p-8 rounded-[32px] flex flex-col items-center text-center border border-error/20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-error"></div>
            
            <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mb-6 text-error">
              <AlertTriangle className="w-10 h-10" />
            </div>
            
            <h1 className="font-headline text-2xl font-bold text-on-surface mb-3">
              Something went wrong
            </h1>
            
            <p className="text-on-surface-variant text-sm mb-8 leading-relaxed">
              We encountered an unexpected error. Our team has been notified. Please try refreshing the page.
            </p>
            
            <div className="bg-surface-container-lowest rounded-xl p-4 w-full mb-8 overflow-auto max-h-32 text-left">
              <p className="text-xs font-mono text-error/80 break-words">
                {this.state.error?.message || "Unknown error occurred"}
              </p>
            </div>

            <button
              onClick={this.handleReload}
              className="w-full bg-error text-on-error font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-error/90 transition-colors shadow-[0_0_20px_rgba(255,84,73,0.2)]"
            >
              <RefreshCcw className="w-5 h-5" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function ErrorBoundary({ children }: { children: ReactNode }) {
  return <ErrorBoundaryClass>{children}</ErrorBoundaryClass>;
}
