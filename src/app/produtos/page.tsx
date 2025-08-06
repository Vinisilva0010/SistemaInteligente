/**
 * Página de gerenciamento de produtos
 */

'use client';

import { useState } from 'react';
import { Produto, FiltrosProduto, FormularioProduto } from '@/types';
import { useProdutos } from '@/hooks/useProdutos';
import ProductForm from '@/components/Products/ProductForm';
import ProductList from '@/components/Products/ProductList';
import { FiPlus, FiDownload, FiUpload } from 'react-icons/fi';

export default function ProdutosPage() {
  const { 
    produtos, 
    adicionarProduto, 
    atualizarProduto, 
    excluirProduto,
    filtrarProdutos,
    determinarStatusEstoque,
    estatisticas
  } = useProdutos();

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Produto | undefined>();
  const [filtros, setFiltros] = useState<FiltrosProduto>({});

  // Produtos filtrados
  const produtosFiltrados = filtrarProdutos(filtros);

  const handleAddProduct = () => {
    setEditingProduct(undefined);
    setShowForm(true);
  };

  const handleEditProduct = (produto: Produto) => {
    setEditingProduct(produto);
    setShowForm(true);
  };

  const handleSaveProduct = async (formularioProduto: FormularioProduto) => {
    try {
      if (editingProduct) {
        await atualizarProduto(editingProduct.id, formularioProduto);
      } else {
        await adicionarProduto(formularioProduto);
      }
      setShowForm(false);
      setEditingProduct(undefined);
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      alert('Erro ao salvar produto. Tente novamente.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await excluirProduto(id);
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      alert('Erro ao excluir produto. Tente novamente.');
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(produtos, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produtos-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-600 mt-1">
            Gerencie o cadastro de produtos do seu estoque
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button
            onClick={handleExportData}
            className="btn-secondary flex items-center"
            title="Exportar dados"
          >
            <FiDownload className="w-4 h-4 mr-2" />
            Exportar
          </button>
          <button
            onClick={handleAddProduct}
            className="btn-primary flex items-center"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Novo Produto
          </button>
        </div>
      </div>

      {/* Estatísticas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-2xl font-bold text-blue-600">{estatisticas.totalProdutos}</p>
          <p className="text-sm text-gray-600">Total de Produtos</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-600">{estatisticas.categorias.length}</p>
          <p className="text-sm text-gray-600">Categorias</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-yellow-600">{estatisticas.produtosBaixoEstoque}</p>
          <p className="text-sm text-gray-600">Estoque Baixo</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-red-600">{estatisticas.produtosCriticos}</p>
          <p className="text-sm text-gray-600">Críticos</p>
        </div>
      </div>

      {/* Lista de produtos */}
      <ProductList
        produtos={produtosFiltrados}
        onEdit={handleEditProduct}
        onDelete={handleDeleteProduct}
        filtros={filtros}
        onFiltrosChange={setFiltros}
        determinarStatusEstoque={determinarStatusEstoque}
      />

      {/* Modal do formulário */}
      <ProductForm
        produto={editingProduct}
        onSave={handleSaveProduct}
        onCancel={() => {
          setShowForm(false);
          setEditingProduct(undefined);
        }}
        isOpen={showForm}
      />
    </div>
  );
}