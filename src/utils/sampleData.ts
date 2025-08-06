/**
 * Dados de exemplo para demonstração do sistema
 */

import { Produto, MovimentacaoEstoque, TipoMovimentacao, TipoEntrada, TipoSaida } from '@/types';
import { v4 as uuidv4 } from 'uuid';

// Produtos de exemplo
export const produtosExemplo: Produto[] = [
  {
    id: uuidv4(),
    nome: 'Caneta Esferográfica Azul',
    codigo: 'ESC001',
    categoria: 'Escritório',
    unidade: 'UN',
    precoCompra: 1.50,
    precoVenda: 2.50,
    estoqueAtual: 150,
    estoqueMinimo: 50,
    observacoes: 'Caneta básica para uso geral',
    ativo: true,
    dataCriacao: new Date().toISOString(),
    dataAtualizacao: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    nome: 'Notebook Dell Inspiron 15',
    codigo: 'ELE001',
    categoria: 'Eletrônicos',
    unidade: 'UN',
    precoCompra: 2500.00,
    precoVenda: 3200.00,
    estoqueAtual: 5,
    estoqueMinimo: 2,
    observacoes: 'Notebook para uso corporativo',
    ativo: true,
    dataCriacao: new Date().toISOString(),
    dataAtualizacao: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    nome: 'Detergente Neutro 500ml',
    codigo: 'LIM001',
    categoria: 'Limpeza',
    unidade: 'UN',
    precoCompra: 3.20,
    precoVenda: 4.50,
    estoqueAtual: 25,
    estoqueMinimo: 30,
    observacoes: 'Para limpeza geral',
    ativo: true,
    dataCriacao: new Date().toISOString(),
    dataAtualizacao: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    nome: 'Papel A4 75g Resma',
    codigo: 'ESC002',
    categoria: 'Escritório',
    unidade: 'PCT',
    precoCompra: 18.00,
    precoVenda: 25.00,
    estoqueAtual: 0,
    estoqueMinimo: 10,
    observacoes: 'Papel para impressora',
    ativo: true,
    dataCriacao: new Date().toISOString(),
    dataAtualizacao: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    nome: 'Mouse Óptico USB',
    codigo: 'ELE002',
    categoria: 'Eletrônicos',
    unidade: 'UN',
    precoCompra: 15.00,
    precoVenda: 25.00,
    estoqueAtual: 8,
    estoqueMinimo: 5,
    observacoes: 'Mouse básico para computador',
    ativo: true,
    dataCriacao: new Date().toISOString(),
    dataAtualizacao: new Date().toISOString(),
  }
];

// Função para gerar movimentações de exemplo
export function gerarMovimentacoesExemplo(produtos: Produto[]): MovimentacaoEstoque[] {
  const movimentacoes: MovimentacaoEstoque[] = [];
  
  produtos.forEach(produto => {
    // Gerar algumas movimentações para cada produto
    const numeroMovimentacoes = Math.floor(Math.random() * 5) + 2; // 2 a 6 movimentações
    
    for (let i = 0; i < numeroMovimentacoes; i++) {
      const dataMovimentacao = new Date();
      dataMovimentacao.setDate(dataMovimentacao.getDate() - Math.floor(Math.random() * 30)); // Últimos 30 dias
      
      const isEntrada = Math.random() > 0.4; // 60% de chance de ser entrada
      const quantidade = Math.floor(Math.random() * 20) + 1; // 1 a 20 unidades
      
      const movimentacao: MovimentacaoEstoque = {
        id: uuidv4(),
        produtoId: produto.id,
        tipo: isEntrada ? TipoMovimentacao.ENTRADA : TipoMovimentacao.SAIDA,
        subTipo: isEntrada 
          ? Math.random() > 0.7 ? TipoEntrada.DEVOLUCAO : TipoEntrada.COMPRA
          : Math.random() > 0.8 ? TipoSaida.PERDA : TipoSaida.VENDA,
        quantidade,
        valorUnitario: isEntrada ? produto.precoCompra : produto.precoVenda,
        valorTotal: quantidade * (isEntrada ? produto.precoCompra : produto.precoVenda),
        data: dataMovimentacao.toISOString(),
        observacao: isEntrada ? 'Reposição de estoque' : 'Saída normal',
        estoqueAnterior: produto.estoqueAtual - (isEntrada ? quantidade : -quantidade),
        estoqueAtual: produto.estoqueAtual,
      };
      
      movimentacoes.push(movimentacao);
    }
  });
  
  return movimentacoes.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
}

// Função para popular dados de exemplo no localStorage
export function popularDadosExemplo() {
  try {
    // Verifica se já existem dados
    const produtosExistentes = localStorage.getItem('estoque_produtos');
    const movimentacoesExistentes = localStorage.getItem('estoque_movimentacoes');
    
    if (produtosExistentes && movimentacoesExistentes) {
      const confirmar = window.confirm(
        'Já existem dados salvos. Deseja substituir pelos dados de exemplo? Isso apagará todos os dados atuais.'
      );
      if (!confirmar) return false;
    }
    
    // Salva produtos de exemplo
    localStorage.setItem('estoque_produtos', JSON.stringify(produtosExemplo));
    
    // Gera e salva movimentações de exemplo
    const movimentacoesExemplo = gerarMovimentacoesExemplo(produtosExemplo);
    localStorage.setItem('estoque_movimentacoes', JSON.stringify(movimentacoesExemplo));
    
    return true;
  } catch (error) {
    console.error('Erro ao popular dados de exemplo:', error);
    return false;
  }
}

// Função para limpar todos os dados
export function limparTodosDados() {
  const confirmar = window.confirm(
    'Tem certeza que deseja apagar TODOS os dados? Esta ação não pode ser desfeita.'
  );
  
  if (confirmar) {
    const confirmarNovamente = window.confirm(
      'ATENÇÃO: Todos os produtos e movimentações serão perdidos permanentemente. Confirma?'
    );
    
    if (confirmarNovamente) {
      localStorage.removeItem('estoque_produtos');
      localStorage.removeItem('estoque_movimentacoes');
      window.location.reload();
      return true;
    }
  }
  
  return false;
}

// Função para fazer backup dos dados
export function fazerBackupDados() {
  try {
    const produtos = localStorage.getItem('estoque_produtos');
    const movimentacoes = localStorage.getItem('estoque_movimentacoes');
    
    const backup = {
      versao: '1.0.0',
      dataBackup: new Date().toISOString(),
      produtos: produtos ? JSON.parse(produtos) : [],
      movimentacoes: movimentacoes ? JSON.parse(movimentacoes) : [],
    };
    
    const dataStr = JSON.stringify(backup, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-estoque-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Erro ao fazer backup:', error);
    return false;
  }
}