import { useState, useRef } from "react";
import Window from "@/components/Window"

export default function Terminal(){
    const [open, setOpen] = useState(true)
    return (
        <Window onClose={() => setOpen(false)} title={"Terminal"} className="bg-gray-950 text-green-500 font-mono overflow-y-scroll">
            <div className="flex-1">
            </div>
            <input value={"> "}></input>
        </Window>
    )
}