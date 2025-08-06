/**
 * Página de controle de estoque - Visão consolidada
 */

'use client';

import { useState, useMemo } from 'react';
import { useProdutos } from '@/hooks/useProdutos';
import { useMovimentacoes } from '@/hooks/useMovimentacoes';
import { Produto, StatusEstoque, FiltrosProduto } from '@/types';
import { formatarMoeda, formatarNumero, formatarData } from '@/utils/formatters';
import { 
  FiPackage, 
  FiTrendingUp, 
  FiAlertTriangle, 
  FiSearch,
  FiFilter,
  FiEye,
  FiPlus,
  FiMinus,
  FiRefreshCw
} from 'react-icons/fi';

export default function EstoquePage() {
  const { 
    produtos, 
    estatisticas, 
    determinarStatusEstoque,
    filtrarProdutos
  } = useProdutos();
  
  const { obterMovimentacoesPorProduto } = useMovimentacoes();
  
  const [filtros, setFiltros] = useState<FiltrosProduto>({
    ordenarPor: 'nome',
    ordem: 'asc'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);

  // Produtos filtrados
  const produtosFiltrados = filtrarProdutos(filtros);

  // Enriquecer produtos com informações adicionais
  const produtosEnriquecidos = useMemo(() => {
    return produtosFiltrados.map(produto => {
      const status = determinarStatusEstoque(produto);
      const movimentacoes = obterMovimentacoesPorProduto(produto.id);
      const ultimaMovimentacao = movimentacoes[0];
      const valorEstoque = produto.estoqueAtual * produto.precoCompra;
      const giro = movimentacoes.length; // Simplificado - poderia ser mais sofisticado

      return {
        ...produto,
        status,
        ultimaMovimentacao,
        valorEstoque,
        giro,
        movimentacoes: movimentacoes.slice(0, 5) // Últimas 5 movimentações
      };
    });
  }, [produtosFiltrados, determinarStatusEstoque, obterMovimentacoesPorProduto]);

  // Estatísticas por status
  const estatisticasPorStatus = useMemo(() => {
    const contadores = {
      [StatusEstoque.NORMAL]: 0,
      [StatusEstoque.BAIXO]: 0,
      [StatusEstoque.CRITICO]: 0,
      [StatusEstoque.ZERADO]: 0
    };

    produtosEnriquecidos.forEach(produto => {
      contadores[produto.status]++;
    });

    return contadores;
  }, [produtosEnriquecidos]);

  const handleFiltroChange = (campo: keyof FiltrosProduto, valor: any) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }));
  };

  const StatusBadge = ({ status }: { status: StatusEstoque }) => {
    const configs = {
      [StatusEstoque.NORMAL]: { 
        className: 'status-badge status-normal', 
        icon: '✓', 
        label: 'Normal' 
      },
      [StatusEstoque.BAIXO]: { 
        className: 'status-badge status-baixo', 
        icon: '⚠', 
        label: 'Baixo' 
      },
      [StatusEstoque.CRITICO]: { 
        className: 'status-badge status-critico', 
        icon: '⚠', 
        label: 'Crítico' 
      },
      [StatusEstoque.ZERADO]: { 
        className: 'status-badge status-zerado', 
        icon: '❌', 
        label: 'Zerado' 
      },
    };

    const config = configs[status];

    return (
      <span className={config.className}>
        <span className="mr-1">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  const ProgressBar = ({ atual, minimo, maximo }: { atual: number; minimo: number; maximo?: number }) => {
    const max = maximo || minimo * 3; // Se não especificado, assume 3x o mínimo como máximo
    const percentage = Math.min((atual / max) * 100, 100);
    const isLow = atual <= minimo;
    const isCritical = atual <= minimo * 0.5;

    return (
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all duration-300 ${
            isCritical ? 'bg-red-500' : 
            isLow ? 'bg-yellow-500' : 
            'bg-green-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Controle de Estoque</h1>
          <p className="text-gray-600 mt-1">
            Visão consolidada dos níveis de estoque
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary flex items-center"
            title="Atualizar dados"
          >
            <FiRefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </button>
        </div>
      </div>

      {/* Dashboard de status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center bg-green-50 border-green-200">
          <FiPackage className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-green-600">{estatisticasPorStatus[StatusEstoque.NORMAL]}</p>
          <p className="text-sm text-green-700">Estoque Normal</p>
        </div>
        
        <div className="card text-center bg-yellow-50 border-yellow-200">
          <FiAlertTriangle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-yellow-600">{estatisticasPorStatus[StatusEstoque.BAIXO]}</p>
          <p className="text-sm text-yellow-700">Estoque Baixo</p>
        </div>
        
        <div className="card text-center bg-red-50 border-red-200">
          <FiAlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-red-600">{estatisticasPorStatus[StatusEstoque.CRITICO]}</p>
          <p className="text-sm text-red-700">Estoque Crítico</p>
        </div>
        
        <div className="card text-center bg-gray-50 border-gray-200">
          <FiMinus className="w-8 h-8 text-gray-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-600">{estatisticasPorStatus[StatusEstoque.ZERADO]}</p>
          <p className="text-sm text-gray-700">Estoque Zerado</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar produtos..."
            className="input-field pl-10"
            value={filtros.nome || ''}
            onChange={(e) => handleFiltroChange('nome', e.target.value)}
          />
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center ${showFilters ? 'bg-gray-300' : ''}`}
          >
            <FiFilter className="w-4 h-4 mr-2" />
            Filtros
          </button>
        </div>
      </div>

      {/* Filtros avançados */}
      {showFilters && (
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                className="input-field"
                value={filtros.status || ''}
                onChange={(e) => handleFiltroChange('status', e.target.value as StatusEstoque)}
              >
                <option value="">Todos</option>
                <option value={StatusEstoque.NORMAL}>Normal</option>
                <option value={StatusEstoque.BAIXO}>Baixo</option>
                <option value={StatusEstoque.CRITICO}>Crítico</option>
                <option value={StatusEstoque.ZERADO}>Zerado</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoria
              </label>
              <select
                className="input-field"
                value={filtros.categoria || ''}
                onChange={(e) => handleFiltroChange('categoria', e.target.value)}
              >
                <option value="">Todas</option>
                {estatisticas.categorias.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </label>
              <select
                className="input-field"
                value={filtros.ordenarPor || ''}
                onChange={(e) => handleFiltroChange('ordenarPor', e.target.value)}
              >
                <option value="nome">Nome</option>
                <option value="codigo">Código</option>
                <option value="categoria">Categoria</option>
                <option value="estoque">Estoque</option>
                <option value="precoVenda">Preço</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordem
              </label>
              <select
                className="input-field"
                value={filtros.ordem || 'asc'}
                onChange={(e) => handleFiltroChange('ordem', e.target.value)}
              >
                <option value="asc">Crescente</option>
                <option value="desc">Decrescente</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Lista de produtos */}
      {produtosEnriquecidos.length === 0 ? (
        <div className="text-center py-12">
          <FiPackage className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum produto encontrado
          </h3>
          <p className="text-gray-500">
            Ajuste os filtros ou cadastre novos produtos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {produtosEnriquecidos.map(produto => (
            <div key={produto.id} className="card hover:shadow-lg transition-shadow">
              {/* Header do card */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {produto.nome}
                  </h3>
                  <p className="text-sm text-gray-500">{produto.codigo} • {produto.categoria}</p>
                </div>
                <StatusBadge status={produto.status} />
              </div>

              {/* Informações do estoque */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Estoque Atual</span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatarNumero(produto.estoqueAtual)} {produto.unidade}
                    </span>
                  </div>
                  <ProgressBar 
                    atual={produto.estoqueAtual} 
                    minimo={produto.estoqueMinimo}
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Mín: {produto.estoqueMinimo}</span>
                    <span>Atual: {produto.estoqueAtual}</span>
                  </div>
                </div>

                {/* Valor e preços */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Valor Estoque</p>
                    <p className="font-semibold text-gray-900">
                      {formatarMoeda(produto.valorEstoque)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Preço Venda</p>
                    <p className="font-semibold text-gray-900">
                      {formatarMoeda(produto.precoVenda)}
                    </p>
                  </div>
                </div>

                {/* Última movimentação */}
                {produto.ultimaMovimentacao && (
                  <div className="pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">Última movimentação:</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-1 rounded ${
                        produto.ultimaMovimentacao.tipo === 'ENTRADA' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {produto.ultimaMovimentacao.tipo === 'ENTRADA' ? 'Entrada' : 'Saída'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatarData(produto.ultimaMovimentacao.data)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Ações */}
                <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    Giro: {produto.giro} mov.
                  </div>
                  <button
                    onClick={() => setProdutoSelecionado(produto)}
                    className="btn-primary text-xs px-3 py-1 flex items-center"
                  >
                    <FiEye className="w-3 h-3 mr-1" />
                    Detalhes
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de detalhes do produto */}
      {produtoSelecionado && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setProdutoSelecionado(null)} />
            
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Detalhes do Produto
                  </h2>
                  <button
                    onClick={() => setProdutoSelecionado(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Informações básicas */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">Informações Básicas</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Nome:</span>
                          <span className="font-medium">{produtoSelecionado.nome}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Código:</span>
                          <span className="font-medium">{produtoSelecionado.codigo}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Categoria:</span>
                          <span className="font-medium">{produtoSelecionado.categoria}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Unidade:</span>
                          <span className="font-medium">{produtoSelecionado.unidade}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium text-gray-900 mb-3">Estoque</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Atual:</span>
                          <span className="font-medium">{formatarNumero(produtoSelecionado.estoqueAtual)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Mínimo:</span>
                          <span className="font-medium">{formatarNumero(produtoSelecionado.estoqueMinimo)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Status:</span>
                          <StatusBadge status={determinarStatusEstoque(produtoSelecionado)} />
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Valor Total:</span>
                          <span className="font-medium">{formatarMoeda(produtoSelecionado.estoqueAtual * produtoSelecionado.precoCompra)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Últimas movimentações */}
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Últimas Movimentações</h3>
                    {(() => {
                      const movimentacoes = obterMovimentacoesPorProduto(produtoSelecionado.id).slice(0, 5);
                      return movimentacoes.length > 0 ? (
                        <div className="space-y-2">
                          {movimentacoes.map(mov => (
                          <div key={mov.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded">
                            <div className="flex items-center">
                              {mov.tipo === 'ENTRADA' ? (
                                <FiPlus className="w-4 h-4 text-green-600 mr-2" />
                              ) : (
                                <FiMinus className="w-4 h-4 text-red-600 mr-2" />
                              )}
                              <span className="text-sm">{mov.subTipo}</span>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium">
                                {formatarNumero(mov.quantidade)} {produtoSelecionado.unidade}
                              </div>
                              <div className="text-xs text-gray-500">
                                {formatarData(mov.data)}
                              </div>
                            </div>
                          </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-sm">Nenhuma movimentação registrada</p>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}