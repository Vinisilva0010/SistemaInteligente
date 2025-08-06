/**
 * Página principal - Dashboard do sistema
 */

'use client';

import { useProdutos } from '@/hooks/useProdutos';
import { useMovimentacoes } from '@/hooks/useMovimentacoes';
import { formatarMoeda, formatarNumero } from '@/utils/formatters';
import { popularDadosExemplo, limparTodosDados, fazerBackupDados } from '@/utils/sampleData';
import { StatusEstoque } from '@/types';
import { 
  FiPackage, 
  FiTrendingUp, 
  FiAlertTriangle, 
  FiDollarSign,
  FiArrowUp,
  FiArrowDown,
  FiBox
} from 'react-icons/fi';

// Componente para cards de estatísticas
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<any>;
  color: 'blue' | 'green' | 'yellow' | 'red';
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

function StatCard({ title, value, subtitle, icon: Icon, color, trend }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600',
    green: 'bg-green-500 text-green-600', 
    yellow: 'bg-yellow-500 text-yellow-600',
    red: 'bg-red-500 text-red-600',
  };

  return (
    <div className="card">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${colorClasses[color].replace('text-', 'bg-').replace('-600', '-100')}`}>
          <Icon className={`w-6 h-6 ${colorClasses[color].split(' ')[1]}`} />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          {trend && (
            <div className="flex items-center mt-1">
              {trend.isPositive ? (
                <FiArrowUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <FiArrowDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {trend.value}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { produtos, estatisticas: estatisticasProdutos, determinarStatusEstoque } = useProdutos();
  const { estatisticas: estatisticasMovimentacoes } = useMovimentacoes();

  // Produtos com alerta
  const produtosComAlerta = produtos.filter(produto => {
    const status = determinarStatusEstoque(produto);
    return status === StatusEstoque.BAIXO || status === StatusEstoque.CRITICO || status === StatusEstoque.ZERADO;
  }).slice(0, 5);

  // Produtos mais movimentados (simulado)
  const produtosMaisMovimentados = produtos.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Visão geral do seu controle de estoque
        </p>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Produtos"
          value={estatisticasProdutos.totalProdutos}
          subtitle="produtos cadastrados"
          icon={FiPackage}
          color="blue"
        />
        
        <StatCard
          title="Valor do Estoque"
          value={formatarMoeda(estatisticasProdutos.valorTotalEstoque)}
          subtitle="valor total em estoque"
          icon={FiDollarSign}
          color="green"
        />
        
        <StatCard
          title="Produtos em Alerta"
          value={estatisticasProdutos.produtosBaixoEstoque + estatisticasProdutos.produtosCriticos}
          subtitle="estoque baixo ou crítico"
          icon={FiAlertTriangle}
          color="yellow"
        />
        
        <StatCard
          title="Movimentações (Mês)"
          value={estatisticasMovimentacoes.movimentacoesMes}
          subtitle="entradas e saídas"
          icon={FiTrendingUp}
          color="blue"
        />
      </div>

      {/* Seção de alertas e resumos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Produtos com alerta */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <FiAlertTriangle className="w-5 h-5 text-yellow-500 mr-2" />
              Produtos em Alerta
            </h2>
            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              Ver todos
            </button>
          </div>
          
          {produtosComAlerta.length > 0 ? (
            <div className="space-y-3">
              {produtosComAlerta.map((produto) => {
                const status = determinarStatusEstoque(produto);
                const statusConfig = {
                  [StatusEstoque.BAIXO]: { color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Baixo' },
                  [StatusEstoque.CRITICO]: { color: 'text-red-600', bg: 'bg-red-100', label: 'Crítico' },
                  [StatusEstoque.ZERADO]: { color: 'text-gray-600', bg: 'bg-gray-100', label: 'Zerado' },
                  [StatusEstoque.NORMAL]: { color: 'text-green-600', bg: 'bg-green-100', label: 'Normal' },
                };

                return (
                  <div key={produto.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {produto.nome}
                      </p>
                      <p className="text-xs text-gray-500">
                        Estoque: {formatarNumero(produto.estoqueAtual)} {produto.unidade}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusConfig[status].bg} ${statusConfig[status].color}`}>
                      {statusConfig[status].label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <FiBox className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nenhum produto em alerta</p>
            </div>
          )}
        </div>

        {/* Resumo de movimentações */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <FiTrendingUp className="w-5 h-5 text-blue-500 mr-2" />
              Movimentações do Mês
            </h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <FiArrowUp className="w-5 h-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Entradas</p>
                  <p className="text-xs text-gray-500">{estatisticasMovimentacoes.entradasMes} movimentações</p>
                </div>
              </div>
              <p className="text-lg font-semibold text-green-600">
                {formatarMoeda(estatisticasMovimentacoes.valorEntradasMes)}
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <FiArrowDown className="w-5 h-5 text-red-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Saídas</p>
                  <p className="text-xs text-gray-500">{estatisticasMovimentacoes.saidasMes} movimentações</p>
                </div>
              </div>
              <p className="text-lg font-semibold text-red-600">
                {formatarMoeda(estatisticasMovimentacoes.valorSaidasMes)}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">Saldo do Mês</span>
                <span className={`text-lg font-semibold ${
                  estatisticasMovimentacoes.valorEntradasMes - estatisticasMovimentacoes.valorSaidasMes >= 0 
                    ? 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  {formatarMoeda(estatisticasMovimentacoes.valorEntradasMes - estatisticasMovimentacoes.valorSaidasMes)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ações rápidas */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button 
            className="btn-primary text-center"
            onClick={() => window.location.href = '/produtos'}
          >
            Cadastrar Produto
          </button>
          <button 
            className="btn-secondary text-center"
            onClick={() => window.location.href = '/movimentacoes'}
          >
            Nova Movimentação
          </button>
          <button 
            className="btn-secondary text-center"
            onClick={() => window.location.href = '/relatorios'}
          >
            Ver Relatórios
          </button>
          <button 
            className="btn-secondary text-center"
            onClick={fazerBackupDados}
          >
            Exportar Dados
          </button>
        </div>
      </div>

      {/* Dados de exemplo e configurações */}
      {estatisticasProdutos.totalProdutos === 0 && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-2xl">🚀</span>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Bem-vindo ao Sistema de Controle de Estoque!
              </h3>
              <p className="text-blue-800 mb-4">
                Para começar, você pode cadastrar seus produtos manualmente ou usar nossos dados de exemplo para testar o sistema.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => {
                    if (popularDadosExemplo()) {
                      window.location.reload();
                    }
                  }}
                  className="btn-primary flex items-center justify-center"
                >
                  <span className="mr-2">📊</span>
                  Carregar Dados de Exemplo
                </button>
                <button 
                  onClick={() => window.location.href = '/produtos'}
                  className="btn-secondary flex items-center justify-center"
                >
                  <span className="mr-2">➕</span>
                  Cadastrar Primeiro Produto
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Configurações do sistema */}
      {estatisticasProdutos.totalProdutos > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Configurações do Sistema</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button 
              onClick={() => {
                if (popularDadosExemplo()) {
                  window.location.reload();
                }
              }}
              className="btn-secondary text-center"
            >
              🔄 Dados de Exemplo
            </button>
            <button 
              onClick={fazerBackupDados}
              className="btn-secondary text-center"
            >
              💾 Fazer Backup
            </button>
            <button 
              onClick={limparTodosDados}
              className="btn-danger text-center"
            >
              🗑️ Limpar Dados
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            ⚠️ Os dados ficam salvos apenas no seu navegador. Faça backup regularmente.
          </p>
        </div>
      )}
    </div>
  );
}