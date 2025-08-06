/**
 * Tipos TypeScript para o Sistema de Controle de Estoque
 */

// Enums para diferentes tipos de dados
export enum TipoMovimentacao {
  ENTRADA = 'ENTRADA',
  SAIDA = 'SAIDA'
}

export enum TipoEntrada {
  COMPRA = 'COMPRA',
  DEVOLUCAO = 'DEVOLUCAO',
  AJUSTE_POSITIVO = 'AJUSTE_POSITIVO'
}

export enum TipoSaida {
  VENDA = 'VENDA',
  PERDA = 'PERDA',
  USO_INTERNO = 'USO_INTERNO',
  AJUSTE_NEGATIVO = 'AJUSTE_NEGATIVO'
}

export enum StatusEstoque {
  NORMAL = 'NORMAL',
  BAIXO = 'BAIXO',
  CRITICO = 'CRITICO',
  ZERADO = 'ZERADO'
}

// Interface para Produto
export interface Produto {
  id: string;
  nome: string;
  codigo: string;
  categoria: string;
  unidade: string;
  precoCompra: number;
  precoVenda: number;
  estoqueAtual: number;
  estoqueMinimo: number;
  observacoes?: string;
  foto?: string;
  ativo: boolean;
  dataCriacao: string;
  dataAtualizacao: string;
}

// Interface para Movimentação de Estoque
export interface MovimentacaoEstoque {
  id: string;
  produtoId: string;
  produto?: Produto; // Para joins em relatórios
  tipo: TipoMovimentacao;
  subTipo: TipoEntrada | TipoSaida;
  quantidade: number;
  valorUnitario?: number;
  valorTotal?: number;
  data: string;
  observacao?: string;
  estoqueAnterior: number;
  estoqueAtual: number;
  usuario?: string;
}

// Interface para Filtros de Produto
export interface FiltrosProduto {
  nome?: string;
  codigo?: string;
  categoria?: string;
  status?: StatusEstoque;
  ordenarPor?: 'nome' | 'codigo' | 'categoria' | 'estoque' | 'precoVenda';
  ordem?: 'asc' | 'desc';
}

// Interface para Filtros de Movimentação
export interface FiltrosMovimentacao {
  produtoId?: string;
  tipo?: TipoMovimentacao;
  subTipo?: TipoEntrada | TipoSaida;
  dataInicio?: string;
  dataFim?: string;
  ordenarPor?: 'data' | 'produto' | 'quantidade' | 'tipo';
  ordem?: 'asc' | 'desc';
}

// Interface para Relatórios
export interface RelatorioEstoque {
  produtos: Produto[];
  totalProdutos: number;
  produtosBaixoEstoque: number;
  produtosCriticos: number;
  valorTotalEstoque: number;
  ultimaAtualizacao: string;
}

export interface RelatorioMovimentacao {
  movimentacoes: MovimentacaoEstoque[];
  totalMovimentacoes: number;
  totalEntradas: number;
  totalSaidas: number;
  valorTotalEntradas: number;
  valorTotalSaidas: number;
  periodo: {
    inicio: string;
    fim: string;
  };
}

// Interface para dados de gráficos
export interface DadosGrafico {
  label: string;
  value: number;
  color?: string;
}

// Interface para configurações do sistema
export interface ConfiguracaoSistema {
  diasParaProdutoParado: number;
  moedaPadrao: string;
  formatoData: string;
  backup: {
    automatico: boolean;
    intervalo: number; // em dias
  };
}

// Interface para notificações/alertas
export interface Alerta {
  id: string;
  tipo: 'info' | 'warning' | 'error' | 'success';
  titulo: string;
  mensagem: string;
  data: string;
  lido: boolean;
  produtoId?: string;
}

// Interface para backup/exportação de dados
export interface BackupDados {
  versao: string;
  dataBackup: string;
  produtos: Produto[];
  movimentacoes: MovimentacaoEstoque[];
  configuracoes: ConfiguracaoSistema;
}

// Tipos auxiliares para formulários
export type FormularioProduto = Omit<Produto, 'id' | 'dataCriacao' | 'dataAtualizacao'>;
export type FormularioMovimentacao = Omit<MovimentacaoEstoque, 'id' | 'produto' | 'estoqueAnterior' | 'estoqueAtual'>;

// Tipos para hooks
export interface UseLocalStorageReturn<T> {
  data: T;
  setData: (value: T | ((prev: T) => T)) => void;
  loading: boolean;
  error: string | null;
  clearData: () => void;
}

export interface UseProdutosReturn {
  produtos: Produto[];
  adicionarProduto: (produto: FormularioProduto) => void;
  atualizarProduto: (id: string, produto: Partial<Produto>) => void;
  excluirProduto: (id: string) => void;
  buscarProduto: (id: string) => Produto | undefined;
  filtrarProdutos: (filtros: FiltrosProduto) => Produto[];
  loading: boolean;
  error: string | null;
}

export interface UseMovimentacoesReturn {
  movimentacoes: MovimentacaoEstoque[];
  adicionarMovimentacao: (movimentacao: FormularioMovimentacao) => void;
  filtrarMovimentacoes: (filtros: FiltrosMovimentacao) => MovimentacaoEstoque[];
  obterMovimentacoesPorProduto: (produtoId: string) => MovimentacaoEstoque[];
  loading: boolean;
  error: string | null;
}