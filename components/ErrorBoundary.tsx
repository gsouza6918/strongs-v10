import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado ao renderizar a interface.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-strongs-darker flex items-center justify-center p-6">
          <div className="bg-strongs-surface border border-white/10 rounded-2xl p-8 max-w-md w-full text-center space-y-5">
            <div className="w-14 h-14 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
              <AlertTriangle size={28} />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold text-white tracking-wide">
                Algo saiu do esperado
              </h1>
              <p className="text-sm text-slate-400 mt-2">
                Ocorreu uma falha temporária ao exibir esta tela. Seus dados continuam seguros.
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="w-full inline-flex items-center justify-center gap-2 bg-strongs-gold hover:bg-strongs-accent text-strongs-darker font-semibold py-2.5 px-5 rounded-lg transition-colors"
            >
              <RefreshCw size={16} />
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
