# 📦 Sistema de Controle de Estoque

Um sistema web completo para controle de estoque empresarial, desenvolvido com **Next.js**, **TypeScript** e **TailwindCSS**. Este sistema funciona 100% no frontend, utilizando `localStorage` para persistência de dados, sendo ideal para pequenas e médias empresas.

## ✨ Funcionalidades

### 🎯 Módulos Principais

1. **Dashboard**
   - Visão geral do sistema
   - Estatísticas em tempo real
   - Alertas importantes
   - Ações rápidas

2. **Cadastro de Produtos**
   - CRUD completo de produtos
   - Campos: Nome, Código, Categoria, Unidade, Preços, Estoque, Observações
   - Validação automática de códigos únicos
   - Geração automática de códigos
   - Categorização de produtos

3. **Movimentação de Estoque**
   - Registro de entradas e saídas
   - Tipos: Compra, Venda, Devolução, Perda, Uso Interno, Ajustes
   - Atualização automática do estoque
   - Histórico completo de movimentações
   - Validação de estoque disponível

4. **Controle de Estoque**
   - Visão consolidada dos níveis de estoque
   - Indicadores visuais de status
   - Filtros avançados
   - Detalhes por produto

5. **Relatórios e Gráficos**
   - Gráficos interativos com Recharts
   - Produtos mais movimentados
   - Evolução do estoque
   - Análise por categorias
   - Exportação de dados

6. **Sistema de Alertas**
   - Produtos com estoque baixo/crítico
   - Produtos sem movimentação
   - Classificação por prioridade
   - Notificações visuais

### 🔧 Características Técnicas

- **Frontend**: Next.js 14 com App Router
- **Linguagem**: TypeScript para tipagem forte
- **Estilização**: TailwindCSS com tema personalizado
- **Gráficos**: Recharts para visualizações
- **Ícones**: React Icons (Feather Icons)
- **Estado**: React Hooks + Context (localStorage)
- **Responsivo**: Design adaptável para mobile/tablet/desktop

## 🚀 Como Executar

### Pré-requisitos
- Node.js 16+ 
- npm ou yarn

### Instalação

1. Clone o repositório:
```bash
git clone [seu-repositorio]
cd sistema-controle-estoque
```

2. Instale as dependências:
```bash
npm install
# ou
yarn install
```

3. Execute o projeto:
```bash
npm run dev
# ou
yarn dev
```

4. Acesse no navegador:
```
http://localhost:3000
```

## 📱 Navegação

### Páginas Principais
- `/` - Dashboard principal
- `/produtos` - Gerenciamento de produtos
- `/movimentacoes` - Histórico de movimentações
- `/estoque` - Controle consolidado de estoque
- `/relatorios` - Relatórios e gráficos
- `/alertas` - Alertas do sistema

## 🎨 Interface

### Design System
- **Cores primárias**: Azul (#3B82F6)
- **Cores de status**: 
  - Verde (Normal/Sucesso)
  - Amarelo (Atenção/Baixo)
  - Vermelho (Crítico/Erro)
- **Tipografia**: Inter (Google Fonts)
- **Componentes**: Cards, botões, formulários padronizados

### Responsividade
- **Mobile First**: Layout otimizado para celular
- **Breakpoints**: 
  - SM: 640px+
  - MD: 768px+
  - LG: 1024px+
  - XL: 1280px+

## 💾 Armazenamento

### LocalStorage
O sistema utiliza o localStorage do navegador para persistir dados:

- `estoque_produtos` - Dados dos produtos cadastrados
- `estoque_movimentacoes` - Histórico de movimentações

### Backup e Exportação
- Exportação de dados em JSON
- Exportação de relatórios em CSV
- Backup automático no localStorage

## 🔒 Validações

### Produtos
- Nome obrigatório
- Código único obrigatório
- Categoria obrigatória
- Preços não negativos
- Preço de venda ≥ preço de compra
- Estoque mínimo ≥ 0

### Movimentações
- Produto obrigatório
- Quantidade > 0
- Data obrigatória
- Validação de estoque para saídas
- Confirmação para estoque negativo

## 📊 Relatórios Disponíveis

1. **Gráfico de Pizza**: Entradas vs Saídas
2. **Gráfico de Barras**: Produtos mais movimentados
3. **Gráfico de Barras**: Produtos por categoria
4. **Gráfico de Linha**: Evolução do estoque
5. **Métricas**: Cards com estatísticas principais

## 🚨 Sistema de Alertas

### Tipos de Alerta
- **Estoque Zerado** (Prioridade Alta)
- **Estoque Crítico** (Prioridade Alta) 
- **Estoque Baixo** (Prioridade Média)
- **Produto Parado** (Prioridade Baixa) - Sem movimentação há 90+ dias

### Indicadores Visuais
- Badges coloridos por status
- Notificações no header
- Contadores em tempo real

## 🎯 Casos de Uso

### Para Pequenas Empresas
- Controle básico de estoque
- Acompanhamento de vendas
- Relatórios simples
- Sem necessidade de servidor

### Para Médias Empresas
- Gestão de múltiplas categorias
- Análises de giro de estoque
- Controle de fornecedores (observações)
- Exportação para outros sistemas

## 🔧 Personalização

### Categorias
Edite em `src/components/Products/ProductForm.tsx`:
```typescript
const categoriasDisponiveis = [
  'Eletrônicos',
  'Escritório', 
  // Adicione suas categorias
];
```

### Unidades
Edite em `src/components/Products/ProductForm.tsx`:
```typescript
const unidadesDisponiveis = [
  'UN', 'PC', 'KG', 'L',
  // Adicione suas unidades
];
```

### Cores e Temas
Edite em `tailwind.config.js` para personalizar cores e tema.

## 🐛 Limitações Conhecidas

1. **Dados locais**: Dados ficam apenas no navegador
2. **Sem sync**: Não sincroniza entre dispositivos
3. **Sem backup automático**: Usuário deve exportar manualmente
4. **Limite do localStorage**: Aproximadamente 5-10MB por domínio

## 🔮 Futuras Melhorias

- [ ] Integração com APIs externas
- [ ] Sistema de usuários
- [ ] Backup automático na nuvem
- [ ] Código de barras
- [ ] Impressão de etiquetas
- [ ] Integração com e-commerce
- [ ] App mobile (React Native)

## 🤝 Contribuição

Este é um projeto open-source. Contribuições são bem-vindas!

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Desenvolvido para Empresas Reais

Este sistema foi desenvolvido pensando em **empresas reais** que precisam de uma solução **simples**, **rápida** e **eficiente** para controle de estoque, sem depender de sistemas caros ou complexos.

**Características para uso empresarial:**
- ✅ Interface intuitiva
- ✅ Dados seguros no navegador
- ✅ Sem mensalidades ou dependências
- ✅ Funciona offline
- ✅ Fácil de usar e treinar funcionários
- ✅ Relatórios profissionais
- ✅ Exportação de dados

---

**📧 Suporte**: Entre em contato para customizações empresariais ou dúvidas sobre implementação.