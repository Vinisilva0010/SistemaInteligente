/**
 * Página de relatórios e análises
 */

'use client';

import { useState, useMemo } from 'react';
import { useProdutos } from '@/hooks/useProdutos';
import { useMovimentacoes } from '@/hooks/useMovimentacoes';
import { TipoMovimentacao, StatusEstoque } from '@/types';
import { formatarMoeda, formatarData, calcularDiferencaDias } from '@/utils/formatters';
import {
  GraficoProdutosMaisMovimentados,
  GraficoTiposMovimentacao,
  GraficoEvolucaoEstoque,
  GraficoValorEstoque,
  GraficoProdutosPorCategoria,
  MetricCard
} from '@/components/Reports/Charts';
import { 
  FiCalendar, 
  FiDownload, 
  FiPrinter,
  FiBarChart2,
  FiTrendingUp,
  FiPackage,
  FiDollarSign
} from 'react-icons/fi';

export default function RelatoriosPage() {
  const { produtos, estatisticas: estatisticasProdutos, determinarStatusEstoque } = useProdutos();
  const { movimentacoes, filtrarMovimentacoes, estatisticas: estatisticasMovimentacoes } = useMovimentacoes();

  const [periodoSelecionado, setPeriodoSelecionado] = useState<'7dias' | '30dias' | '90dias' | 'personalizado'>('30dias');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  // Calcular período baseado na seleção
  const calcularPeriodo = () => {
    const hoje = new Date();
    let inicio: Date;
    let fim = hoje;

    switch (periodoSelecionado) {
      case '7dias':
        inicio = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30dias':
        inicio = new Date(hoje.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90dias':
        inicio = new Date(hoje.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'personalizado':
        if (dataInicio && dataFim) {
          inicio = new Date(dataInicio);
          fim = new Date(dataFim);
        } else {
          inicio = new Date(hoje.getTime() - 30 * 24 * 60 * 60 * 1000);
        }
        break;
      default:
        inicio = new Date(hoje.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    return { inicio: inicio.toISOString(), fim: fim.toISOString() };
  };

  const periodo = calcularPeriodo();

  // Filtrar movimentações do período
  const movimentacoesPeriodo = useMemo(() => {
    return filtrarMovimentacoes({
      dataInicio: periodo.inicio.split('T')[0],
      dataFim: periodo.fim.split('T')[0]
    });
  }, [filtrarMovimentacoes, periodo]);

  // Dados para produtos mais movimentados
  const produtosMaisMovimentados = useMemo(() => {
    const contadorProdutos = movimentacoesPeriodo.reduce((acc, mov) => {
      const produto = produtos.find(p => p.id === mov.produtoId);
      if (produto) {
        if (!acc[produto.id]) {
          acc[produto.id] = { 
            nome: produto.nome, 
            quantidade: 0, 
            valor: 0 
          };
        }
        acc[produto.id].quantidade += mov.quantidade;
        acc[produto.id].valor += mov.valorTotal || 0;
      }
      return acc;
    }, {} as Record<string, { nome: string; quantidade: number; valor: number }>);

    return Object.values(contadorProdutos)
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 10);
  }, [movimentacoesPeriodo, produtos]);

  // Dados para tipos de movimentação
  const tiposMovimentacao = useMemo(() => {
    const entradas = movimentacoesPeriodo.filter(m => m.tipo === TipoMovimentacao.ENTRADA).length;
    const saidas = movimentacoesPeriodo.filter(m => m.tipo === TipoMovimentacao.SAIDA).length;
    return { entradas, saidas };
  }, [movimentacoesPeriodo]);

  // Dados para produtos por categoria
  const produtosPorCategoria = useMemo(() => {
    const categorias = produtos.reduce((acc, produto) => {
      if (!acc[produto.categoria]) {
        acc[produto.categoria] = { 
          categoria: produto.categoria, 
          quantidade: 0, 
          valor: 0 
        };
      }
      acc[produto.categoria].quantidade += 1;
      acc[produto.categoria].valor += produto.estoqueAtual * produto.precoCompra;
      return acc;
    }, {} as Record<string, { categoria: string; quantidade: number; valor: number }>);

    return Object.values(categorias).sort((a, b) => b.quantidade - a.quantidade);
  }, [produtos]);

  // Evolução do estoque (simulado por períodos)
  const evolucaoEstoque = useMemo(() => {
    const dias = [];
    const inicioCalculo = new Date(periodo.inicio);
    const fimCalculo = new Date(periodo.fim);
    
    for (let d = new Date(inicioCalculo); d <= fimCalculo; d.setDate(d.getDate() + Math.max(1, Math.floor((fimCalculo.getTime() - inicioCalculo.getTime()) / (7 * 24 * 60 * 60 * 1000))))) {
      const dataStr = d.toISOString().split('T')[0];
      const movsDia = movimentacoesPeriodo.filter(m => m.data.startsWith(dataStr));
      
      const entradas = movsDia.filter(m => m.tipo === TipoMovimentacao.ENTRADA).length;
      const saidas = movsDia.filter(m => m.tipo === TipoMovimentacao.SAIDA).length;
      const estoqueTotal = produtos.reduce((total, p) => total + p.estoqueAtual, 0);
      
      dias.push({
        data: formatarData(dataStr),
        estoque: estoqueTotal,
        entradas,
        saidas
      });
    }
    
    return dias;
  }, [periodo, movimentacoesPeriodo, produtos]);

  // Produtos com alerta
  const produtosComAlerta = useMemo(() => {
    return produtos.filter(produto => {
      const status = determinarStatusEstoque(produto);
      return status === StatusEstoque.BAIXO || status === StatusEstoque.CRITICO || status === StatusEstoque.ZERADO;
    });
  }, [produtos, determinarStatusEstoque]);

  // Valor total do estoque
  const valorTotalEstoque = useMemo(() => {
    return produtos.reduce((total, produto) => {
      return total + (produto.estoqueAtual * produto.precoCompra);
    }, 0);
  }, [produtos]);

  // Valor das movimentações do período
  const valorMovimentacoesPeriodo = useMemo(() => {
    const entradas = movimentacoesPeriodo
      .filter(m => m.tipo === TipoMovimentacao.ENTRADA)
      .reduce((total, m) => total + (m.valorTotal || 0), 0);
    
    const saidas = movimentacoesPeriodo
      .filter(m => m.tipo === TipoMovimentacao.SAIDA)
      .reduce((total, m) => total + (m.valorTotal || 0), 0);

    return { entradas, saidas };
  }, [movimentacoesPeriodo]);

  const exportarRelatorio = () => {
    const relatorio = {
      periodo: {
        inicio: periodo.inicio,
        fim: periodo.fim,
        descricao: periodoSelecionado
      },
      resumo: {
        totalProdutos: estatisticasProdutos.totalProdutos,
        totalCategorias: estatisticasProdutos.categorias.length,
        produtosBaixoEstoque: estatisticasProdutos.produtosBaixoEstoque,
        produtosCriticos: estatisticasProdutos.produtosCriticos,
        valorTotalEstoque,
        movimentacoesPeriodo: movimentacoesPeriodo.length,
        valorEntradas: valorMovimentacoesPeriodo.entradas,
        valorSaidas: valorMovimentacoesPeriodo.saidas
      },
      produtosMaisMovimentados,
      produtosPorCategoria,
      produtosComAlerta: produtosComAlerta.map(p => ({
        nome: p.nome,
        codigo: p.codigo,
        estoqueAtual: p.estoqueAtual,
        estoqueMinimo: p.estoqueMinimo,
        status: determinarStatusEstoque(p)
      }))
    };

    const dataStr = JSON.stringify(relatorio, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-estoque-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-1">
            Análises e gráficos do seu controle de estoque
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button
            onClick={exportarRelatorio}
            className="btn-secondary flex items-center"
          >
            <FiDownload className="w-4 h-4 mr-2" />
            Exportar
          </button>
          <button
            onClick={() => window.print()}
            className="btn-secondary flex items-center"
          >
            <FiPrinter className="w-4 h-4 mr-2" />
            Imprimir
          </button>
        </div>
      </div>

      {/* Seletor de período */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <FiCalendar className="w-5 h-5 text-gray-500" />
            <div className="flex space-x-2">
              {[
                { value: '7dias', label: '7 dias' },
                { value: '30dias', label: '30 dias' },
                { value: '90dias', label: '90 dias' },
                { value: 'personalizado', label: 'Personalizado' }
              ].map(opcao => (
                <button
                  key={opcao.value}
                  onClick={() => setPeriodoSelecionado(opcao.value as any)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    periodoSelecionado === opcao.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {opcao.label}
                </button>
              ))}
            </div>
          </div>

          {periodoSelecionado === 'personalizado' && (
            <div className="flex items-center space-x-2">
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="input-field w-auto"
              />
              <span className="text-gray-500">até</span>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="input-field w-auto"
              />
            </div>
          )}
        </div>
      </div>

      {/* Métricas principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          titulo="Total de Produtos"
          valor={estatisticasProdutos.totalProdutos}
          subtitulo="produtos cadastrados"
          cor="blue"
        />
        
        <MetricCard
          titulo="Valor do Estoque"
          valor={formatarMoeda(valorTotalEstoque)}
          subtitulo="valor total em estoque"
          cor="green"
        />
        
        <MetricCard
          titulo="Produtos em Alerta"
          valor={produtosComAlerta.length}
          subtitulo="estoque baixo ou crítico"
          cor="red"
        />
        
        <MetricCard
          titulo="Movimentações"
          valor={movimentacoesPeriodo.length}
          subtitulo={`últimos ${periodoSelecionado === 'personalizado' ? 'dias selecionados' : periodoSelecionado}`}
          cor="purple"
        />
      </div>

      {/* Gráficos principais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GraficoTiposMovimentacao
          entradas={tiposMovimentacao.entradas}
          saidas={tiposMovimentacao.saidas}
        />
        
        <GraficoProdutosPorCategoria dados={produtosPorCategoria} />
      </div>

      {/* Produtos mais movimentados */}
      <GraficoProdutosMaisMovimentados 
        dados={produtosMaisMovimentados}
        titulo={`Produtos Mais Movimentados (${periodoSelecionado})`}
      />

      {/* Evolução do estoque e valor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GraficoEvolucaoEstoque dados={evolucaoEstoque} />
        
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo Financeiro</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <FiTrendingUp className="w-5 h-5 text-green-600 mr-2" />
                <span className="font-medium text-green-800">Entradas</span>
              </div>
              <span className="text-lg font-bold text-green-600">
                {formatarMoeda(valorMovimentacoesPeriodo.entradas)}
              </span>
            </div>
            
            <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg">
              <div className="flex items-center">
                <FiTrendingUp className="w-5 h-5 text-red-600 mr-2 transform rotate-180" />
                <span className="font-medium text-red-800">Saídas</span>
              </div>
              <span className="text-lg font-bold text-red-600">
                {formatarMoeda(valorMovimentacoesPeriodo.saidas)}
              </span>
            </div>
            
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border-t-2 border-blue-200">
              <div className="flex items-center">
                <FiDollarSign className="w-5 h-5 text-blue-600 mr-2" />
                <span className="font-medium text-blue-800">Saldo do Período</span>
              </div>
              <span className={`text-lg font-bold ${
                valorMovimentacoesPeriodo.entradas - valorMovimentacoesPeriodo.saidas >= 0 
                  ? 'text-green-600' 
                  : 'text-red-600'
              }`}>
                {formatarMoeda(valorMovimentacoesPeriodo.entradas - valorMovimentacoesPeriodo.saidas)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Alertas de estoque */}
      {produtosComAlerta.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FiPackage className="w-5 h-5 text-yellow-500 mr-2" />
            Produtos Requerendo Atenção ({produtosComAlerta.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Produto</th>
                  <th className="table-header">Código</th>
                  <th className="table-header">Estoque Atual</th>
                  <th className="table-header">Estoque Mínimo</th>
                  <th className="table-header">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {produtosComAlerta.slice(0, 10).map(produto => {
                  const status = determinarStatusEstoque(produto);
                  return (
                    <tr key={produto.id}>
                      <td className="table-cell font-medium">{produto.nome}</td>
                      <td className="table-cell">{produto.codigo}</td>
                      <td className="table-cell">{produto.estoqueAtual} {produto.unidade}</td>
                      <td className="table-cell">{produto.estoqueMinimo} {produto.unidade}</td>
                      <td className="table-cell">
                        <span className={`status-badge ${
                          status === StatusEstoque.CRITICO || status === StatusEstoque.ZERADO
                            ? 'status-critico'
                            : 'status-baixo'
                        }`}>
                          {status === StatusEstoque.ZERADO ? 'Zerado' :
                           status === StatusEstoque.CRITICO ? 'Crítico' : 'Baixo'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}