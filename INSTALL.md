# 🚀 Guia de Instalação - Sistema de Controle de Estoque

## ⚡ Instalação Rápida

### 1. Pré-requisitos
- **Node.js** 16.x ou superior ([Download](https://nodejs.org/))
- **npm** ou **yarn** (vem com Node.js)
- Navegador moderno (Chrome, Firefox, Safari, Edge)

### 2. Baixar o Projeto
```bash
# Se você tem o código em um repositório
git clone [URL_DO_REPOSITORIO]
cd sistema-controle-estoque

# Ou se você tem os arquivos em um ZIP
# Extraia o ZIP e navegue até a pasta
```

### 3. Instalar Dependências
```bash
# Usando npm
npm install

# Ou usando yarn
yarn install
```

### 4. Executar o Sistema
```bash
# Usando npm
npm run dev

# Ou usando yarn
yarn dev
```

### 5. Acessar o Sistema
Abra seu navegador e vá para:
```
http://localhost:3000
```

## 🎯 Primeiros Passos

### Opção 1: Usar Dados de Exemplo
1. Acesse o sistema no navegador
2. Na tela inicial, clique em **"Carregar Dados de Exemplo"**
3. Explore todas as funcionalidades com produtos já cadastrados

### Opção 2: Começar do Zero
1. Clique em **"Cadastrar Primeiro Produto"**
2. Preencha as informações do produto
3. Comece a registrar movimentações

## 🔧 Configuração para Produção

### Build de Produção
```bash
# Gerar build otimizado
npm run build

# Executar versão de produção
npm start
```

### Deploy Estático
O sistema pode ser hospedado em qualquer servidor web estático:

```bash
# Gerar arquivos estáticos
npm run build
npm run export

# Os arquivos estarão na pasta 'out/'
```

### Hospedagem Recomendada
- **Vercel** (gratuito) - Ideal para Next.js
- **Netlify** (gratuito)
- **GitHub Pages**
- Qualquer servidor web (Apache, Nginx)

## 📱 Acesso Mobile

O sistema é responsivo e funciona perfeitamente em:
- **Smartphones** (iOS/Android)
- **Tablets**
- **Computadores**

### PWA (Progressive Web App)
Para usar como app no celular:
1. Abra o site no navegador do celular
2. Toque no menu do navegador
3. Escolha "Adicionar à tela inicial"

## 💾 Backup e Segurança

### Backup Automático
O sistema salva automaticamente no navegador, mas é recomendado:

1. **Fazer backup regular** via botão "Exportar Dados"
2. **Não limpar dados do navegador** sem backup
3. **Usar o mesmo navegador** sempre que possível

### Múltiplos Usuários
Para usar em vários computadores:
1. Faça backup no computador A
2. Transfira o arquivo para o computador B
3. Importe os dados (função em desenvolvimento)

## 🚨 Solução de Problemas

### Sistema não carrega
```bash
# Limpar cache do npm
npm cache clean --force

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### Erro de porta ocupada
```bash
# Usar porta diferente
npm run dev -- -p 3001
```

### Dados perdidos
- Verifique se há backups exportados
- Não use "Modo Incógnito" do navegador
- Evite limpar dados do navegador

### Performance lenta
- Use navegador atualizado
- Feche outras abas desnecessárias
- Faça backup e limpe dados antigos

## 🔄 Atualizações

### Atualizar o Sistema
```bash
# Baixar nova versão
git pull origin main

# Atualizar dependências
npm install

# Executar nova versão
npm run dev
```

### Migração de Dados
1. **Antes de atualizar**: Faça backup dos dados
2. **Após atualizar**: Importe os dados se necessário
3. **Teste**: Verifique se tudo funciona

## 💡 Dicas de Uso

### Para Empresas
1. **Treinamento**: Treine funcionários nas funções básicas
2. **Backup diário**: Configure rotina de backup
3. **Categorias**: Defina categorias específicas do seu negócio
4. **Unidades**: Use unidades padrão da sua empresa

### Para Desenvolvedores
1. **Customização**: Edite cores e layouts em `tailwind.config.js`
2. **Categorias**: Modifique listas em `ProductForm.tsx`
3. **Relatórios**: Adicione novos gráficos em `/components/Reports/`
4. **Integrações**: Use hooks existentes para criar novas funcionalidades

## 📞 Suporte

### Problemas Técnicos
1. Consulte o arquivo `README.md`
2. Verifique os logs do navegador (F12)
3. Tente usar dados de exemplo para testar

### Customizações
- O código é open-source e pode ser modificado
- Consulte a documentação do Next.js para mudanças avançadas
- Use TypeScript para manter tipagem segura

## ✅ Checklist de Instalação

- [ ] Node.js instalado
- [ ] Dependências instaladas (`npm install`)
- [ ] Sistema rodando (`npm run dev`)
- [ ] Navegador aberto em `localhost:3000`
- [ ] Dados de exemplo carregados OU primeiro produto cadastrado
- [ ] Primeira movimentação registrada
- [ ] Backup dos dados feito

---

**🎉 Parabéns! Seu sistema está funcionando!**

Para dúvidas específicas, consulte o `README.md` ou a documentação do código.