/**
 * Página de movimentações de estoque
 */

'use client';

import { useState } from 'react';
import { FiltrosMovimentacao, FormularioMovimentacao } from '@/types';
import { useMovimentacoes } from '@/hooks/useMovimentacoes';
import MovementForm from '@/components/Movements/MovementForm';
import MovementList from '@/components/Movements/MovementList';
import { FiPlus, FiTrendingUp } from 'react-icons/fi';

export default function MovimentacoesPage() {
  const { 
    movimentacoes, 
    adicionarMovimentacao, 
    filtrarMovimentacoes,
    estatisticas 
  } = useMovimentacoes();

  const [showForm, setShowForm] = useState(false);
  const [produtoPreSelecionado, setProdutoPreSelecionado] = useState<string | undefined>();
  const [filtros, setFiltros] = useState<FiltrosMovimentacao>({});

  // Movimentações filtradas
  const movimentacoesFiltradas = filtrarMovimentacoes(filtros);

  const handleNovaMovimentacao = (produtoId?: string) => {
    setProdutoPreSelecionado(produtoId);
    setShowForm(true);
  };

  const handleSaveMovimentacao = async (formularioMovimentacao: FormularioMovimentacao) => {
    try {
      await adicionarMovimentacao(formularioMovimentacao);
      setShowForm(false);
      setProdutoPreSelecionado(undefined);
    } catch (error) {
      console.error('Erro ao salvar movimentação:', error);
      throw error; // Re-throw para o form tratar
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setProdutoPreSelecionado(undefined);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Movimentações</h1>
          <p className="text-gray-600 mt-1">
            Controle todas as entradas e saídas do seu estoque
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => handleNovaMovimentacao()}
            className="btn-primary flex items-center"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Nova Movimentação
          </button>
        </div>
      </div>

      {/* Estatísticas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center">
          <div className="flex items-center justify-center mb-2">
            <FiTrendingUp className="w-6 h-6 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-600">{estatisticas.totalMovimentacoes}</p>
          <p className="text-sm text-gray-600">Total de Movimentações</p>
        </div>
        
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-600">{estatisticas.entradasMes}</p>
          <p className="text-sm text-gray-600">Entradas este Mês</p>
        </div>
        
        <div className="card text-center">
          <p className="text-2xl font-bold text-red-600">{estatisticas.saidasMes}</p>
          <p className="text-sm text-gray-600">Saídas este Mês</p>
        </div>
        
        <div className="card text-center">
          <p className="text-2xl font-bold text-purple-600">{estatisticas.movimentacoesMes}</p>
          <p className="text-sm text-gray-600">Movimentações este Mês</p>
        </div>
      </div>

      {/* Lista de movimentações */}
      <MovementList
        movimentacoes={movimentacoesFiltradas}
        filtros={filtros}
        onFiltrosChange={setFiltros}
        onNovaMovimentacao={handleNovaMovimentacao}
      />

      {/* Modal do formulário */}
      <MovementForm
        onSave={handleSaveMovimentacao}
        onCancel={handleCancelForm}
        isOpen={showForm}
        produtoPreSelecionado={produtoPreSelecionado}
      />
    </div>
  );
}