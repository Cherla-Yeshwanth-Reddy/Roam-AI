import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-900 via-purple-900 to-indigo-900 text-white p-6">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-10 max-w-md text-center shadow-2xl">
            <div className="text-6xl mb-6">⚠️</div>
            <h1 className="text-3xl font-black mb-4">Oops! Something went wrong</h1>
            <p className="text-white/80 mb-6 leading-relaxed">
              We encountered an unexpected error. Don't worry, your data is safe.
            </p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-white text-purple-900 px-8 py-3 rounded-xl font-bold hover:bg-purple-100 transition-all shadow-lg"
            >
              Return to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
