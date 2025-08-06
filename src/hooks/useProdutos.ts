/**
 * Hook para gerenciar produtos no sistema de estoque
 * Fornece todas as operações CRUD e funcionalidades de filtro/busca
 */

import { useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { 
  Produto, 
  FormularioProduto, 
  FiltrosProduto, 
  UseProdutosReturn,
  StatusEstoque 
} from '@/types';
import { useLocalStorage } from './useLocalStorage';

const PRODUTOS_STORAGE_KEY = 'estoque_produtos';

export function useProdutos() {
  const { data: produtos, setData: setProdutos, loading, error } = useLocalStorage<Produto[]>(
    PRODUTOS_STORAGE_KEY,
    []
  );

  // Adicionar novo produto
  const adicionarProduto = useCallback((formularioProduto: FormularioProduto) => {
    const novoProduto: Produto = {
      ...formularioProduto,
      id: uuidv4(),
      ativo: true,
      dataCriacao: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString(),
    };

    setProdutos(prev => [...prev, novoProduto]);
  }, [setProdutos]);

  // Atualizar produto existente
  const atualizarProduto = useCallback((id: string, dadosAtualizacao: Partial<Produto>) => {
    setProdutos(prev => prev.map(produto => 
      produto.id === id 
        ? { ...produto, ...dadosAtualizacao, dataAtualizacao: new Date().toISOString() }
        : produto
    ));
  }, [setProdutos]);

  // Excluir produto (marca como inativo)
  const excluirProduto = useCallback((id: string) => {
    setProdutos(prev => prev.map(produto =>
      produto.id === id
        ? { ...produto, ativo: false, dataAtualizacao: new Date().toISOString() }
        : produto
    ));
  }, [setProdutos]);

  // Buscar produto por ID
  const buscarProduto = useCallback((id: string): Produto | undefined => {
    return produtos.find(produto => produto.id === id && produto.ativo);
  }, [produtos]);

  // Determinar status do estoque
  const determinarStatusEstoque = useCallback((produto: Produto): StatusEstoque => {
    if (produto.estoqueAtual <= 0) return StatusEstoque.ZERADO;
    if (produto.estoqueAtual <= produto.estoqueMinimo * 0.5) return StatusEstoque.CRITICO;
    if (produto.estoqueAtual <= produto.estoqueMinimo) return StatusEstoque.BAIXO;
    return StatusEstoque.NORMAL;
  }, []);

  // Filtrar produtos com base nos critérios
  const filtrarProdutos = useCallback((filtros: FiltrosProduto): Produto[] => {
    let produtosFiltrados = produtos.filter(produto => produto.ativo);

    // Filtro por nome
    if (filtros.nome) {
      const nomeSearch = filtros.nome.toLowerCase();
      produtosFiltrados = produtosFiltrados.filter(produto =>
        produto.nome.toLowerCase().includes(nomeSearch)
      );
    }

    // Filtro por código
    if (filtros.codigo) {
      const codigoSearch = filtros.codigo.toLowerCase();
      produtosFiltrados = produtosFiltrados.filter(produto =>
        produto.codigo.toLowerCase().includes(codigoSearch)
      );
    }

    // Filtro por categoria
    if (filtros.categoria) {
      produtosFiltrados = produtosFiltrados.filter(produto =>
        produto.categoria === filtros.categoria
      );
    }

    // Filtro por status do estoque
    if (filtros.status) {
      produtosFiltrados = produtosFiltrados.filter(produto =>
        determinarStatusEstoque(produto) === filtros.status
      );
    }

    // Ordenação
    if (filtros.ordenarPor) {
      produtosFiltrados.sort((a, b) => {
        let valorA: any, valorB: any;

        switch (filtros.ordenarPor) {
          case 'nome':
            valorA = a.nome.toLowerCase();
            valorB = b.nome.toLowerCase();
            break;
          case 'codigo':
            valorA = a.codigo.toLowerCase();
            valorB = b.codigo.toLowerCase();
            break;
          case 'categoria':
            valorA = a.categoria.toLowerCase();
            valorB = b.categoria.toLowerCase();
            break;
          case 'estoque':
            valorA = a.estoqueAtual;
            valorB = b.estoqueAtual;
            break;
          case 'precoVenda':
            valorA = a.precoVenda;
            valorB = b.precoVenda;
            break;
          default:
            return 0;
        }

        if (valorA < valorB) return filtros.ordem === 'desc' ? 1 : -1;
        if (valorA > valorB) return filtros.ordem === 'desc' ? -1 : 1;
        return 0;
      });
    }

    return produtosFiltrados;
  }, [produtos, determinarStatusEstoque]);

  // Estatísticas dos produtos (memoizadas para performance)
  const estatisticas = useMemo(() => {
    const produtosAtivos = produtos.filter(p => p.ativo);
    
    return {
      totalProdutos: produtosAtivos.length,
      produtosBaixoEstoque: produtosAtivos.filter(p => 
        determinarStatusEstoque(p) === StatusEstoque.BAIXO
      ).length,
      produtosCriticos: produtosAtivos.filter(p => 
        determinarStatusEstoque(p) === StatusEstoque.CRITICO ||
        determinarStatusEstoque(p) === StatusEstoque.ZERADO
      ).length,
      valorTotalEstoque: produtosAtivos.reduce((total, produto) => 
        total + (produto.estoqueAtual * produto.precoCompra), 0
      ),
      categorias: Array.from(new Set(produtosAtivos.map(p => p.categoria))),
    };
  }, [produtos, determinarStatusEstoque]);

  return {
    produtos: produtos.filter(p => p.ativo),
    adicionarProduto,
    atualizarProduto,
    excluirProduto,
    buscarProduto,
    filtrarProdutos,
    loading,
    error,
    estatisticas,
    determinarStatusEstoque,
  };
}