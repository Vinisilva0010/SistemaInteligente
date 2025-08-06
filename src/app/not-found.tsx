/**
 * Página 404 - Página não encontrada
 */

'use client';

import Link from 'next/link';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-gray-300">404</h1>
          <h2 className="text-3xl font-bold text-gray-900 mt-4 mb-2">
            Página não encontrada
          </h2>
          <p className="text-gray-600">
            A página que você está procurando não existe ou foi movida.
          </p>
        </div>

        <div className="space-y-4">
          <Link 
            href="/"
            className="btn-primary inline-flex items-center"
          >
            <FiHome className="w-4 h-4 mr-2" />
            Ir para o Dashboard
          </Link>
          
          <div>
            <button 
              onClick={() => window.history.back()}
              className="btn-secondary inline-flex items-center"
            >
              <FiArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </button>
          </div>
        </div>

        <div className="mt-8 text-sm text-gray-500">
          <p>Sistema de Controle de Estoque v1.0</p>
        </div>
      </div>
    </div>
  );
}