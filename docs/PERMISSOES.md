# Sistema de Permissões com CASL

Este documento explica como funciona o sistema de permissões da aplicação, implementado com [CASL (Code Access Security Library)](https://casl.js.org/).

## 📚 Índice

1. [Visão Geral](#visão-geral)
2. [Estrutura de Arquivos](#estrutura-de-arquivos)
3. [Roles e Permissões](#roles-e-permissões)
4. [Como Usar](#como-usar)
5. [Como Modificar Permissões](#como-modificar-permissões)
6. [Exemplos Práticos](#exemplos-práticos)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

O sistema de permissões utiliza CASL para controlar o acesso dos usuários a diferentes recursos da aplicação.

**Conceitos principais:**
- **Abilities (Habilidades)**: Define o que um usuário PODE fazer
- **Actions (Ações)**: O que pode ser feito (`view`, `create`, `update`, `delete`, `manage`)
- **Subjects (Recursos)**: O que está sendo acessado (`Dashboard`, `Admin`, `Settings`, etc.)
- **Roles (Papéis)**: O papel do usuário no sistema (`USER`, `ADMIN`, `VENDEDOR`, etc.)

**Fluxo:**
```
Usuário faz login → Role é identificada → Abilities são definidas → Sistema verifica permissões
```

---

## 📁 Estrutura de Arquivos

```
lib/
├── abilities/
│   └── index.ts                    # ⭐ Definições de permissões (PRINCIPAL)
├── providers/
│   ├── index.ts                    # Exportações centralizadas
│   ├── ability-context.tsx         # Contexto React para CASL
│   └── ability-provider.tsx        # Provider do contexto
├── hooks/
│   ├── index.ts                    # Exportações centralizadas
│   └── use-ability.ts              # Hook para verificar permissões
└── types/
    └── permissions.types.ts        # Tipos TypeScript

components/
└── auth/
    ├── index.ts                    # Exportações centralizadas
    └── protected-route.tsx         # Componente para proteger rotas

middleware.ts                       # Middleware de autenticação (Next.js)
```

---

## 👥 Roles e Permissões

### 1️⃣ USER (Usuário Comum)

**Pode visualizar:**
- ✅ Dashboard
- ✅ Mensagens
- ✅ Reuniões
- ✅ Leads Qualificados
- ✅ Leads Desqualificados
- ✅ Clientes
- ✅ Relatórios
- ✅ Configurações
- ✅ Perfil (pode editar o próprio)

**Não pode acessar:**
- ❌ Área de Admin
- ❌ Planos
- ❌ Dashboard de Vendedor

---

### 2️⃣ SYSTEM_ADM (Administrador do Sistema)

**Pode fazer tudo que o USER faz, MAIS:**
- ✅ Ver e gerenciar Planos
- ✅ Acessar área de Admin (`/admin`)
- ✅ Gerenciar Clientes (create, update, delete)
- ✅ Gerenciar Configurações (create, update, delete)

**Não pode acessar:**
- ❌ Dashboard de Vendedor

**Como adicionar um admin:**
- Opção 1: Definir role como `SYSTEM_ADM` no banco de dados
- Opção 2: Adicionar email na lista `ADMIN_EMAILS` em `lib/abilities/index.ts`

---

### 3️⃣ SALES (Vendedor)

**Pode visualizar:**
- ✅ Área de Vendedor (`/admin/vendedor`)

**Não pode acessar:**
- ❌ Dashboard principal
- ❌ Mensagens
- ❌ Leads
- ❌ Clientes
- ❌ Relatórios
- ❌ Configurações
- ❌ Planos
- ❌ Dashboard de Admin (`/admin`)

---

## 🚀 Como Usar

### 1. Verificar permissão em componente (Hook)

```tsx
import { useAbility } from '@/lib/hooks'

function MyComponent() {
  const ability = useAbility()

  if (ability.can('view', 'Dashboard')) {
    return <DashboardContent />
  }

  return <AccessDenied />
}
```

### 2. Verificar permissão declarativa (Componente Can)

```tsx
import { Can } from '@/lib/providers'

function MyComponent() {
  return (
    <>
      <Can I="view" a="Dashboard">
        <DashboardContent />
      </Can>

      <Can I="manage" a="Settings">
        <AdminSettings />
      </Can>
    </>
  )
}
```

### 3. Proteger página inteira (ProtectedRoute)

```tsx
import { ProtectedRoute } from '@/components/auth'

export default function AdminPage() {
  return (
    <ProtectedRoute
      subject="Admin"
      action="view"
      redirectTo="/dashboard"
    >
      <AdminContent />
    </ProtectedRoute>
  )
}
```

### 4. Proteger com fallback (sem redirecionar)

```tsx
import { ProtectedRoute } from '@/components/auth'

export default function SettingsPage() {
  return (
    <ProtectedRoute
      subject="Settings"
      action="manage"
      fallback={<ReadOnlySettings />}
    >
      <EditableSettings />
    </ProtectedRoute>
  )
}
```

---

## ⚙️ Como Modificar Permissões

### 📝 Adicionar/Remover Admin por Email

**Arquivo:** `lib/abilities/index.ts`

```typescript
const ADMIN_EMAILS = [
  'henrique3.terceiro@gmail.com',
  'novo.admin@example.com',  // ← Adicione aqui
]
```

---

### 📝 Modificar Permissões de uma Role

**Arquivo:** `lib/abilities/index.ts`

**Exemplo: Permitir que USER crie relatórios**

```typescript
function defineUserAbilities(builder: AbilityBuilder<AppAbility>) {
  const { can } = builder

  // Permissões existentes...
  can('view', 'Reports')

  // ✨ Nova permissão
  can('create', 'Reports')
}
```

**Exemplo: Dar acesso ao dashboard para vendedor**

```typescript
function defineSalesAbilities(builder: AbilityBuilder<AppAbility>) {
  const { can } = builder

  can('view', 'SellerDashboard')
  can('view', 'Seller')

  // ✨ Adicionar acesso ao dashboard principal
  can('view', 'Dashboard')
}
```

---

### 📝 Criar Nova Role

**1. Adicionar role em `lib/types/permissions.types.ts`:**

```typescript
export type UserRole =
  | 'USER'
  | 'SYSTEM_ADM'
  | 'SALES'
  | 'GESTOR'  // ← Nova role
```

**2. Criar função de permissões em `lib/abilities/index.ts`:**

```typescript
function defineGestorAbilities(builder: AbilityBuilder<AppAbility>) {
  const { can } = builder

  // Definir permissões do gestor
  can('view', 'Dashboard')
  can('view', 'Reports')
  can('manage', 'Clients')
}
```

**3. Adicionar no `defineAbilityFor`:**

```typescript
export function defineAbilityFor(user: UserPermissionData | null): AppAbility {
  // ... código existente ...

  if (isAdmin) {
    defineAdminAbilities(builder)
  } else if (user.role === 'SALES') {
    defineSalesAbilities(builder)
  } else if (user.role === 'GESTOR') {  // ← Adicionar aqui
    defineGestorAbilities(builder)
  } else {
    defineUserAbilities(builder)
  }

  return builder.build()
}
```

---

### 📝 Adicionar Novo Subject (Recurso)

**1. Adicionar em `lib/types/permissions.types.ts`:**

```typescript
export type Subject =
  | 'Dashboard'
  | 'Messages'
  // ... outros subjects
  | 'Contracts'  // ← Novo subject
  | 'all'
```

**2. Dar permissões em `lib/abilities/index.ts`:**

```typescript
function defineUserAbilities(builder: AbilityBuilder<AppAbility>) {
  const { can } = builder

  // ... permissões existentes ...
  can('view', 'Contracts')  // ← Adicionar permissão
}
```

**3. Adicionar na sidebar `components/dashboard/dashboard-sidebar.tsx`:**

```typescript
const navigationItems: NavItem[] = [
  // ... items existentes ...
  {
    label: "Contratos",
    href: "/contratos",
    icon: FileText,
    subject: "Contracts",  // ← Usar o novo subject
  },
]
```

---

### 📝 Modificar Itens da Sidebar

**Arquivo:** `components/dashboard/dashboard-sidebar.tsx`

```typescript
const navigationItems: NavItem[] = [
  {
    label: "Dashboard",           // Nome exibido
    href: "/dashboard",            // URL da rota
    icon: LayoutDashboard,         // Ícone do Lucide
    subject: "Dashboard",          // Subject do CASL
    badge: 5,                      // (Opcional) Badge de notificação
  },
  // ... adicione mais items aqui
]
```

---

## 💡 Exemplos Práticos

### Exemplo 1: Botão visível apenas para Admin

```tsx
import { Can } from '@/lib/providers'

function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>

      <Can I="view" a="Admin">
        <button>Acessar Área Admin</button>
      </Can>
    </div>
  )
}
```

### Exemplo 2: Botão de edição condicional

```tsx
import { useAbility } from '@/lib/hooks'

function ClientCard({ client }) {
  const ability = useAbility()
  const canEdit = ability.can('update', 'Clients')
  const canDelete = ability.can('delete', 'Clients')

  return (
    <div>
      <h2>{client.name}</h2>

      {canEdit && (
        <button onClick={() => editClient(client)}>
          Editar
        </button>
      )}

      {canDelete && (
        <button onClick={() => deleteClient(client)}>
          Excluir
        </button>
      )}
    </div>
  )
}
```

### Exemplo 3: Proteger rota de admin

```tsx
// app/admin/page.tsx
import { ProtectedRoute } from '@/components/auth'

export default function AdminPage() {
  return (
    <ProtectedRoute subject="Admin" action="view">
      <div>
        <h1>Área Administrativa</h1>
        {/* Conteúdo da página admin */}
      </div>
    </ProtectedRoute>
  )
}
```

### Exemplo 4: Verificar múltiplas permissões

```tsx
import { useAbility } from '@/lib/hooks'

function SettingsPage() {
  const ability = useAbility()

  const canView = ability.can('view', 'Settings')
  const canManage = ability.can('manage', 'Settings')

  if (!canView) {
    return <AccessDenied />
  }

  return (
    <div>
      <h1>Configurações</h1>

      {canManage ? (
        <AdminSettings />
      ) : (
        <ReadOnlySettings />
      )}
    </div>
  )
}
```

---

## 🔧 Troubleshooting

### Usuário não consegue acessar uma rota mesmo sendo admin

**Problema:** Email ou role não está configurado corretamente.

**Solução:**
1. Verificar se o email está em `ADMIN_EMAILS` em `lib/abilities/index.ts`
2. OU verificar se a role no banco é `ADMIN` ou `SYSTEM_ADM`
3. Fazer logout e login novamente para recarregar permissões

---

### Sidebar não mostra item para usuário com permissão

**Problema:** Subject do item não corresponde ao definido nas abilities.

**Solução:**
1. Verificar se o `subject` do item em `dashboard-sidebar.tsx` corresponde exatamente ao Subject definido em `permissions.types.ts`
2. Verificar se a role tem permissão `can('view', Subject)` em `lib/abilities/index.ts`

**Exemplo:**
```typescript
// ❌ ERRADO - subjects diferentes
// sidebar: subject: "AdminPanel"
// abilities: can('view', 'Admin')

// ✅ CORRETO - subjects iguais
// sidebar: subject: "Admin"
// abilities: can('view', 'Admin')
```

---

### Permissões não atualizam após modificar código

**Problema:** Frontend não recarrega as permissões.

**Solução:**
1. Fazer logout
2. Limpar localStorage (F12 → Application → Local Storage → Clear)
3. Fazer login novamente
4. OU fazer hard refresh (Ctrl + Shift + R)

---

### TypeScript reclama de Subject inválido

**Problema:** Subject usado não está definido nos tipos.

**Solução:**
Adicionar o Subject em `lib/types/permissions.types.ts`:
```typescript
export type Subject =
  | 'Dashboard'
  | 'SeuNovoSubject'  // ← Adicionar aqui
  | 'all'
```

---

## 📖 Recursos Adicionais

- [Documentação oficial do CASL](https://casl.js.org/v6/en/)
- [CASL com React](https://casl.js.org/v6/en/package/casl-react)
- [Exemplos do CASL](https://github.com/stalniy/casl/tree/master/packages/casl-react/examples)

---

## 🎓 Resumo Rápido

### Para adicionar admin:
📝 Edite `lib/abilities/index.ts` → adicione email em `ADMIN_EMAILS`

### Para modificar permissões:
📝 Edite `lib/abilities/index.ts` → modifique a função `define[Role]Abilities`

### Para adicionar item na sidebar:
📝 Edite `components/dashboard/dashboard-sidebar.tsx` → adicione em `navigationItems`

### Para proteger uma página:
📝 Use `<ProtectedRoute subject="..." action="view">` na página

### Para verificar permissão em componente:
📝 Use `useAbility()` hook ou `<Can I="..." a="...">` componente

---

**Dúvidas?** Revise os exemplos práticos ou consulte a documentação do CASL.
