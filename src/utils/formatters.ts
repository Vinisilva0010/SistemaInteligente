/**
 * Utilitários para formatação de dados
 */

// Formatar valor monetário
export const formatarMoeda = (valor: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);
};

// Formatar data
export const formatarData = (data: string | Date, formato: 'curta' | 'longa' = 'curta'): string => {
  const dataObj = typeof data === 'string' ? new Date(data) : data;
  
  if (formato === 'longa') {
    return new Intl.DateTimeFormat('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(dataObj);
  }
  
  return new Intl.DateTimeFormat('pt-BR').format(dataObj);
};

// Formatar data para input HTML
export const formatarDataInput = (data: string | Date): string => {
  const dataObj = typeof data === 'string' ? new Date(data) : data;
  return dataObj.toISOString().split('T')[0];
};

// Formatar número
export const formatarNumero = (numero: number, decimais: number = 2): string => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimais,
    maximumFractionDigits: decimais,
  }).format(numero);
};

// Gerar código único para produto
export const gerarCodigoProduto = (nome: string, categoria: string): string => {
  const prefixoNome = nome.slice(0, 3).toUpperCase();
  const prefixoCategoria = categoria.slice(0, 2).toUpperCase();
  const numero = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  
  return `${prefixoCategoria}${prefixoNome}${numero}`;
};

// Validar código de produto único
export const validarCodigoUnico = (codigo: string, produtos: any[], produtoAtualId?: string): boolean => {
  return !produtos.some(produto => 
    produto.codigo === codigo && produto.id !== produtoAtualId
  );
};

// Calcular diferença em dias
export const calcularDiferencaDias = (dataInicio: string | Date, dataFim: string | Date): number => {
  const inicio = typeof dataInicio === 'string' ? new Date(dataInicio) : dataInicio;
  const fim = typeof dataFim === 'string' ? new Date(dataFim) : dataFim;
  
  const diferencaMs = fim.getTime() - inicio.getTime();
  return Math.floor(diferencaMs / (1000 * 60 * 60 * 24));
};

// Truncar texto
export const truncarTexto = (texto: string, limite: number): string => {
  if (texto.length <= limite) return texto;
  return texto.slice(0, limite) + '...';
};

// Gerar cores para gráficos
export const gerarCoresPadrao = (quantidade: number): string[] => {
  const cores = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#F97316', '#06B6D4', '#84CC16', '#EC4899', '#6366F1',
  ];
  
  const coresResultado = [];
  for (let i = 0; i < quantidade; i++) {
    coresResultado.push(cores[i % cores.length]);
  }
  
  return coresResultado;
};

// Sanitizar string para HTML
export const sanitizarString = (str: string): string => {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};