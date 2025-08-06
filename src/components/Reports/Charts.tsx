/**
 * Componentes de gráficos e métricas para relatórios
 */

'use client';

import { 
  FiBarChart2, 
  FiTrendingUp, 
  FiPackage, 
  FiDollarSign,
  FiPieChart,
  FiActivity
} from 'react-icons/fi';

// Componente de card de métrica
interface MetricCardProps {
  titulo: string;
  valor: string | number;
  subtitulo?: string;
  cor: 'blue' | 'green' | 'red' | 'purple' | 'yellow';
}

export function MetricCard({ titulo, valor, subtitulo, cor }: MetricCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600 bg-blue-50',
    green: 'bg-green-500 text-green-600 bg-green-50',
    red: 'bg-red-500 text-red-600 bg-red-50',
    purple: 'bg-purple-500 text-purple-600 bg-purple-50',
    yellow: 'bg-yellow-500 text-yellow-600 bg-yellow-50'
  };

  const colorParts = colorClasses[cor].split(' ');
  const iconBg = colorParts[0];
  const textColor = colorParts[1];
  const cardBg = colorParts[2];

  return (
    <div className={`card ${cardBg} border-2 border-${cor}-200`}>
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${iconBg.replace('bg-', 'bg-').replace('-500', '-100')}`}>
          <FiBarChart2 className={`w-6 h-6 ${textColor}`} />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{titulo}</p>
          <p className="text-2xl font-bold text-gray-900">{valor}</p>
          {subtitulo && <p className="text-sm text-gray-500">{subtitulo}</p>}
        </div>
      </div>
    </div>
  );
}

// Gráfico de produtos mais movimentados
interface ProdutoMovimentado {
  nome: string;
  quantidade: number;
  valor: number;
}

interface GraficoProdutosMaisMovimentadosProps {
  dados: ProdutoMovimentado[];
  titulo?: string;
}

export function GraficoProdutosMaisMovimentados({ dados, titulo = "Produtos Mais Movimentados" }: GraficoProdutosMaisMovimentadosProps) {
  const maxQuantidade = Math.max(...dados.map(d => d.quantidade));

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FiTrendingUp className="w-5 h-5 text-blue-500 mr-2" />
          {titulo}
        </h3>
      </div>
      
      {dados.length > 0 ? (
        <div className="space-y-3">
          {dados.map((produto, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900 truncate">
                  {produto.nome}
                </span>
                <span className="text-sm text-gray-600">
                  {produto.quantidade} un.
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(produto.quantidade / maxQuantidade) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <FiPackage className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Nenhuma movimentação encontrada</p>
        </div>
      )}
    </div>
  );
}

// Gráfico de tipos de movimentação
interface GraficoTiposMovimentacaoProps {
  entradas: number;
  saidas: number;
}

export function GraficoTiposMovimentacao({ entradas, saidas }: GraficoTiposMovimentacaoProps) {
  const total = entradas + saidas;
  const percentualEntradas = total > 0 ? (entradas / total) * 100 : 0;
  const percentualSaidas = total > 0 ? (saidas / total) * 100 : 0;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FiPieChart className="w-5 h-5 text-green-500 mr-2" />
          Tipos de Movimentação
        </h3>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-500 rounded mr-3"></div>
            <span className="text-sm font-medium text-gray-900">Entradas</span>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-gray-900">{entradas}</span>
            <span className="text-xs text-gray-500 ml-1">({percentualEntradas.toFixed(1)}%)</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded mr-3"></div>
            <span className="text-sm font-medium text-gray-900">Saídas</span>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-gray-900">{saidas}</span>
            <span className="text-xs text-gray-500 ml-1">({percentualSaidas.toFixed(1)}%)</span>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div className="h-full flex">
            <div 
              className="bg-green-500 transition-all duration-300"
              style={{ width: `${percentualEntradas}%` }}
            />
            <div 
              className="bg-red-500 transition-all duration-300"
              style={{ width: `${percentualSaidas}%` }}
            />
          </div>
        </div>
        
        <div className="text-center text-sm text-gray-600">
          Total: {total} movimentações
        </div>
      </div>
    </div>
  );
}

// Gráfico de evolução do estoque
interface DadoEvolucao {
  data: string;
  estoque: number;
  entradas: number;
  saidas: number;
}

interface GraficoEvolucaoEstoqueProps {
  dados: DadoEvolucao[];
}

export function GraficoEvolucaoEstoque({ dados }: GraficoEvolucaoEstoqueProps) {
  const maxEstoque = Math.max(...dados.map(d => d.estoque));

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FiActivity className="w-5 h-5 text-purple-500 mr-2" />
          Evolução do Estoque
        </h3>
      </div>
      
      {dados.length > 0 ? (
        <div className="space-y-3">
          {dados.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">
                  {item.data}
                </span>
                <div className="flex items-center space-x-4 text-xs">
                  <span className="text-green-600">+{item.entradas}</span>
                  <span className="text-red-600">-{item.saidas}</span>
                  <span className="font-medium">{item.estoque} un.</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${maxEstoque > 0 ? (item.estoque / maxEstoque) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <FiActivity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Nenhum dado de evolução encontrado</p>
        </div>
      )}
    </div>
  );
}

// Gráfico de valor do estoque (simplificado)
interface GraficoValorEstoqueProps {
  valorTotal: number;
  categorias: Array<{ nome: string; valor: number }>;
}

export function GraficoValorEstoque({ valorTotal, categorias = [] }: GraficoValorEstoqueProps) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FiDollarSign className="w-5 h-5 text-green-500 mr-2" />
          Valor do Estoque por Categoria
        </h3>
      </div>
      
      <div className="space-y-3">
        {categorias.map((categoria, index) => {
          const percentual = valorTotal > 0 ? (categoria.valor / valorTotal) * 100 : 0;
          return (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">
                  {categoria.nome}
                </span>
                <span className="text-sm text-gray-600">
                  R$ {categoria.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${percentual}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-900">Total</span>
          <span className="text-lg font-bold text-green-600">
            R$ {valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>
    </div>
  );
}

// Gráfico de produtos por categoria
interface CategoriaDados {
  categoria: string;
  quantidade: number;
  valor: number;
}

interface GraficoProdutosPorCategoriaProps {
  dados: CategoriaDados[];
}

export function GraficoProdutosPorCategoria({ dados }: GraficoProdutosPorCategoriaProps) {
  const maxQuantidade = Math.max(...dados.map(d => d.quantidade));

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FiPackage className="w-5 h-5 text-yellow-500 mr-2" />
          Produtos por Categoria
        </h3>
      </div>
      
      {dados.length > 0 ? (
        <div className="space-y-3">
          {dados.map((categoria, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">
                  {categoria.categoria}
                </span>
                <span className="text-sm text-gray-600">
                  {categoria.quantidade} produtos
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${maxQuantidade > 0 ? (categoria.quantidade / maxQuantidade) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <FiPackage className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Nenhuma categoria encontrada</p>
        </div>
      )}
    </div>
  );
}