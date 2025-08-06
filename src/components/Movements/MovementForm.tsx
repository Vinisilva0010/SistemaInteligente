/**
 * Formulário para registrar movimentações de estoque
 */

'use client';

import { useState, useEffect } from 'react';
import { 
  FormularioMovimentacao, 
  TipoMovimentacao, 
  TipoEntrada, 
  TipoSaida,
  Produto 
} from '@/types';
import { useProdutos } from '@/hooks/useProdutos';
import { formatarMoeda, formatarDataInput } from '@/utils/formatters';
import { FiSave, FiX, FiPackage, FiAlertTriangle } from 'react-icons/fi';

interface MovementFormProps {
  onSave: (movimentacao: FormularioMovimentacao) => void;
  onCancel: () => void;
  isOpen: boolean;
  produtoPreSelecionado?: string;
}

const tiposEntrada = [
  { value: TipoEntrada.COMPRA, label: 'Compra' },
  { value: TipoEntrada.DEVOLUCAO, label: 'Devolução' },
  { value: TipoEntrada.AJUSTE_POSITIVO, label: 'Ajuste Positivo' },
];

const tiposSaida = [
  { value: TipoSaida.VENDA, label: 'Venda' },
  { value: TipoSaida.PERDA, label: 'Perda' },
  { value: TipoSaida.USO_INTERNO, label: 'Uso Interno' },
  { value: TipoSaida.AJUSTE_NEGATIVO, label: 'Ajuste Negativo' },
];

export default function MovementForm({ 
  onSave, 
  onCancel, 
  isOpen, 
  produtoPreSelecionado 
}: MovementFormProps) {
  const { produtos, buscarProduto } = useProdutos();
  
  const [formData, setFormData] = useState<FormularioMovimentacao>({
    produtoId: '',
    tipo: TipoMovimentacao.ENTRADA,
    subTipo: TipoEntrada.COMPRA,
    quantidade: 0,
    valorUnitario: 0,
    data: formatarDataInput(new Date()),
    observacao: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | undefined>();

  // Reset form quando abrir/fechar
  useEffect(() => {
    if (isOpen) {
      setFormData({
        produtoId: produtoPreSelecionado || '',
        tipo: TipoMovimentacao.ENTRADA,
        subTipo: TipoEntrada.COMPRA,
        quantidade: 0,
        valorUnitario: 0,
        data: formatarDataInput(new Date()),
        observacao: '',
      });
      setErrors({});
      
      if (produtoPreSelecionado) {
        const produto = buscarProduto(produtoPreSelecionado);
        setProdutoSelecionado(produto);
      }
    }
  }, [isOpen, produtoPreSelecionado, buscarProduto]);

  // Atualiza produto selecionado quando muda no form
  useEffect(() => {
    if (formData.produtoId) {
      const produto = buscarProduto(formData.produtoId);
      setProdutoSelecionado(produto);
      
      // Define valor unitário padrão baseado no tipo
      if (produto && formData.valorUnitario === 0) {
        const valorPadrao = formData.tipo === TipoMovimentacao.ENTRADA 
          ? produto.precoCompra 
          : produto.precoVenda;
        setFormData(prev => ({ ...prev, valorUnitario: valorPadrao }));
      }
    } else {
      setProdutoSelecionado(undefined);
    }
  }, [formData.produtoId, formData.tipo, buscarProduto]);

  // Atualiza subtipo quando tipo muda
  useEffect(() => {
    const novoSubTipo = formData.tipo === TipoMovimentacao.ENTRADA 
      ? TipoEntrada.COMPRA 
      : TipoSaida.VENDA;
    
    setFormData(prev => ({ ...prev, subTipo: novoSubTipo }));
  }, [formData.tipo]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));

    // Remove erro quando campo é alterado
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.produtoId) {
      newErrors.produtoId = 'Produto é obrigatório';
    }

    if (formData.quantidade <= 0) {
      newErrors.quantidade = 'Quantidade deve ser maior que zero';
    }

    if (!formData.data) {
      newErrors.data = 'Data é obrigatória';
    }

    // Validação específica para saída
    if (formData.tipo === TipoMovimentacao.SAIDA && produtoSelecionado) {
      if (formData.quantidade > produtoSelecionado.estoqueAtual) {
        newErrors.quantidade = `Quantidade maior que estoque atual (${produtoSelecionado.estoqueAtual})`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSave(formData);
    } catch (error) {
      console.error('Erro ao salvar movimentação:', error);
      if (error instanceof Error) {
        alert(error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const calcularNovoEstoque = () => {
    if (!produtoSelecionado || formData.quantidade <= 0) return null;
    
    const estoqueAtual = produtoSelecionado.estoqueAtual;
    const novoEstoque = formData.tipo === TipoMovimentacao.ENTRADA
      ? estoqueAtual + formData.quantidade
      : estoqueAtual - formData.quantidade;
    
    return novoEstoque;
  };

  const novoEstoque = calcularNovoEstoque();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onCancel} />
        
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg">
          <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Nova Movimentação
              </h2>
              <button
                type="button"
                onClick={onCancel}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Produto */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Produto *
                </label>
                <select
                  name="produtoId"
                  value={formData.produtoId}
                  onChange={handleInputChange}
                  className={`input-field ${errors.produtoId ? 'border-red-500' : ''}`}
                  disabled={!!produtoPreSelecionado}
                >
                  <option value="">Selecione um produto</option>
                  {produtos.map(produto => (
                    <option key={produto.id} value={produto.id}>
                      {produto.nome} - {produto.codigo} (Estoque: {produto.estoqueAtual})
                    </option>
                  ))}
                </select>
                {errors.produtoId && <p className="text-red-500 text-xs mt-1">{errors.produtoId}</p>}
              </div>

              {/* Info do produto selecionado */}
              {produtoSelecionado && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center mb-2">
                    <FiPackage className="w-5 h-5 text-blue-600 mr-2" />
                    <h4 className="font-medium text-blue-900">{produtoSelecionado.nome}</h4>
                  </div>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p>Estoque atual: {produtoSelecionado.estoqueAtual} {produtoSelecionado.unidade}</p>
                    <p>Estoque mínimo: {produtoSelecionado.estoqueMinimo} {produtoSelecionado.unidade}</p>
                    <p>Preço de compra: {formatarMoeda(produtoSelecionado.precoCompra)}</p>
                    <p>Preço de venda: {formatarMoeda(produtoSelecionado.precoVenda)}</p>
                  </div>
                </div>
              )}

              {/* Tipo de movimentação */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo *
                  </label>
                  <select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value={TipoMovimentacao.ENTRADA}>Entrada</option>
                    <option value={TipoMovimentacao.SAIDA}>Saída</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subtipo *
                  </label>
                  <select
                    name="subTipo"
                    value={formData.subTipo}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    {formData.tipo === TipoMovimentacao.ENTRADA
                      ? tiposEntrada.map(tipo => (
                          <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                        ))
                      : tiposSaida.map(tipo => (
                          <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                        ))
                    }
                  </select>
                </div>
              </div>

              {/* Quantidade e valor */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantidade *
                  </label>
                  <input
                    type="number"
                    name="quantidade"
                    value={formData.quantidade}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    className={`input-field ${errors.quantidade ? 'border-red-500' : ''}`}
                    placeholder="0"
                  />
                  {errors.quantidade && <p className="text-red-500 text-xs mt-1">{errors.quantidade}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor Unitário (R$)
                  </label>
                  <input
                    type="number"
                    name="valorUnitario"
                    value={formData.valorUnitario}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    className="input-field"
                    placeholder="0,00"
                  />
                </div>
              </div>

              {/* Data */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data *
                </label>
                <input
                  type="date"
                  name="data"
                  value={formData.data}
                  onChange={handleInputChange}
                  className={`input-field ${errors.data ? 'border-red-500' : ''}`}
                />
                {errors.data && <p className="text-red-500 text-xs mt-1">{errors.data}</p>}
              </div>

              {/* Observação */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observação
                </label>
                <textarea
                  name="observacao"
                  value={formData.observacao}
                  onChange={handleInputChange}
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Informações adicionais sobre a movimentação..."
                />
              </div>

              {/* Prévia do novo estoque */}
              {novoEstoque !== null && produtoSelecionado && (
                <div className={`p-4 rounded-lg ${novoEstoque < 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                  <div className="flex items-center">
                    {novoEstoque < 0 && <FiAlertTriangle className="w-5 h-5 text-red-600 mr-2" />}
                    <div>
                      <p className={`font-medium ${novoEstoque < 0 ? 'text-red-800' : 'text-green-800'}`}>
                        Novo estoque: {novoEstoque} {produtoSelecionado.unidade}
                      </p>
                      {novoEstoque < 0 && (
                        <p className="text-red-600 text-sm">
                          ⚠️ Esta movimentação deixará o estoque negativo
                        </p>
                      )}
                      {novoEstoque < produtoSelecionado.estoqueMinimo && novoEstoque >= 0 && (
                        <p className="text-yellow-600 text-sm">
                          ⚠️ Estoque ficará abaixo do mínimo ({produtoSelecionado.estoqueMinimo})
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Valor total */}
              {formData.quantidade > 0 && (formData.valorUnitario || 0) > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-lg font-semibold text-gray-900">
                    Valor Total: {formatarMoeda(formData.quantidade * (formData.valorUnitario || 0))}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onCancel}
                className="btn-secondary"
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary flex items-center"
                disabled={isSubmitting}
              >
                <FiSave className="w-4 h-4 mr-2" />
                {isSubmitting ? 'Salvando...' : 'Registrar Movimentação'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}