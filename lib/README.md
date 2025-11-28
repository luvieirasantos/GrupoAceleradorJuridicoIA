# Arquitetura em Camadas

Este projeto utiliza uma arquitetura em camadas para organizar e separar as responsabilidades do código, facilitando manutenção, testes e escalabilidade.

## Estrutura de Camadas

```
lib/
├── types/           # Camada de Tipos
├── config/          # Camada de Configuração
├── api/             # Camada de Comunicação HTTP
└── services/        # Camada de Serviços (Lógica de Negócio)
```

## 1. Camada de Tipos (`lib/types/`)

Define todas as interfaces e tipos TypeScript usados na aplicação.

**Arquivos:**
- `auth.types.ts` - Tipos relacionados à autenticação
- `index.ts` - Exporta todos os tipos

**Responsabilidades:**
- Definir contratos de dados
- Garantir type-safety em toda a aplicação
- Documentar estruturas de dados

**Exemplo:**
```typescript
import type { LoginCredentials, ApiError } from "@/lib/types"
```

## 2. Camada de Configuração (`lib/config/`)

Centraliza todas as configurações da aplicação.

**Arquivos:**
- `api.config.ts` - Configurações da API (URLs, endpoints, headers)

**Responsabilidades:**
- Definir constantes e configurações
- Centralizar URLs e endpoints
- Facilitar mudanças de ambiente (dev, staging, prod)

**Exemplo:**
```typescript
import { API_ENDPOINTS, API_BASE_URL } from "@/lib/config/api.config"
```

## 3. Camada de Comunicação HTTP (`lib/api/`)

Implementa a comunicação com APIs externas.

**Arquivos:**
- `client.ts` - Cliente HTTP genérico (HttpClient)

**Responsabilidades:**
- Fazer requisições HTTP (GET, POST, PUT, DELETE, PATCH)
- Gerenciar headers e autenticação
- Tratar erros de rede
- Transformar dados entre cliente e servidor

**Características do HttpClient:**
- Singleton pattern
- Suporte a autenticação automática via Bearer token
- Tratamento padronizado de erros
- Métodos tipados com TypeScript

**Exemplo:**
```typescript
import { httpClient } from "@/lib/api/client"

// GET request
const data = await httpClient.get("/users", true) // true = requer autenticação

// POST request
const result = await httpClient.post("/users", { name: "João" })
```

## 4. Camada de Serviços (`lib/services/`)

Implementa a lógica de negócio da aplicação.

**Arquivos:**
- `auth.service.ts` - Serviço de autenticação
- `index.ts` - Exporta todos os serviços

**Responsabilidades:**
- Implementar regras de negócio
- Orquestrar chamadas à API
- Gerenciar estado da aplicação (tokens, cache, etc.)
- Abstrair complexidade para os componentes

**Características:**
- Singleton pattern
- Métodos específicos para cada operação de negócio
- Validação e transformação de dados

**Exemplo:**
```typescript
import { authService } from "@/lib/services"

// Login
await authService.login({ email, password })

// Cadastro
await authService.register({ name, email, password, tenantName })

// Logout
authService.logout()

// Verificar autenticação
const isAuth = authService.isAuthenticated()
```

## Fluxo de Dados

```
Componente UI
    ↓
Serviço (auth.service)
    ↓
Cliente HTTP (httpClient)
    ↓
API Externa
```

### Exemplo Completo:

```typescript
// 1. Componente chama o serviço
const handleLogin = async () => {
  await authService.login({ email, password })
}

// 2. Serviço processa a lógica de negócio
async login(credentials: LoginCredentials) {
  const response = await httpClient.post(
    API_ENDPOINTS.auth.login,
    credentials
  )

  if (response.token) {
    this.setAuthToken(response.token)
  }

  return response
}

// 3. HttpClient faz a requisição
async post(endpoint, body) {
  const url = `${this.baseURL}${endpoint}`
  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: this.getHeaders()
  })

  return response.json()
}
```

## Benefícios da Arquitetura

### 1. Separação de Responsabilidades
Cada camada tem uma função específica, facilitando manutenção e compreensão do código.

### 2. Reutilização
Serviços e cliente HTTP podem ser usados em múltiplos componentes sem duplicação de código.

### 3. Testabilidade
Cada camada pode ser testada independentemente com mocks.

### 4. Manutenibilidade
Mudanças na API afetam apenas as camadas inferiores, protegendo os componentes.

### 5. Type Safety
TypeScript garante contratos de dados em todas as camadas.

### 6. Escalabilidade
Fácil adicionar novos serviços, endpoints e funcionalidades.

## Como Adicionar um Novo Serviço

### 1. Criar os tipos

```typescript
// lib/types/user.types.ts
export interface User {
  id: string
  name: string
  email: string
}
```

### 2. Adicionar endpoints

```typescript
// lib/config/api.config.ts
export const API_ENDPOINTS = {
  users: {
    getAll: "/users",
    getById: (id: string) => `/users/${id}`,
  }
}
```

### 3. Criar o serviço

```typescript
// lib/services/user.service.ts
import { httpClient } from "@/lib/api/client"
import { API_ENDPOINTS } from "@/lib/config/api.config"

class UserService {
  async getAll() {
    return httpClient.get(API_ENDPOINTS.users.getAll, true)
  }

  async getById(id: string) {
    return httpClient.get(API_ENDPOINTS.users.getById(id), true)
  }
}

export const userService = new UserService()
```

### 4. Exportar o serviço

```typescript
// lib/services/index.ts
export { authService } from "./auth.service"
export { userService } from "./user.service" // Novo
```

### 5. Usar no componente

```typescript
import { userService } from "@/lib/services"

const users = await userService.getAll()
```

## Boas Práticas

1. **Nunca faça chamadas `fetch` diretamente nos componentes** - Use sempre os serviços
2. **Centralize configurações** - URLs, tokens, etc. devem estar em `lib/config`
3. **Use tipos TypeScript** - Todos os dados devem ser tipados
4. **Trate erros adequadamente** - Use try/catch e ApiError
5. **Mantenha serviços focados** - Um serviço por domínio (auth, users, etc.)
6. **Documente o código** - Use JSDoc para descrever funções e parâmetros
