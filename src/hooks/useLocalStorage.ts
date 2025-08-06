/**
 * Hook customizado para gerenciar dados no localStorage
 * Fornece funcionalidade de persistência automática e recuperação de dados
 */

import { useState, useEffect, useCallback } from 'react';
import { UseLocalStorageReturn } from '@/types';

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): UseLocalStorageReturn<T> {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Carrega dados do localStorage na inicialização
  useEffect(() => {
    try {
      setLoading(true);
      const item = window.localStorage.getItem(key);
      
      if (item) {
        const parsedData = JSON.parse(item);
        setData(parsedData);
      } else {
        // Se não existe no localStorage, salva o valor inicial
        window.localStorage.setItem(key, JSON.stringify(initialValue));
        setData(initialValue);
      }
      
      setError(null);
    } catch (err) {
      console.error(`Erro ao carregar dados do localStorage para a chave "${key}":`, err);
      setError('Erro ao carregar dados salvos');
      setData(initialValue);
    } finally {
      setLoading(false);
    }
  }, [key]); // Removido initialValue da dependência para evitar loops

  // Função para atualizar dados
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      setData(prevData => {
        const newData = typeof value === 'function' ? (value as (prev: T) => T)(prevData) : value;
        
        // Salva no localStorage
        window.localStorage.setItem(key, JSON.stringify(newData));
        
        setError(null);
        return newData;
      });
    } catch (err) {
      console.error(`Erro ao salvar dados no localStorage para a chave "${key}":`, err);
      setError('Erro ao salvar dados');
    }
  }, [key]);

  // Função para limpar dados
  const clearData = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setData(initialValue);
      setError(null);
    } catch (err) {
      console.error(`Erro ao limpar dados do localStorage para a chave "${key}":`, err);
      setError('Erro ao limpar dados');
    }
  }, [key]);

  return {
    data,
    setData: setValue,
    loading,
    error,
    clearData,
  };
}