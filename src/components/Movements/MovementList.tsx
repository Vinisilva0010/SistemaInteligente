/**
 * Lista de movimentações com filtros e histórico
 */

'use client';

import { useState, useMemo } from 'react';
import { 
  MovimentacaoEstoque, 
  FiltrosMovimentacao, 
  TipoMovimentacao,
  TipoEntrada,
  TipoSaida
} from '@/types';
import { formatarMoeda, formatarData, formatarNumero } from '@/utils/formatters';
import { useProdutos } from '@/hooks/useProdutos';
import { 
  FiSearch, 
  FiFilter, 
  FiArrowUp, 
  FiArrowDown,
  FiCalendar,
  FiDownload,
  FiEye
} from 'react-icons/fi';

interface MovementListProps {
  movimentacoes: MovimentacaoEstoque[];
  filtros: FiltrosMovimentacao;
  onFiltrosChange: (filtros: FiltrosMovimentacao) => void;
  onNovaMovimentacao?: (produtoId?: string) => void;
}

export default function MovementList({ 
  movimentacoes, 
  filtros, 
  onFiltrosChange,
  onNovaMovimentacao
}: MovementListProps) {
  const { produtos } = useProdutos();
  const [showFilters, setShowFilters] = useState(false);

  // Produtos únicos das movimentações para filtro
  const produtosComMovimentacao = useMemo(() => {
    const produtoIds = Array.from(new Set(movimentacoes.map(m => m.produtoId)));
    return produtoIds
      .map(id => produtos.find(p => p.id === id))
      .filter(Boolean)
      .sort((a, b) => a!.nome.localeCompare(b!.nome));
  }, [movimentacoes, produtos]);

  // Enriquecer movimentações com dados do produto
  const movimentacoesEnriquecidas = useMemo(() => {
    return movimentacoes.map(mov => ({
      ...mov,
      produto: produtos.find(p => p.id === mov.produtoId)
    })).sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  }, [movimentacoes, produtos]);

  const handleFiltroChange = (campo: keyof FiltrosMovimentacao, valor: any) => {
    onFiltrosChange({ ...filtros, [campo]: valor });
  };

  const getTipoLabel = (tipo: TipoMovimentacao, subTipo: any) => {
    const labels = {
      [TipoMovimentacao.ENTRADA]: {
        [TipoEntrada.COMPRA]: 'Compra',
        [TipoEntrada.DEVOLUCAO]: 'Devolução',
        [TipoEntrada.AJUSTE_POSITIVO]: 'Ajuste +'
      },
      [TipoMovimentacao.SAIDA]: {
        [TipoSaida.VENDA]: 'Venda',
        [TipoSaida.PERDA]: 'Perda',
        [TipoSaida.USO_INTERNO]: 'Uso Interno',
        [TipoSaida.AJUSTE_NEGATIVO]: 'Ajuste -'
      }
    };

    return (labels as any)[tipo]?.[subTipo] || subTipo;
  };

  const MovementIcon = ({ tipo }: { tipo: TipoMovimentacao }) => {
    return tipo === TipoMovimentacao.ENTRADA ? (
      <FiArrowUp className="w-4 h-4 text-green-600" />
    ) : (
      <FiArrowDown className="w-4 h-4 text-red-600" />
    );
  };

  const exportarRelatorio = () => {
    const dadosExport = movimentacoesEnriquecidas.map(mov => ({
      data: formatarData(mov.data, 'longa'),
      produto: mov.produto?.nome || 'Produto não encontrado',
      codigo: mov.produto?.codigo || '',
      tipo: mov.tipo,
      subTipo: getTipoLabel(mov.tipo, mov.subTipo),
      quantidade: mov.quantidade,
      unidade: mov.produto?.unidade || '',
      valorUnitario: mov.valorUnitario || 0,
      valorTotal: mov.valorTotal || 0,
      estoqueAnterior: mov.estoqueAnterior,
      estoqueAtual: mov.estoqueAtual,
      observacao: mov.observacao || ''
    }));

    const csvContent = [
      // Cabeçalho
      'Data,Produto,Código,Tipo,Subtipo,Quantidade,Unidade,Valor Unitário,Valor Total,Estoque Anterior,Estoque Atual,Observação',
      // Dados
      ...dadosExport.map(row => 
        Object.values(row).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `movimentacoes-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Barra de ferramentas */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        {/* Busca por produto */}
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por produto..."
            className="input-field pl-10"
            value={filtros.produtoId ? produtos.find(p => p.id === filtros.produtoId)?.nome || '' : ''}
            onChange={(e) => {
              const produto = produtos.find(p => 
                p.nome.toLowerCase().includes(e.target.value.toLowerCase())
              );
              handleFiltroChange('produtoId', produto?.id || '');
            }}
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
          
          <button
            onClick={exportarRelatorio}
            className="btn-secondary flex items-center"
            title="Exportar relatório"
          >
            <FiDownload className="w-4 h-4 mr-2" />
            Exportar
          </button>
        </div>
      </div>

      {/* Filtros avançados */}
      {showFilters && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Filtros Avançados</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Produto
              </label>
              <select
                className="input-field"
                value={filtros.produtoId || ''}
                onChange={(e) => handleFiltroChange('produtoId', e.target.value)}
              >
                <option value="">Todos os produtos</option>
                {produtosComMovimentacao.map(produto => (
                  <option key={produto!.id} value={produto!.id}>
                    {produto!.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo
              </label>
              <select
                className="input-field"
                value={filtros.tipo || ''}
                onChange={(e) => handleFiltroChange('tipo', e.target.value as TipoMovimentacao)}
              >
                <option value="">Todos os tipos</option>
                <option value={TipoMovimentacao.ENTRADA}>Entrada</option>
                <option value={TipoMovimentacao.SAIDA}>Saída</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data Início
              </label>
              <input
                type="date"
                className="input-field"
                value={filtros.dataInicio || ''}
                onChange={(e) => handleFiltroChange('dataInicio', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data Fim
              </label>
              <input
                type="date"
                className="input-field"
                value={filtros.dataFim || ''}
                onChange={(e) => handleFiltroChange('dataFim', e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end space-x-2">
            <button
              onClick={() => onFiltrosChange({})}
              className="btn-secondary text-sm"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      )}

      {/* Resumo */}
      {movimentacoesEnriquecidas.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card text-center">
            <p className="text-2xl font-bold text-green-600">
              {movimentacoesEnriquecidas.filter(m => m.tipo === TipoMovimentacao.ENTRADA).length}
            </p>
            <p className="text-sm text-gray-600">Entradas</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-red-600">
              {movimentacoesEnriquecidas.filter(m => m.tipo === TipoMovimentacao.SAIDA).length}
            </p>
            <p className="text-sm text-gray-600">Saídas</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-blue-600">{movimentacoesEnriquecidas.length}</p>
            <p className="text-sm text-gray-600">Total</p>
          </div>
        </div>
      )}

      {/* Lista de movimentações */}
      {movimentacoesEnriquecidas.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCalendar className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhuma movimentação encontrada
          </h3>
          <p className="text-gray-500">
            Registre movimentações de entrada e saída para acompanhar seu estoque.
          </p>
          {onNovaMovimentacao && (
            <button
              onClick={() => onNovaMovimentacao()}
              className="btn-primary mt-4"
            >
              Registrar Primeira Movimentação
            </button>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Data</th>
                <th className="table-header">Produto</th>
                <th className="table-header">Tipo</th>
                <th className="table-header">Quantidade</th>
                <th className="table-header">Valor</th>
                <th className="table-header">Estoque</th>
                <th className="table-header">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {movimentacoesEnriquecidas.map(movimentacao => (
                <tr key={movimentacao.id} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div>
                      <p className="text-sm text-gray-900">
                        {formatarData(movimentacao.data)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(movimentacao.data).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </td>
                  
                  <td className="table-cell">
                    <div>
                      <p className="font-medium text-gray-900">
                        {movimentacao.produto?.nome || 'Produto não encontrado'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {movimentacao.produto?.codigo}
                      </p>
                    </div>
                  </td>
                  
                  <td className="table-cell">
                    <div className="flex items-center">
                      <MovementIcon tipo={movimentacao.tipo} />
                      <div className="ml-2">
                        <p className={`text-sm font-medium ${
                          movimentacao.tipo === TipoMovimentacao.ENTRADA 
                            ? 'text-green-600' 
                            : 'text-red-600'
                        }`}>
                          {getTipoLabel(movimentacao.tipo, movimentacao.subTipo)}
                        </p>
                      </div>
                    </div>
                  </td>
                  
                  <td className="table-cell">
                    <p className="text-sm text-gray-900">
                      {formatarNumero(movimentacao.quantidade)} {movimentacao.produto?.unidade}
                    </p>
                  </td>
                  
                  <td className="table-cell">
                    <div>
                      {movimentacao.valorUnitario && (
                        <p className="text-sm text-gray-900">
                          {formatarMoeda(movimentacao.valorUnitario)}
                        </p>
                      )}
                      {movimentacao.valorTotal && (
                        <p className="text-xs text-gray-500">
                          Total: {formatarMoeda(movimentacao.valorTotal)}
                        </p>
                      )}
                    </div>
                  </td>
                  
                  <td className="table-cell">
                    <div>
                      <p className="text-sm text-gray-900">
                        {formatarNumero(movimentacao.estoqueAnterior)} → {formatarNumero(movimentacao.estoqueAtual)}
                      </p>
                      <p className={`text-xs ${
                        movimentacao.tipo === TipoMovimentacao.ENTRADA 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {movimentacao.tipo === TipoMovimentacao.ENTRADA ? '+' : '-'}{formatarNumero(movimentacao.quantidade)}
                      </p>
                    </div>
                  </td>
                  
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Ver detalhes"
                        onClick={() => {
                          alert(`Detalhes da movimentação:\n\nProduto: ${movimentacao.produto?.nome}\nTipo: ${getTipoLabel(movimentacao.tipo, movimentacao.subTipo)}\nQuantidade: ${movimentacao.quantidade}\nObservação: ${movimentacao.observacao || 'Nenhuma'}`);
                        }}
                      >
                        <FiEye size={16} />
                      </button>
                      {onNovaMovimentacao && (
                        <button
                          onClick={() => onNovaMovimentacao(movimentacao.produtoId)}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                          title="Nova movimentação para este produto"
                        >
                          <FiArrowUp size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {movimentacoesEnriquecidas.length > 0 && (
        <div className="text-center text-sm text-gray-500">
          Mostrando {movimentacoesEnriquecidas.length} movimentação{movimentacoesEnriquecidas.length !== 1 ? 'ões' : ''}
        </div>
      )}
    </div>
  );
}