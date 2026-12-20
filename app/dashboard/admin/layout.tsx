import { requireRole } from "@/lib/actions/roles";
import React from "react";

type Props = {
    children: React.ReactNode;
};

const AdminLayout = async ({ children }: Props) => {

    const role= await requireRole("admin");

console.log(role)

    return children
       
};

export default AdminLayout;