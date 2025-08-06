/**
 * Lista de produtos com filtros e ações
 */

'use client';

import { useState, useMemo } from 'react';
import { Produto, FiltrosProduto, StatusEstoque } from '@/types';
import { formatarMoeda, formatarNumero } from '@/utils/formatters';
import { 
  FiEdit2, 
  FiTrash2, 
  FiSearch, 
  FiFilter,
  FiGrid,
  FiList,
  FiAlertTriangle,
  FiCheckCircle
} from 'react-icons/fi';

interface ProductListProps {
  produtos: Produto[];
  onEdit: (produto: Produto) => void;
  onDelete: (id: string) => void;
  filtros: FiltrosProduto;
  onFiltrosChange: (filtros: FiltrosProduto) => void;
  determinarStatusEstoque: (produto: Produto) => StatusEstoque;
}

type ViewMode = 'table' | 'grid';

export default function ProductList({ 
  produtos, 
  onEdit, 
  onDelete, 
  filtros,
  onFiltrosChange,
  determinarStatusEstoque
}: ProductListProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [showFilters, setShowFilters] = useState(false);

  // Obter categorias únicas
  const categorias = useMemo(() => {
    const categoriasSet = new Set(produtos.map(p => p.categoria));
    return Array.from(categoriasSet).sort();
  }, [produtos]);

  const handleFiltroChange = (campo: keyof FiltrosProduto, valor: any) => {
    onFiltrosChange({ ...filtros, [campo]: valor });
  };

  const StatusBadge = ({ status }: { status: StatusEstoque }) => {
    const configs = {
      [StatusEstoque.NORMAL]: { 
        className: 'status-badge status-normal', 
        icon: FiCheckCircle, 
        label: 'Normal' 
      },
      [StatusEstoque.BAIXO]: { 
        className: 'status-badge status-baixo', 
        icon: FiAlertTriangle, 
        label: 'Baixo' 
      },
      [StatusEstoque.CRITICO]: { 
        className: 'status-badge status-critico', 
        icon: FiAlertTriangle, 
        label: 'Crítico' 
      },
      [StatusEstoque.ZERADO]: { 
        className: 'status-badge status-zerado', 
        icon: FiAlertTriangle, 
        label: 'Zerado' 
      },
    };

    const config = configs[status];
    const Icon = config.icon;

    return (
      <span className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const ProductCard = ({ produto }: { produto: Produto }) => {
    const status = determinarStatusEstoque(produto);
    
    return (
      <div className="card hover:shadow-lg transition-shadow duration-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-medium text-gray-900 truncate">
              {produto.nome}
            </h3>
            <p className="text-sm text-gray-500">Código: {produto.codigo}</p>
            <p className="text-sm text-gray-500">Categoria: {produto.categoria}</p>
          </div>
          <StatusBadge status={status} />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-500">Estoque Atual</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatarNumero(produto.estoqueAtual)} {produto.unidade}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Preço de Venda</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatarMoeda(produto.precoVenda)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="text-xs text-gray-500">
            Mín: {formatarNumero(produto.estoqueMinimo)} {produto.unidade}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => onEdit(produto)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Editar produto"
            >
              <FiEdit2 size={16} />
            </button>
            <button
              onClick={() => {
                if (window.confirm('Tem certeza que deseja excluir este produto?')) {
                  onDelete(produto.id);
                }
              }}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Excluir produto"
            >
              <FiTrash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Barra de ferramentas */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        {/* Busca */}
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por nome ou código..."
            className="input-field pl-10"
            value={filtros.nome || ''}
            onChange={(e) => handleFiltroChange('nome', e.target.value)}
          />
        </div>

        {/* Controles */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center ${showFilters ? 'bg-gray-300' : ''}`}
          >
            <FiFilter className="w-4 h-4 mr-2" />
            Filtros
          </button>

          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded ${viewMode === 'table' ? 'bg-white shadow-sm' : ''}`}
              title="Visualização em tabela"
            >
              <FiList size={18} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
              title="Visualização em grade"
            >
              <FiGrid size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Filtros avançados */}
      {showFilters && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Filtros Avançados</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoria
              </label>
              <select
                className="input-field"
                value={filtros.categoria || ''}
                onChange={(e) => handleFiltroChange('categoria', e.target.value)}
              >
                <option value="">Todas as categorias</option>
                {categorias.map(categoria => (
                  <option key={categoria} value={categoria}>{categoria}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status do Estoque
              </label>
              <select
                className="input-field"
                value={filtros.status || ''}
                onChange={(e) => handleFiltroChange('status', e.target.value as StatusEstoque)}
              >
                <option value="">Todos os status</option>
                <option value={StatusEstoque.NORMAL}>Normal</option>
                <option value={StatusEstoque.BAIXO}>Baixo</option>
                <option value={StatusEstoque.CRITICO}>Crítico</option>
                <option value={StatusEstoque.ZERADO}>Zerado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </label>
              <div className="flex space-x-2">
                <select
                  className="input-field flex-1"
                  value={filtros.ordenarPor || ''}
                  onChange={(e) => handleFiltroChange('ordenarPor', e.target.value)}
                >
                  <option value="">Padrão</option>
                  <option value="nome">Nome</option>
                  <option value="codigo">Código</option>
                  <option value="categoria">Categoria</option>
                  <option value="estoque">Estoque</option>
                  <option value="precoVenda">Preço</option>
                </select>
                <select
                  className="input-field w-24"
                  value={filtros.ordem || 'asc'}
                  onChange={(e) => handleFiltroChange('ordem', e.target.value)}
                >
                  <option value="asc">A-Z</option>
                  <option value="desc">Z-A</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lista de produtos */}
      {produtos.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiSearch className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum produto encontrado
          </h3>
          <p className="text-gray-500">
            Tente ajustar os filtros ou cadastre um novo produto.
          </p>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {produtos.map(produto => (
                <ProductCard key={produto.id} produto={produto} />
              ))}
            </div>
          ) : (
            <div className="table-container">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="table-header">Produto</th>
                    <th className="table-header">Categoria</th>
                    <th className="table-header">Estoque</th>
                    <th className="table-header">Preços</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {produtos.map(produto => {
                    const status = determinarStatusEstoque(produto);
                    return (
                      <tr key={produto.id} className="hover:bg-gray-50">
                        <td className="table-cell">
                          <div>
                            <p className="font-medium text-gray-900">{produto.nome}</p>
                            <p className="text-sm text-gray-500">{produto.codigo}</p>
                          </div>
                        </td>
                        <td className="table-cell">
                          <span className="text-sm text-gray-900">{produto.categoria}</span>
                        </td>
                        <td className="table-cell">
                          <div>
                            <p className="text-sm text-gray-900">
                              {formatarNumero(produto.estoqueAtual)} {produto.unidade}
                            </p>
                            <p className="text-xs text-gray-500">
                              Mín: {formatarNumero(produto.estoqueMinimo)}
                            </p>
                          </div>
                        </td>
                        <td className="table-cell">
                          <div>
                            <p className="text-sm text-gray-900">
                              Venda: {formatarMoeda(produto.precoVenda)}
                            </p>
                            <p className="text-xs text-gray-500">
                              Compra: {formatarMoeda(produto.precoCompra)}
                            </p>
                          </div>
                        </td>
                        <td className="table-cell">
                          <StatusBadge status={status} />
                        </td>
                        <td className="table-cell">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => onEdit(produto)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Editar"
                            >
                              <FiEdit2 size={16} />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm('Tem certeza que deseja excluir este produto?')) {
                                  onDelete(produto.id);
                                }
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Excluir"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          
          <div className="text-center text-sm text-gray-500">
            Mostrando {produtos.length} produto{produtos.length !== 1 ? 's' : ''}
          </div>
        </>
      )}
    </div>
  );
}