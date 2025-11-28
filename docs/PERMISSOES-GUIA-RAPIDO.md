# Guia Rápido - Sistema de Permissões

## 🚀 Uso Rápido

### Verificar permissão em componente

```tsx
import { useAbility } from '@/lib/hooks'

function MyComponent() {
  const ability = useAbility()

  if (ability.can('view', 'Dashboard')) {
    return <Content />
  }
}
```

### Proteger componente declarativamente

```tsx
import { Can } from '@/lib/providers'

<Can I="view" a="Admin">
  <AdminPanel />
</Can>
```

### Proteger página completa

```tsx
import { ProtectedRoute } from '@/components/auth'

export default function AdminPage() {
  return (
    <ProtectedRoute subject="Admin" action="view">
      <Content />
    </ProtectedRoute>
  )
}
```

---

## ⚙️ Modificações Rápidas

### ➕ Adicionar Admin por Email

**Arquivo:** `lib/abilities/index.ts`

```typescript
const ADMIN_EMAILS = [
  'henrique3.terceiro@gmail.com',
  'novo@example.com',  // ← Adicione aqui
]
```

### ➕ Adicionar Permissão a uma Role

**Arquivo:** `lib/abilities/index.ts`

```typescript
function defineUserAbilities(builder) {
  const { can } = builder
  can('view', 'Dashboard')
  can('create', 'Reports')  // ← Nova permissão
}
```

### ➕ Adicionar Item na Sidebar

**Arquivo:** `components/dashboard/dashboard-sidebar.tsx`

```typescript
const navigationItems = [
  {
    label: "Novo Item",
    href: "/novo-item",
    icon: IconName,
    subject: "SubjectName",
  },
]
```

### ➕ Criar Nova Role

**1.** `lib/types/permissions.types.ts`:
```typescript
export type UserRole = 'USER' | 'SYSTEM_ADM' | 'SALES' | 'NOVA_ROLE'
```

**2.** `lib/abilities/index.ts`:
```typescript
function defineNovaRoleAbilities(builder) {
  const { can } = builder
  can('view', 'Dashboard')
  // ... mais permissões
}

// Adicionar no defineAbilityFor:
if (user.role === 'NOVA_ROLE') {
  defineNovaRoleAbilities(builder)
}
```

---

## 📋 Permissões por Role

| Recurso | USER | SYSTEM_ADM | SALES |
|---------|------|------------|-------|
| Dashboard | ✅ | ✅ | ❌ |
| Mensagens | ✅ | ✅ | ❌ |
| Leads | ✅ | ✅ | ❌ |
| Clientes | ✅ (view) | ✅ (manage) | ❌ |
| Relatórios | ✅ | ✅ | ❌ |
| Configurações | ✅ (view) | ✅ (manage) | ❌ |
| Perfil | ✅ | ✅ | ❌ |
| Dashboard Admin (/admin) | ❌ | ✅ | ❌ |
| Planos | ❌ | ✅ | ❌ |
| Vendedor (/admin/vendedor) | ❌ | ❌ | ✅ |

---

## 🔑 Actions (Ações)

- `view` - Visualizar
- `create` - Criar
- `update` - Atualizar
- `delete` - Deletar
- `manage` - Todas as ações acima

---

## 📁 Arquivos Principais

| Arquivo | Função |
|---------|--------|
| `lib/abilities/index.ts` | ⭐ Definições de permissões |
| `lib/types/permissions.types.ts` | Tipos (Roles, Actions, Subjects) |
| `lib/providers/index.ts` | AbilityProvider e Can component |
| `lib/hooks/index.ts` | useAbility hook |
| `components/dashboard/dashboard-sidebar.tsx` | Items do menu |
| `components/auth/index.ts` | ProtectedRoute component |
| `middleware.ts` | Autenticação (não permissões) |

---

## 🐛 Troubleshooting

### Admin não tem acesso
- Verificar `ADMIN_EMAILS` em `lib/abilities/index.ts`
- OU verificar role no banco (`ADMIN` / `SYSTEM_ADM`)
- Fazer logout/login

### Item não aparece na sidebar
- Verificar se Subject em `dashboard-sidebar.tsx` corresponde ao definido em `permissions.types.ts`
- Verificar se role tem `can('view', Subject)` em `lib/abilities/index.ts`

### Permissões não atualizam
- Logout → Limpar localStorage → Login
- OU Hard refresh (Ctrl + Shift + R)

---

📖 **Documentação completa:** `docs/PERMISSOES.md`
