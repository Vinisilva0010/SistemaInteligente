/**
 * Componente Header - Cabeçalho principal do sistema
 */

'use client';

import { useState } from 'react';
import { FiMenu, FiX, FiBell, FiSettings, FiUser } from 'react-icons/fi';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export default function Header({ onToggleSidebar, sidebarOpen }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Logo e Menu */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 lg:hidden"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">📦</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Controle de Estoque
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Sistema completo para empresas
              </p>
            </div>
          </div>
        </div>

        {/* Ações do usuário */}
        <div className="flex items-center space-x-2">
          {/* Notificações */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 relative"
              aria-label="Notificações"
            >
              <FiBell size={20} />
              {/* Badge de notificações */}
              <span className="absolute -top-1 -right-1 bg-danger-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </button>

            {/* Dropdown de notificações */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="text-sm font-medium text-gray-900">Notificações</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  <div className="p-3 hover:bg-gray-50 border-b border-gray-100">
                    <p className="text-sm text-gray-900">
                      5 produtos com estoque baixo
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Há 2 horas</p>
                  </div>
                  <div className="p-3 hover:bg-gray-50 border-b border-gray-100">
                    <p className="text-sm text-gray-900">
                      Produto "Caneta Azul" em falta
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Há 4 horas</p>
                  </div>
                  <div className="p-3 hover:bg-gray-50">
                    <p className="text-sm text-gray-900">
                      Nova movimentação registrada
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Há 6 horas</p>
                  </div>
                </div>
                <div className="p-3 border-t border-gray-200">
                  <button className="text-primary-600 text-sm hover:text-primary-700">
                    Ver todas as notificações
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Configurações */}
          <button
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Configurações"
          >
            <FiSettings size={20} />
          </button>

          {/* Menu do usuário */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <FiUser size={16} />
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:block">
                Usuário
              </span>
            </button>

            {/* Dropdown do usuário */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                <div className="p-3 border-b border-gray-200">
                  <p className="text-sm font-medium text-gray-900">Sistema Local</p>
                  <p className="text-xs text-gray-500">Dados no navegador</p>
                </div>
                <div className="py-1">
                  <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <FiSettings size={16} className="mr-2" />
                    Configurações
                  </button>
                  <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Sobre o Sistema
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}