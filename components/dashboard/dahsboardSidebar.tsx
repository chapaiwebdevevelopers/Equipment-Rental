'use client'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { authClient, useSession } from "@/lib/auth-client"
import { HouseArrowRight, LayoutDashboard, LogOut, PanelTopDashed, Plus, Screwdriver, Star, ToolCaseIcon, User, UserCheck2Icon, UserGroup } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { User2Icon } from "lucide-react/dist/lucide-react.suffixed.js"

const menuItemsByRole = {
  customer:[
    {id:"dashboard", name : "Dashboard", url : "/dashboard/customer", icon:LayoutDashboard},
    {id:"myfavorites", name : "My Favorites", url : "/dashboard/customer/favorites", icon:Star},
    {id:"myrentals", name : "My Rentals", url : "/dashboard/customer/myrentals", icon:Screwdriver},
    {id:"myprofile", name : "My Profile", url : "/dashboard/customer/profile", icon:User},
  ],
  owner:[
    {id:"dashboard", name : "Dashboard", url : "/dashboard/owner/", icon:LayoutDashboard},
    {id:"addequipment", name : "Add Equipment", url : "/dashboard/owner/addequipment", icon:Plus},
    {id:"myequipment", name : "My Equipment", url : "/dashboard/owner/myequipment", icon:PanelTopDashed},
    {id:"myequipmentrental", name : "Rental Equipement", url : "/dashboard/owner/myequipmentrental", icon:HouseArrowRight},
    {id:"myprofile", name : "My Profile", url : "/dashboard/owner/myprofile", icon:User},
  ],
  admin:[
    {id:"dashboard", name : "Dashboard", url : "/dashboard/admin", icon:LayoutDashboard},
    {id:"allequipment", name : "All Equipments", url : "/dashboard/admin/allequipments", icon:PanelTopDashed},
    {id:"allrentals", name : "All Rentals", url : "/dashboard/admin/allrentals", icon:HouseArrowRight},
    {id:"allusers", name : "All users", url : "/dashboard/admin/allusers", icon:UserGroup},
    {id:"myprofile", name : "My Profile", url : "/dashboard/admin/myprofile", icon:User},
  ]
}



const DashboardSidebar = () => {
  const router = useRouter()
  const { data: session } = useSession()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const sessionUserRole = session?.user.role || "customer"
  const profileUrl =
    menuItemsByRole[sessionUserRole].find((item) => item.id === "myprofile")
      ?.url ?? `/dashboard/${sessionUserRole}/myprofile`
  const userName = session?.user.name?.trim() || "User"
  const avatarInitials = userName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

  const handleLogout = async () => {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    try {
      await authClient.signOut()
      router.push("/login")
      router.refresh()
    } finally {
      setIsLoggingOut(false)
    }
  }
  return (
    <Sidebar>
      <SidebarHeader />
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {menuItemsByRole[sessionUserRole].map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton render={<Link href={`${item.url}`}></Link>}>
                  <item.icon />
                  <span>{item.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center justify-between gap-2">
          <SidebarMenu className="min-w-0 flex-1">
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut />
                <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          <SidebarMenu className="w-auto shrink-0">
            <SidebarMenuItem>
              <SidebarMenuButton
                render={
                  <Link
                    href={profileUrl}
                    aria-label="Profile"
                  />
                }
                className="gap-2"
              >
                <Avatar size="sm" className="size-6">
                  {session?.user.image && (
                    <AvatarImage src={session.user.image} alt={userName} />
                  )}
                  <AvatarFallback className="bg-[#b7555a]/15 text-[10px] font-semibold text-[#b7555a]">
                    {avatarInitials}
                  </AvatarFallback>
                </Avatar>
                <span>Profile</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>

    </Sidebar>
  )
}

export default DashboardSidebar
