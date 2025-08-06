/**
 * Página de alertas - Produtos que precisam de atenção
 */

'use client';

import { useState, useMemo } from 'react';
import { useProdutos } from '@/hooks/useProdutos';
import { useMovimentacoes } from '@/hooks/useMovimentacoes';
import { StatusEstoque, Produto } from '@/types';
import { formatarNumero, formatarData, calcularDiferencaDias } from '@/utils/formatters';
import { 
  FiAlertTriangle, 
  FiPackage, 
  FiBell,
  FiClock,
  FiTrendingDown,
  FiXCircle,
  FiCheckCircle,
  FiEye,
  FiRefreshCw
} from 'react-icons/fi';

interface AlertaProduto {
  produto: Produto;
  tipo: 'estoque_baixo' | 'estoque_critico' | 'estoque_zerado' | 'sem_movimentacao';
  prioridade: 'alta' | 'media' | 'baixa';
  mensagem: string;
  diasSemMovimentacao?: number;
  ultimaMovimentacao?: string;
}

export default function AlertasPage() {
  const { produtos, determinarStatusEstoque } = useProdutos();
  const { obterMovimentacoesPorProduto } = useMovimentacoes();
  
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const [filtroPrioridade, setFiltroPrioridade] = useState<string>('todos');

  // Gerar alertas
  const alertas = useMemo((): AlertaProduto[] => {
    const alertasList: AlertaProduto[] = [];
    const hoje = new Date();

    produtos.forEach(produto => {
      const status = determinarStatusEstoque(produto);
      const movimentacoes = obterMovimentacoesPorProduto(produto.id);
      const ultimaMovimentacao = movimentacoes[0];
      
      // Calcular dias sem movimentação
      const diasSemMovimentacao = ultimaMovimentacao 
        ? calcularDiferencaDias(ultimaMovimentacao.data, hoje.toISOString())
        : 999; // Muitos dias se nunca teve movimentação

      // Alertas de estoque
      if (status === StatusEstoque.ZERADO) {
        alertasList.push({
          produto,
          tipo: 'estoque_zerado',
          prioridade: 'alta',
          mensagem: 'Produto sem estoque! Reposição urgente necessária.',
          diasSemMovimentacao,
          ultimaMovimentacao: ultimaMovimentacao?.data
        });
      } else if (status === StatusEstoque.CRITICO) {
        alertasList.push({
          produto,
          tipo: 'estoque_critico',
          prioridade: 'alta',
          mensagem: `Estoque crítico: apenas ${produto.estoqueAtual} ${produto.unidade} restantes.`,
          diasSemMovimentacao,
          ultimaMovimentacao: ultimaMovimentacao?.data
        });
      } else if (status === StatusEstoque.BAIXO) {
        alertasList.push({
          produto,
          tipo: 'estoque_baixo',
          prioridade: 'media',
          mensagem: `Estoque baixo: ${produto.estoqueAtual} ${produto.unidade} (mín: ${produto.estoqueMinimo}).`,
          diasSemMovimentacao,
          ultimaMovimentacao: ultimaMovimentacao?.data
        });
      }

      // Alertas de produtos parados (sem movimentação há muito tempo)
      if (diasSemMovimentacao > 90 && status === StatusEstoque.NORMAL) {
        alertasList.push({
          produto,
          tipo: 'sem_movimentacao',
          prioridade: 'baixa',
          mensagem: `Produto parado há ${diasSemMovimentacao} dias. Considere revisar.`,
          diasSemMovimentacao,
          ultimaMovimentacao: ultimaMovimentacao?.data
        });
      }
    });

    return alertasList.sort((a, b) => {
      // Ordenar por prioridade
      const prioridadeOrder = { alta: 3, media: 2, baixa: 1 };
      return prioridadeOrder[b.prioridade] - prioridadeOrder[a.prioridade];
    });
  }, [produtos, determinarStatusEstoque, obterMovimentacoesPorProduto]);

  // Filtrar alertas
  const alertasFiltrados = useMemo(() => {
    let filtered = alertas;

    if (filtroTipo !== 'todos') {
      filtered = filtered.filter(alerta => alerta.tipo === filtroTipo);
    }

    if (filtroPrioridade !== 'todos') {
      filtered = filtered.filter(alerta => alerta.prioridade === filtroPrioridade);
    }

    return filtered;
  }, [alertas, filtroTipo, filtroPrioridade]);

  // Estatísticas dos alertas
  const estatisticasAlertas = useMemo(() => {
    const contadores = {
      total: alertas.length,
      alta: alertas.filter(a => a.prioridade === 'alta').length,
      media: alertas.filter(a => a.prioridade === 'media').length,
      baixa: alertas.filter(a => a.prioridade === 'baixa').length,
      tipos: {
        estoque_zerado: alertas.filter(a => a.tipo === 'estoque_zerado').length,
        estoque_critico: alertas.filter(a => a.tipo === 'estoque_critico').length,
        estoque_baixo: alertas.filter(a => a.tipo === 'estoque_baixo').length,
        sem_movimentacao: alertas.filter(a => a.tipo === 'sem_movimentacao').length,
      }
    };
    
    return contadores;
  }, [alertas]);

  const AlertaCard = ({ alerta }: { alerta: AlertaProduto }) => {
    const icones = {
      estoque_zerado: <FiXCircle className="w-5 h-5 text-red-600" />,
      estoque_critico: <FiAlertTriangle className="w-5 h-5 text-red-600" />,
      estoque_baixo: <FiAlertTriangle className="w-5 h-5 text-yellow-600" />,
      sem_movimentacao: <FiClock className="w-5 h-5 text-blue-600" />
    };

    const coresCard = {
      alta: 'border-l-4 border-red-500 bg-red-50',
      media: 'border-l-4 border-yellow-500 bg-yellow-50',
      baixa: 'border-l-4 border-blue-500 bg-blue-50'
    };

    const coresPrioridade = {
      alta: 'bg-red-100 text-red-800',
      media: 'bg-yellow-100 text-yellow-800',
      baixa: 'bg-blue-100 text-blue-800'
    };

    return (
      <div className={`card ${coresCard[alerta.prioridade]} hover:shadow-md transition-shadow`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            {icones[alerta.tipo]}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-medium text-gray-900 truncate">
                {alerta.produto.nome}
              </h3>
              <p className="text-sm text-gray-600 mb-2">
                {alerta.produto.codigo} • {alerta.produto.categoria}
              </p>
              <p className="text-sm text-gray-800 mb-3">
                {alerta.mensagem}
              </p>
              
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span className="flex items-center">
                  <FiPackage className="w-3 h-3 mr-1" />
                  {formatarNumero(alerta.produto.estoqueAtual)} {alerta.produto.unidade}
                </span>
                {alerta.ultimaMovimentacao && (
                  <span className="flex items-center">
                    <FiClock className="w-3 h-3 mr-1" />
                    Última mov: {formatarData(alerta.ultimaMovimentacao)}
                  </span>
                )}
                {alerta.diasSemMovimentacao && alerta.diasSemMovimentacao < 999 && (
                  <span className="flex items-center">
                    <FiTrendingDown className="w-3 h-3 mr-1" />
                    {alerta.diasSemMovimentacao} dias parado
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${coresPrioridade[alerta.prioridade]}`}>
              {alerta.prioridade.charAt(0).toUpperCase() + alerta.prioridade.slice(1)}
            </span>
            <button
              className="text-blue-600 hover:text-blue-800 text-sm"
              onClick={() => {
                // Aqui poderia navegar para a página do produto ou abrir modal
                alert(`Produto: ${alerta.produto.nome}\nCódigo: ${alerta.produto.codigo}\nEstoque: ${alerta.produto.estoqueAtual}/${alerta.produto.estoqueMinimo}`);
              }}
            >
              <FiEye className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FiBell className="w-8 h-8 text-red-500 mr-3" />
            Alertas do Sistema
          </h1>
          <p className="text-gray-600 mt-1">
            Produtos que requerem atenção imediata
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary flex items-center"
            title="Atualizar alertas"
          >
            <FiRefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </button>
        </div>
      </div>

      {/* Dashboard de alertas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center border-red-200 bg-red-50">
          <FiAlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-red-600">{estatisticasAlertas.alta}</p>
          <p className="text-sm text-red-700">Prioridade Alta</p>
        </div>
        
        <div className="card text-center border-yellow-200 bg-yellow-50">
          <FiAlertTriangle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-yellow-600">{estatisticasAlertas.media}</p>
          <p className="text-sm text-yellow-700">Prioridade Média</p>
        </div>
        
        <div className="card text-center border-blue-200 bg-blue-50">
          <FiClock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-blue-600">{estatisticasAlertas.baixa}</p>
          <p className="text-sm text-blue-700">Prioridade Baixa</p>
        </div>
        
        <div className="card text-center border-gray-200">
          <FiBell className="w-8 h-8 text-gray-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-600">{estatisticasAlertas.total}</p>
          <p className="text-sm text-gray-700">Total de Alertas</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <h3 className="text-lg font-medium text-gray-900">Filtrar Alertas</h3>
          
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Tipo:</label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="input-field w-auto"
              >
                <option value="todos">Todos</option>
                <option value="estoque_zerado">Estoque Zerado</option>
                <option value="estoque_critico">Estoque Crítico</option>
                <option value="estoque_baixo">Estoque Baixo</option>
                <option value="sem_movimentacao">Sem Movimentação</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Prioridade:</label>
              <select
                value={filtroPrioridade}
                onChange={(e) => setFiltroPrioridade(e.target.value)}
                className="input-field w-auto"
              >
                <option value="todos">Todas</option>
                <option value="alta">Alta</option>
                <option value="media">Média</option>
                <option value="baixa">Baixa</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de alertas */}
      {alertasFiltrados.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {alertas.length === 0 ? 'Nenhum alerta!' : 'Nenhum alerta corresponde aos filtros'}
          </h3>
          <p className="text-gray-500">
            {alertas.length === 0 
              ? 'Todos os produtos estão com estoque adequado.' 
              : 'Tente ajustar os filtros para ver outros alertas.'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">
              {alertasFiltrados.length} alerta{alertasFiltrados.length !== 1 ? 's' : ''} encontrado{alertasFiltrados.length !== 1 ? 's' : ''}
            </h3>
            {alertasFiltrados.length !== alertas.length && (
              <button
                onClick={() => {
                  setFiltroTipo('todos');
                  setFiltroPrioridade('todos');
                }}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Limpar filtros
              </button>
            )}
          </div>
          
          <div className="space-y-3">
            {alertasFiltrados.map((alerta, index) => (
              <AlertaCard key={`${alerta.produto.id}-${alerta.tipo}-${index}`} alerta={alerta} />
            ))}
          </div>
        </div>
      )}

      {/* Resumo dos tipos de alerta */}
      {alertas.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Resumo por Tipo de Alerta</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <FiXCircle className="w-6 h-6 text-red-600" />
              </div>
              <p className="text-xl font-bold text-red-600">{estatisticasAlertas.tipos.estoque_zerado}</p>
              <p className="text-sm text-gray-600">Estoque Zerado</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <FiAlertTriangle className="w-6 h-6 text-red-500" />
              </div>
              <p className="text-xl font-bold text-red-500">{estatisticasAlertas.tipos.estoque_critico}</p>
              <p className="text-sm text-gray-600">Estoque Crítico</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <FiAlertTriangle className="w-6 h-6 text-yellow-500" />
              </div>
              <p className="text-xl font-bold text-yellow-500">{estatisticasAlertas.tipos.estoque_baixo}</p>
              <p className="text-sm text-gray-600">Estoque Baixo</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <FiClock className="w-6 h-6 text-blue-500" />
              </div>
              <p className="text-xl font-bold text-blue-500">{estatisticasAlertas.tipos.sem_movimentacao}</p>
              <p className="text-sm text-gray-600">Sem Movimentação</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}