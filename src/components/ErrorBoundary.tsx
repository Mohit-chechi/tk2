'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  errorMessage?: string;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div style={{ padding: 24, textAlign: 'center', border: '1.5px solid var(--border)', borderRadius: 12, background: 'var(--cream)' }}>
          <p style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: 12 }}>
            ⚠️ {this.props.errorMessage || 'Something went wrong loading this section.'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="btn btn-outline"
            style={{ fontSize: 'var(--text-xs)', padding: '6px 12px' }}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
