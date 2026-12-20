import { requireRole } from "@/lib/actions/roles";
import React from "react";

type Props = {
    children: React.ReactNode;
};

const CustomerLayout = async ({ children }: Props) => {

    const role= await requireRole("customer");

console.log(role)

    return children
       
};

export default CustomerLayout;