import React from "react";

export default function BarElement({className="", children}:{className?:string, children: React.ReactNode}){
    return (
        <div className={`px-2 py-1 items-center justify-center bg-gray-900/80 backdrop-blur-sm ${className}`}>
            {children}
        </div>
    )
}