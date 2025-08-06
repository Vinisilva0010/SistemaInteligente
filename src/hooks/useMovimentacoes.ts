/**
 * Hook para gerenciar movimentações de estoque
 * Controla entradas e saídas, atualiza estoque automaticamente
 */

import { useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  MovimentacaoEstoque,
  FormularioMovimentacao,
  FiltrosMovimentacao,
  UseMovimentacoesReturn,
  TipoMovimentacao,
} from '@/types';
import { useLocalStorage } from './useLocalStorage';
import { useProdutos } from './useProdutos';

const MOVIMENTACOES_STORAGE_KEY = 'estoque_movimentacoes';

export function useMovimentacoes() {
  const { data: movimentacoes, setData: setMovimentacoes, loading, error } = useLocalStorage<MovimentacaoEstoque[]>(
    MOVIMENTACOES_STORAGE_KEY,
    []
  );

  const { buscarProduto, atualizarProduto } = useProdutos();

  // Adicionar nova movimentação
  const adicionarMovimentacao = useCallback((formularioMovimentacao: FormularioMovimentacao) => {
    const produto = buscarProduto(formularioMovimentacao.produtoId);
    
    if (!produto) {
      throw new Error('Produto não encontrado');
    }

    const estoqueAnterior = produto.estoqueAtual;
    let novoEstoque = estoqueAnterior;

    // Calcula novo estoque baseado no tipo de movimentação
    if (formularioMovimentacao.tipo === TipoMovimentacao.ENTRADA) {
      novoEstoque = estoqueAnterior + formularioMovimentacao.quantidade;
    } else {
      novoEstoque = estoqueAnterior - formularioMovimentacao.quantidade;
    }

    // Valida se a saída não deixará estoque negativo (pode ser configurável)
    if (novoEstoque < 0 && formularioMovimentacao.tipo === TipoMovimentacao.SAIDA) {
      const confirmar = window.confirm(
        `Esta movimentação deixará o estoque negativo (${novoEstoque}). Deseja continuar?`
      );
      if (!confirmar) {
        throw new Error('Movimentação cancelada pelo usuário');
      }
    }

    // Calcula valor total se fornecido valor unitário
    const valorTotal = formularioMovimentacao.valorUnitario 
      ? formularioMovimentacao.valorUnitario * formularioMovimentacao.quantidade
      : undefined;

    // Cria nova movimentação
    const novaMovimentacao: MovimentacaoEstoque = {
      ...formularioMovimentacao,
      id: uuidv4(),
      estoqueAnterior,
      estoqueAtual: novoEstoque,
      valorTotal,
    };

    // Atualiza estoque do produto
    atualizarProduto(formularioMovimentacao.produtoId, {
      estoqueAtual: novoEstoque,
    });

    // Adiciona movimentação ao histórico
    setMovimentacoes(prev => [novaMovimentacao, ...prev]);
  }, [buscarProduto, atualizarProduto, setMovimentacoes]);

  // Filtrar movimentações
  const filtrarMovimentacoes = useCallback((filtros: FiltrosMovimentacao): MovimentacaoEstoque[] => {
    let movimentacoesFiltradas = [...movimentacoes];

    // Filtro por produto
    if (filtros.produtoId) {
      movimentacoesFiltradas = movimentacoesFiltradas.filter(mov =>
        mov.produtoId === filtros.produtoId
      );
    }

    // Filtro por tipo
    if (filtros.tipo) {
      movimentacoesFiltradas = movimentacoesFiltradas.filter(mov =>
        mov.tipo === filtros.tipo
      );
    }

    // Filtro por subtipo
    if (filtros.subTipo) {
      movimentacoesFiltradas = movimentacoesFiltradas.filter(mov =>
        mov.subTipo === filtros.subTipo
      );
    }

    // Filtro por data
    if (filtros.dataInicio) {
      movimentacoesFiltradas = movimentacoesFiltradas.filter(mov =>
        mov.data >= filtros.dataInicio!
      );
    }

    if (filtros.dataFim) {
      movimentacoesFiltradas = movimentacoesFiltradas.filter(mov =>
        mov.data <= filtros.dataFim!
      );
    }

    // Ordenação
    if (filtros.ordenarPor) {
      movimentacoesFiltradas.sort((a, b) => {
        let valorA: any, valorB: any;

        switch (filtros.ordenarPor) {
          case 'data':
            valorA = new Date(a.data);
            valorB = new Date(b.data);
            break;
          case 'produto':
            valorA = a.produto?.nome || '';
            valorB = b.produto?.nome || '';
            break;
          case 'quantidade':
            valorA = a.quantidade;
            valorB = b.quantidade;
            break;
          case 'tipo':
            valorA = a.tipo;
            valorB = b.tipo;
            break;
          default:
            return 0;
        }

        if (valorA < valorB) return filtros.ordem === 'desc' ? 1 : -1;
        if (valorA > valorB) return filtros.ordem === 'desc' ? -1 : 1;
        return 0;
      });
    }

    return movimentacoesFiltradas;
  }, [movimentacoes]);

  // Função auxiliar para obter produtos mais movimentados
  const obterProdutosMaisMovimentados = useCallback((movs: MovimentacaoEstoque[]) => {
    const contadorProdutos = movs.reduce((acc, mov) => {
      acc[mov.produtoId] = (acc[mov.produtoId] || 0) + mov.quantidade;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(contadorProdutos)
      .map(([produtoId, quantidade]) => ({ produtoId, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 10);
  }, []);

  // Obter movimentações por produto
  const obterMovimentacoesPorProduto = useCallback((produtoId: string): MovimentacaoEstoque[] => {
    return movimentacoes
      .filter(mov => mov.produtoId === produtoId)
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  }, [movimentacoes]);

  // Estatísticas das movimentações (memoizadas)
  const estatisticas = useMemo(() => {
    const hoje = new Date();
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

    const movimentacoesMes = movimentacoes.filter(mov => {
      const dataMovimentacao = new Date(mov.data);
      return dataMovimentacao >= inicioMes && dataMovimentacao <= fimMes;
    });

    const entradas = movimentacoesMes.filter(mov => mov.tipo === TipoMovimentacao.ENTRADA);
    const saidas = movimentacoesMes.filter(mov => mov.tipo === TipoMovimentacao.SAIDA);

    return {
      totalMovimentacoes: movimentacoes.length,
      movimentacoesMes: movimentacoesMes.length,
      entradasMes: entradas.length,
      saidasMes: saidas.length,
      valorEntradasMes: entradas.reduce((total, mov) => total + (mov.valorTotal || 0), 0),
      valorSaidasMes: saidas.reduce((total, mov) => total + (mov.valorTotal || 0), 0),
      produtosMaisMovimentados: obterProdutosMaisMovimentados(movimentacoesMes),
    };
  }, [movimentacoes, obterProdutosMaisMovimentados]);

  return {
    movimentacoes,
    adicionarMovimentacao,
    filtrarMovimentacoes,
    obterMovimentacoesPorProduto,
    loading,
    error,
    estatisticas,
  };
}