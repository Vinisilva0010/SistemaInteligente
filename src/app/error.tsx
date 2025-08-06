/**
 * Página de erro global
 */

'use client';

import { useEffect } from 'react';
import { FiAlertTriangle, FiRefreshCw, FiHome } from 'react-icons/fi';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Erro na aplicação:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiAlertTriangle className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Ops! Algo deu errado
          </h1>
          <p className="text-gray-600 mb-4">
            Ocorreu um erro inesperado. Tente novamente ou volte ao início.
          </p>
          {process.env.NODE_ENV === 'development' && (
            <details className="text-left bg-gray-100 p-4 rounded-lg mb-4">
              <summary className="cursor-pointer font-medium text-gray-800 mb-2">
                Detalhes do erro (desenvolvimento)
              </summary>
              <pre className="text-xs text-gray-600 overflow-auto">
                {error.message}
              </pre>
            </details>
          )}
        </div>

        <div className="space-y-4">
          <button 
            onClick={reset}
            className="btn-primary inline-flex items-center"
          >
            <FiRefreshCw className="w-4 h-4 mr-2" />
            Tentar Novamente
          </button>
          
          <div>
            <a 
              href="/"
              className="btn-secondary inline-flex items-center"
            >
              <FiHome className="w-4 h-4 mr-2" />
              Voltar ao Início
            </a>
          </div>
        </div>

        <div className="mt-8 text-sm text-gray-500">
          <p>Se o problema persistir, recarregue a página ou limpe o cache do navegador.</p>
        </div>
      </div>
    </div>
  );
}