# 🚀 Scripts e Comandos Rápidos

## ⚡ Comandos Principais

### Instalação e Execução
```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build de produção
npm run build

# Executar produção
npm start

# Linter
npm run lint
```

### Comandos de Sistema
```bash
# Limpar cache
npm cache clean --force

# Reinstalar tudo
rm -rf node_modules package-lock.json && npm install

# Verificar versões
node --version
npm --version
```

## 🎯 Acesso Rápido

### URLs do Sistema
- **Dashboard**: http://localhost:3000/
- **Produtos**: http://localhost:3000/produtos
- **Movimentações**: http://localhost:3000/movimentacoes
- **Estoque**: http://localhost:3000/estoque
- **Relatórios**: http://localhost:3000/relatorios
- **Alertas**: http://localhost:3000/alertas

## 📦 Primeiros Passos

### Opção 1: Dados de Exemplo
1. Acesse http://localhost:3000
2. Clique em "Carregar Dados de Exemplo"
3. Explore todas as funcionalidades

### Opção 2: Começar do Zero
1. Vá para "Produtos" → "Novo Produto"
2. Cadastre seu primeiro produto
3. Vá para "Movimentações" → "Nova Movimentação"
4. Registre entradas e saídas

## 🔧 Customização Rápida

### Mudar Categorias
Arquivo: `src/components/Products/ProductForm.tsx`
```typescript
const categoriasDisponiveis = [
  'Eletrônicos',
  'Escritório',
  'SUA_CATEGORIA_AQUI', // Adicione aqui
];
```

### Mudar Unidades
Mesmo arquivo:
```typescript
const unidadesDisponiveis = [
  'UN', 'PC', 'KG', 'L',
  'SUA_UNIDADE', // Adicione aqui
];
```

### Mudar Cores
Arquivo: `tailwind.config.js`
```javascript
colors: {
  primary: {
    600: '#SUA_COR_AQUI',
  },
}
```

## 🗄️ Backup e Dados

### Fazer Backup
- No sistema: Dashboard → "Fazer Backup"
- Manual: F12 → Application → Local Storage → Copiar dados

### Restaurar Backup
- Funcionalidade em desenvolvimento
- Manual: Colar dados no Local Storage

### Limpar Dados
- No sistema: Dashboard → "Limpar Dados"
- Manual: F12 → Application → Local Storage → Clear

## 🚨 Solução de Problemas

### Sistema não carrega
```bash
# 1. Verificar porta
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# 2. Usar porta diferente
npm run dev -- --port 3001

# 3. Limpar tudo
rm -rf .next node_modules
npm install
npm run dev
```

### Erro de dependências
```bash
# Verificar compatibilidade
npm ls

# Atualizar dependências
npm update

# Forçar versões
npm install --force
```

### Dados perdidos
1. Não use modo incógnito
2. Não limpe dados do navegador
3. Faça backup regular
4. Use sempre o mesmo navegador

## 📱 Deploy Rápido

### Vercel (Recomendado)
```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Domain customizado
vercel --prod
```

### Netlify
```bash
# Build estático
npm run build
npm run export

# Upload pasta 'out/' no Netlify
```

### Servidor Próprio
```bash
# Build de produção
npm run build

# Copiar arquivos .next/
# Configurar servidor web (Apache/Nginx)
```

## 🎯 Atalhos do Navegador

### Chrome/Edge
- **F12**: Developer Tools
- **Ctrl+Shift+R**: Hard Refresh
- **Ctrl+Shift+Delete**: Limpar dados

### Firefox
- **F12**: Developer Tools
- **Ctrl+F5**: Hard Refresh
- **Ctrl+Shift+Delete**: Limpar dados

## 📊 Monitoramento

### Verificar Performance
1. F12 → Lighthouse → Analyze
2. Network tab para verificar requests
3. Application → Storage para ver dados

### Debug
1. F12 → Console para erros
2. React DevTools (extensão)
3. Network tab para requests

---

**💡 Dica**: Salve este arquivo como referência rápida!