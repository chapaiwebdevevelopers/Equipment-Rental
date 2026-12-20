import { requireRole } from "@/lib/actions/roles";
import React from "react";

type Props = {
    children: React.ReactNode;
};

const OwnerLayout = async ({ children }: Props) => {

    const role= await requireRole("owner");

console.log(role)

    return children
       
};

export default OwnerLayout;