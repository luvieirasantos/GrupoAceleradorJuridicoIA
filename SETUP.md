# 🚀 Setup do Projeto - Orion Prospect AI

## 📋 Pré-requisitos

### Node.js
Este projeto requer **Node.js versão 22.0.0 ou superior**.

**Versão recomendada: Node.js 24.0.0 (Latest)**

### Verificar versão instalada
```bash
node --version
npm --version
```

### Instalar Node.js (se necessário)

#### Opção 1: Download direto
- Baixe o Node.js 24.x em: https://nodejs.org/
- Instale seguindo as instruções do instalador

#### Opção 2: Usando NVM (recomendado)
```bash
# Windows (nvm-windows)
nvm install 24.0.0
nvm use 24.0.0

# Linux/Mac
nvm install
nvm use
```

## 🔧 Instalação

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd grupoaceleradorjuridicoia
```

### 2. Limpe o cache do npm (recomendado)
```bash
npm cache clean --force
```

### 3. Remova node_modules e lockfile antigos (se existirem)
```bash
# Windows PowerShell
Remove-Item -Recurse -Force node_modules, package-lock.json

# Linux/Mac/Git Bash
rm -rf node_modules package-lock.json
```

### 4. Instale as dependências
```bash
npm install
```

### 5. Configure as variáveis de ambiente
Crie um arquivo `.env.local` na raiz do projeto:
```env
NEXT_PUBLIC_API_URL=https://saas-backend-production-58cb.up.railway.app
```

## ▶️ Executar o projeto

### Modo Desenvolvimento
```bash
npm run dev
```
Acesse: http://localhost:3000

### Build de Produção
```bash
npm run build
npm start
```

## 🐛 Solução de Problemas

### Erro: "DLL initialization routine failed" ou "turbo.createProject is not supported"

**Causa**: Incompatibilidade entre Node.js e Next.js

**Solução**:
1. Verifique se está usando Node.js 22.0.0 ou superior (recomendado 24.0.0)
2. Limpe o cache e reinstale as dependências:
```bash
npm cache clean --force
rm -rf node_modules package-lock.json .next
npm install
```

### Erro: "Cannot find module" ou erros de TypeScript

**Solução**:
```bash
# Reinstale as dependências
npm install

# Se persistir, tente:
npm install --legacy-peer-deps
```

## 📦 Dependências Principais

- **Next.js 16.0.1** - Framework React (latest)
- **React 19.2.0** - Biblioteca UI (latest)
- **TypeScript 5.x** - Tipagem estática
- **Tailwind CSS 4.x** - Framework CSS
- **Radix UI** - Componentes acessíveis
- **CASL** - Gerenciamento de permissões

## 🔄 Atualizar Dependências

Para atualizar as dependências do projeto:
```bash
# Verificar pacotes desatualizados
npm outdated

# Atualizar pacotes (com cuidado)
npm update

# Ou atualizar para latest (não recomendado sem testar)
npm update --latest
```

## 📝 Notas Importantes

1. **Use Node.js 22+ (recomendado 24.0.0)** - Versões anteriores podem ter problemas de compatibilidade
2. **Sempre rode `npm install`** após clonar ou fazer pull de mudanças
3. **Use `npm ci`** em CI/CD para instalação determinística
4. **Mantenha o `.nvmrc`** para consistência de versão entre desenvolvedores
5. **Next.js 16 e React 19** - São as versões mais recentes com recursos experimentais
