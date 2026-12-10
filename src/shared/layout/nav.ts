import type { LucideIcon } from 'lucide-react'
import {
  CalendarDays,
  ClipboardList,
  Fingerprint,
  History,
  LayoutDashboard,
  ListChecks,
  MonitorPlay,
  Scissors,
  Settings,
  UserRound,
  Users,
} from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
}

/** Navegação: operação → consulta → cadastros → sistema */
export const mainNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Painel', to: '/painel', icon: ClipboardList },
  { label: 'Agenda', to: '/agenda', icon: CalendarDays },
  { label: 'Painel TV', to: '/painel-tv', icon: MonitorPlay },
  { label: 'Ponto', to: '/ponto', icon: Fingerprint },
  { label: 'Histórico', to: '/historico', icon: History },
  { label: 'Clientes', to: '/clientes', icon: UserRound },
  { label: 'Barbeiros', to: '/barbeiros', icon: Scissors },
  { label: 'Assistentes', to: '/assistentes', icon: Users },
  { label: 'Serviços', to: '/servicos', icon: ListChecks },
  { label: 'Configurações', to: '/configuracoes', icon: Settings },
]
