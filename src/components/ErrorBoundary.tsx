import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let message = 'Terjadi gangguan saat memuat data.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error) message = parsed.error;
    } catch {
      if (error.message) message = error.message;
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('SuroGuide ErrorBoundary:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-[100dvh] bg-[#DFF9DC] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-white p-6 shadow-xl border border-[#1F8A1C]/20 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FEE2E2] text-[#D91B24] flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="font-display text-[19px] font-extrabold text-[#0F1F12]">
            Oops, ada kendala koneksi
          </h2>
          <p className="text-[13px] text-[#4C6250] leading-relaxed">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] px-5 rounded-xl bg-[#1F8A1C] text-white font-bold text-[13.5px] inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Muat Ulang Halaman
          </button>
        </div>
      </div>
    );
  }
}
