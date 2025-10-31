import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by ErrorBoundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });

    // You can also log to an error reporting service here
    // logErrorToService(error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          padding: '2rem'
        }}>
          <div style={{
            maxWidth: '600px',
            background: 'rgba(30, 41, 59, 0.9)',
            borderRadius: '20px',
            padding: '2.5rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1.5rem',
              color: '#fbbf24'
            }}>
              <AlertTriangle size={40} />
              <h1 style={{
                fontSize: '1.75rem',
                fontWeight: '700',
                color: '#e2e8f0',
                margin: 0
              }}>
                Algo deu errado
              </h1>
            </div>

            <p style={{
              color: '#94a3b8',
              marginBottom: '1.5rem',
              lineHeight: '1.6',
              fontSize: '1rem'
            }}>
              O Sr. BB encontrou um erro inesperado. Você pode tentar recarregar a página ou continuar de onde parou.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details style={{
                marginBottom: '1.5rem',
                background: 'rgba(15, 23, 42, 0.5)',
                padding: '1rem',
                borderRadius: '10px',
                fontSize: '0.875rem',
                color: '#cbd5e1'
              }}>
                <summary style={{
                  cursor: 'pointer',
                  fontWeight: '600',
                  marginBottom: '0.5rem',
                  color: '#f87171'
                }}>
                  Detalhes do erro (somente desenvolvimento)
                </summary>
                <pre style={{
                  overflowX: 'auto',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  margin: '0.5rem 0 0 0',
                  fontSize: '0.75rem',
                  fontFamily: 'monospace'
                }}>
                  {this.state.error.toString()}
                  {this.state.errorInfo && `\n\n${this.state.errorInfo.componentStack}`}
                </pre>
              </details>
            )}

            <div style={{
              display: 'flex',
              gap: '1rem',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={this.handleReload}
                style={{
                  flex: '1',
                  minWidth: '200px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  padding: '0.875rem 1.5rem',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
                  color: '#f8fafc',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  boxShadow: '0 10px 25px -10px rgba(99, 102, 241, 0.5)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 15px 30px -10px rgba(99, 102, 241, 0.6)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 10px 25px -10px rgba(99, 102, 241, 0.5)';
                }}
              >
                <RefreshCw size={18} />
                Recarregar página
              </button>

              <button
                onClick={this.handleReset}
                style={{
                  flex: '1',
                  minWidth: '200px',
                  padding: '0.875rem 1.5rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(148, 163, 184, 0.3)',
                  background: 'transparent',
                  color: '#e2e8f0',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.2s, border-color 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(148, 163, 184, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(148, 163, 184, 0.5)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'rgba(148, 163, 184, 0.3)';
                }}
              >
                Tentar continuar
              </button>
            </div>

            <p style={{
              marginTop: '1.5rem',
              fontSize: '0.875rem',
              color: '#64748b',
              textAlign: 'center'
            }}>
              Se o problema persistir, tente limpar o cache do navegador ou entrar em contato com o suporte.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
