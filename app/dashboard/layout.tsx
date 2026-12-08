import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import DashboardSidebar from "../../components/dashboard/dahsboardSidebar";


const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
     return (
    <SidebarProvider>
      <DashboardSidebar></DashboardSidebar>
      <main>
        <SidebarTrigger />
        {children}
      </main>
    </SidebarProvider>
  )
};

export default DashboardLayout;