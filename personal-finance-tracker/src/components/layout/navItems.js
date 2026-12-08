import {
  LayoutDashboard, TrendingUp, Repeat, TrendingDown, Tags, ArrowLeftRight, BarChart3, Settings,
} from 'lucide-react';

// One list used by the sidebar and the header title.
export const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/income', label: 'Income', icon: TrendingUp },
  { path: '/recurring-income', label: 'Recurring Income', icon: Repeat },
  { path: '/expenses', label: 'Expenses', icon: TrendingDown },
  { path: '/categories', label: 'Categories', icon: Tags },
  { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];
