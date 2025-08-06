/**
 * Formulário para cadastro e edição de produtos
 */

'use client';

import { useState, useEffect } from 'react';
import { FormularioProduto, Produto } from '@/types';
import { gerarCodigoProduto, validarCodigoUnico } from '@/utils/formatters';
import { useProdutos } from '@/hooks/useProdutos';
import { FiSave, FiX, FiUpload } from 'react-icons/fi';

interface ProductFormProps {
  produto?: Produto;
  onSave: (produto: FormularioProduto) => void;
  onCancel: () => void;
  isOpen: boolean;
}

const categoriasDisponiveis = [
  'Eletrônicos',
  'Escritório',
  'Limpeza',
  'Alimentação',
  'Medicamentos',
  'Vestuário',
  'Ferramentas',
  'Outros'
];

const unidadesDisponiveis = [
  'UN', // Unidade
  'PC', // Peça
  'KG', // Quilograma
  'G',  // Grama
  'L',  // Litro
  'ML', // Mililitro
  'M',  // Metro
  'CM', // Centímetro
  'CX', // Caixa
  'PCT', // Pacote
];

export default function ProductForm({ produto, onSave, onCancel, isOpen }: ProductFormProps) {
  const { produtos } = useProdutos();
  const [formData, setFormData] = useState<FormularioProduto>({
    nome: '',
    codigo: '',
    categoria: '',
    unidade: 'UN',
    precoCompra: 0,
    precoVenda: 0,
    estoqueAtual: 0,
    estoqueMinimo: 0,
    observacoes: '',
    foto: '',
    ativo: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preenche o formulário quando recebe um produto para edição
  useEffect(() => {
    if (produto) {
      setFormData({
        nome: produto.nome,
        codigo: produto.codigo,
        categoria: produto.categoria,
        unidade: produto.unidade,
        precoCompra: produto.precoCompra,
        precoVenda: produto.precoVenda,
        estoqueAtual: produto.estoqueAtual,
        estoqueMinimo: produto.estoqueMinimo,
        observacoes: produto.observacoes || '',
        foto: produto.foto || '',
        ativo: produto.ativo,
      });
    } else {
      // Reset para novo produto
      setFormData({
        nome: '',
        codigo: '',
        categoria: '',
        unidade: 'UN',
        precoCompra: 0,
        precoVenda: 0,
        estoqueAtual: 0,
        estoqueMinimo: 0,
        observacoes: '',
        foto: '',
        ativo: true,
      });
    }
    setErrors({});
  }, [produto, isOpen]);

  // Gera código automático quando nome e categoria são preenchidos
  useEffect(() => {
    if (formData.nome && formData.categoria && !produto) {
      const novocodigo = gerarCodigoProduto(formData.nome, formData.categoria);
      setFormData(prev => ({ ...prev, codigo: novocodigo }));
    }
  }, [formData.nome, formData.categoria, produto]);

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

    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }

    if (!formData.codigo.trim()) {
      newErrors.codigo = 'Código é obrigatório';
    } else if (!validarCodigoUnico(formData.codigo, produtos, produto?.id)) {
      newErrors.codigo = 'Este código já está em uso';
    }

    if (!formData.categoria) {
      newErrors.categoria = 'Categoria é obrigatória';
    }

    if (formData.precoCompra < 0) {
      newErrors.precoCompra = 'Preço de compra não pode ser negativo';
    }

    if (formData.precoVenda < 0) {
      newErrors.precoVenda = 'Preço de venda não pode ser negativo';
    }

    if (formData.precoVenda < formData.precoCompra) {
      newErrors.precoVenda = 'Preço de venda deve ser maior que o de compra';
    }

    if (formData.estoqueMinimo < 0) {
      newErrors.estoqueMinimo = 'Estoque mínimo não pode ser negativo';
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
      console.error('Erro ao salvar produto:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onCancel} />
        
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl">
          <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {produto ? 'Editar Produto' : 'Cadastrar Novo Produto'}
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
              {/* Linha 1: Nome e Código */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do Produto *
                  </label>
                  <input
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={handleInputChange}
                    className={`input-field ${errors.nome ? 'border-red-500' : ''}`}
                    placeholder="Ex: Caneta Azul BIC"
                  />
                  {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código *
                  </label>
                  <input
                    type="text"
                    name="codigo"
                    value={formData.codigo}
                    onChange={handleInputChange}
                    className={`input-field ${errors.codigo ? 'border-red-500' : ''}`}
                    placeholder="Ex: ESCAN001"
                  />
                  {errors.codigo && <p className="text-red-500 text-xs mt-1">{errors.codigo}</p>}
                </div>
              </div>

              {/* Linha 2: Categoria e Unidade */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoria *
                  </label>
                  <select
                    name="categoria"
                    value={formData.categoria}
                    onChange={handleInputChange}
                    className={`input-field ${errors.categoria ? 'border-red-500' : ''}`}
                  >
                    <option value="">Selecione uma categoria</option>
                    {categoriasDisponiveis.map(categoria => (
                      <option key={categoria} value={categoria}>{categoria}</option>
                    ))}
                  </select>
                  {errors.categoria && <p className="text-red-500 text-xs mt-1">{errors.categoria}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unidade
                  </label>
                  <select
                    name="unidade"
                    value={formData.unidade}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    {unidadesDisponiveis.map(unidade => (
                      <option key={unidade} value={unidade}>{unidade}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Linha 3: Preços */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preço de Compra (R$)
                  </label>
                  <input
                    type="number"
                    name="precoCompra"
                    value={formData.precoCompra}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    className={`input-field ${errors.precoCompra ? 'border-red-500' : ''}`}
                    placeholder="0,00"
                  />
                  {errors.precoCompra && <p className="text-red-500 text-xs mt-1">{errors.precoCompra}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preço de Venda (R$)
                  </label>
                  <input
                    type="number"
                    name="precoVenda"
                    value={formData.precoVenda}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    className={`input-field ${errors.precoVenda ? 'border-red-500' : ''}`}
                    placeholder="0,00"
                  />
                  {errors.precoVenda && <p className="text-red-500 text-xs mt-1">{errors.precoVenda}</p>}
                </div>
              </div>

              {/* Linha 4: Estoques */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estoque Atual
                  </label>
                  <input
                    type="number"
                    name="estoqueAtual"
                    value={formData.estoqueAtual}
                    onChange={handleInputChange}
                    min="0"
                    className="input-field"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estoque Mínimo
                  </label>
                  <input
                    type="number"
                    name="estoqueMinimo"
                    value={formData.estoqueMinimo}
                    onChange={handleInputChange}
                    min="0"
                    className={`input-field ${errors.estoqueMinimo ? 'border-red-500' : ''}`}
                    placeholder="0"
                  />
                  {errors.estoqueMinimo && <p className="text-red-500 text-xs mt-1">{errors.estoqueMinimo}</p>}
                </div>
              </div>

              {/* Observações */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <textarea
                  name="observacoes"
                  value={formData.observacoes}
                  onChange={handleInputChange}
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Informações adicionais sobre o produto..."
                />
              </div>

              {/* Upload de foto (placeholder) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foto do Produto
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">
                    Clique para adicionar uma foto ou arraste aqui
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PNG, JPG até 2MB
                  </p>
                </div>
              </div>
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
                {isSubmitting ? 'Salvando...' : 'Salvar Produto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}