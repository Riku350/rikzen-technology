import {
  Globe,
  Smartphone,
  AppWindow,
  ShoppingBag,
  Building2,
  GraduationCap,
  Briefcase,
  CalendarCheck,
  LayoutDashboard,
  Database,
  Flame,
  Palette,
  Workflow,
  Code2,
  Gift,
  MessageSquare,
  Receipt,
  ShieldCheck,
  FileText,
  Radio,
  Cpu,
  Wallet,
  SlidersHorizontal,
  MonitorSmartphone,
  Lock,
  LifeBuoy,
  HeartHandshake,
  Box,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Globe,
  Smartphone,
  AppWindow,
  ShoppingBag,
  Building2,
  GraduationCap,
  Briefcase,
  CalendarCheck,
  LayoutDashboard,
  Database,
  Flame,
  Palette,
  Workflow,
  Code2,
  Gift,
  MessageSquare,
  Receipt,
  ShieldCheck,
  FileText,
  Radio,
  Cpu,
  Wallet,
  SlidersHorizontal,
  MonitorSmartphone,
  Lock,
  LifeBuoy,
  HeartHandshake,
  Box,
};

export function DynamicIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Box;
  return <Icon className={className} aria-hidden="true" />;
}
