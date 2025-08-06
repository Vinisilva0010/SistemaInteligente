/**
 * Componente Sidebar - Menu lateral de navegação
 */

'use client';

import { usePathname, useRouter } from 'next/navigation';
import { 
  FiHome, 
  FiPackage, 
  FiTrendingUp, 
  FiBarChart2, 
  FiSettings,
  FiAlertTriangle,
  FiBox,
  FiRefreshCw
} from 'react-icons/fi';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: FiHome,
    href: '/',
    description: 'Visão geral do sistema'
  },
  {
    id: 'produtos',
    label: 'Produtos',
    icon: FiPackage,
    href: '/produtos',
    description: 'Cadastro e gerenciamento'
  },
  {
    id: 'movimentacoes',
    label: 'Movimentações',
    icon: FiRefreshCw,
    href: '/movimentacoes',
    description: 'Entradas e saídas'
  },
  {
    id: 'estoque',
    label: 'Controle de Estoque',
    icon: FiBox,
    href: '/estoque',
    description: 'Status atual dos produtos'
  },
  {
    id: 'relatorios',
    label: 'Relatórios',
    icon: FiBarChart2,
    href: '/relatorios',
    description: 'Gráficos e análises'
  },
  {
    id: 'alertas',
    label: 'Alertas',
    icon: FiAlertTriangle,
    href: '/alertas',
    description: 'Produtos em falta'
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleNavigate = (href: string) => {
    router.push(href);
    onClose(); // Fecha o sidebar no mobile após navegação
  };

  return (
    <>
      {/* Overlay para mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 
          transform transition-transform duration-300 ease-in-out lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Header do sidebar - apenas no mobile */}
          <div className="lg:hidden p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">📦</span>
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Controle de Estoque</h2>
                <p className="text-xs text-gray-500">Sistema para empresas</p>
              </div>
            </div>
          </div>

          {/* Menu de navegação */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Menu Principal
              </h3>
              
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.href)}
                    className={`
                      w-full flex items-center px-3 py-3 rounded-lg text-left transition-all duration-200 group
                      ${isActive 
                        ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-600' 
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }
                    `}
                  >
                    <Icon 
                      size={20} 
                      className={`mr-3 ${isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600'}`} 
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.label}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Footer do sidebar */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => handleNavigate('/configuracoes')}
              className="w-full flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <FiSettings size={18} className="mr-3 text-gray-400" />
              <span className="text-sm font-medium">Configurações</span>
            </button>
            
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 font-medium">Sistema Local</p>
              <p className="text-xs text-gray-500 mt-1">
                Dados salvos no navegador
              </p>
              <p className="text-xs text-gray-500">
                Versão 1.0.0
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}