import { 
  ShoppingCart, Package, Users, FileText, BarChart3, 
  Wallet, ArrowDownLeft, ArrowUpRight, RefreshCw, 
  Factory, ClipboardList, ChevronDown, ChevronRight,
  Box
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path?: string;
  children?: { label: string; path?: string }[];
}

const menuItems: MenuItem[] = [
  { icon: ShoppingCart, label: "Заказы" },
  { icon: ArrowUpRight, label: "Продажи" },
  { 
    icon: ArrowDownLeft, 
    label: "Закупки",
    children: [
      { label: "Заказы поставщикам", path: "/purchases" },
      { label: "Счета поставщиков", path: "/invoices-in" },
      { label: "Приёмки", path: "/supplies" },
    ]
  },
  { 
    icon: Package, 
    label: "Товары",
    children: [
      { label: "Товары и услуги", path: "/products" },
      { label: "Импорт" },
      { label: "Остатки" },
    ]
  },
  { icon: Box, label: "Склад" },
  { icon: Factory, label: "Производство" },
  { icon: Wallet, label: "Деньги" },
  { icon: RefreshCw, label: "Розница" },
  { icon: Users, label: "Контрагенты" },
  { icon: FileText, label: "Задачи" },
  { icon: BarChart3, label: "Аналитика" },
  { icon: ClipboardList, label: "Аудит" },
];

const MsSidebar = () => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ "Товары": true });
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path?: string) => path && location.pathname.startsWith(path);
  const isParentActive = (item: MenuItem) =>
    item.children?.some((c) => c.path && location.pathname.startsWith(c.path));

  return (
    <aside className="w-52 bg-card border-r border-border shrink-0 overflow-y-auto">
      <nav className="py-1">
        {menuItems.map((item) => (
          <div key={item.label}>
            <button
              onClick={() => {
                if (item.children) {
                  setExpanded(prev => ({ ...prev, [item.label]: !prev[item.label] }));
                } else if (item.path) {
                  navigate(item.path);
                }
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-[13px] transition-colors ${
                isParentActive(item)
                  ? "bg-ms-sidebar-active text-ms-sidebar-active-text font-medium" 
                  : "text-ms-sidebar-text hover:bg-ms-sidebar-hover"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.children && (
                expanded[item.label] 
                  ? <ChevronDown className="h-3 w-3 shrink-0" /> 
                  : <ChevronRight className="h-3 w-3 shrink-0" />
              )}
            </button>
            {item.children && expanded[item.label] && (
              <div className="ml-9">
                {item.children.map((child) => (
                  <button
                    key={child.label}
                    onClick={() => child.path && navigate(child.path)}
                    className={`w-full text-left px-3 py-1 text-[12px] transition-colors ${
                      isActive(child.path)
                        ? "text-ms-sidebar-active-text font-medium" 
                        : "text-ms-sidebar-text hover:bg-ms-sidebar-hover"
                    }`}
                  >
                    {child.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default MsSidebar;
