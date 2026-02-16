import { useLocation, Link } from "wouter";
import { BarChart3, Activity, Sparkles, RefreshCw } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const navItems = [
  {
    title: "Customer Insights",
    url: "/",
    icon: BarChart3,
    description: "Purchase analytics & demographics",
  },
  {
    title: "Tool Diagnostics",
    url: "/diagnostics",
    icon: Activity,
    description: "System health & performance",
  },
  {
    title: "AI Insights",
    url: "/ai-insights",
    icon: Sparkles,
    description: "AI-generated analysis",
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary">
            <BarChart3 className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-sm font-semibold" data-testid="text-app-title">LogLens</h2>
            <p className="text-xs text-muted-foreground">Smart Log Analyzer</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboards</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-nav-${item.title.toLowerCase().replace(/\s/g, "-")}`}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Log Source</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="px-3 py-2">
              <div className="flex items-center gap-2 flex-wrap">
                <RefreshCw className="w-3 h-3 text-muted-foreground animate-spin" />
                <span className="text-xs text-muted-foreground">Splunk Simulator Active</span>
              </div>
              <Badge variant="secondary" className="mt-2">
                Live Ingestion
              </Badge>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <p className="text-xs text-muted-foreground">
          Powered by AI-assisted analysis
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
