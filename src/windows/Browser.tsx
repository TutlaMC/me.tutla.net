import Window from "@/components/Window";
import { Search } from "lucide-react";
import { useState } from "react";

export default function Browser({onClose, browserUrl, setBrowserUrl}:{onClose: () => void; browserUrl: string; setBrowserUrl: (e: string) => void}){
    return (
        <Window onClose={onClose} title="Trowser: is this a hint?" position={[100, 200]}>
            <div className="w-full h-full border shadow-lg overflow-hidden">
                <div className="flex items-center justify-between bg-gray-200 px-3 py-2">
                    <div className="flex text-gray-600">
                        <Search></Search>
                    </div>
                    <input
                    type="text"
                    value={browserUrl}
                    onChange={(e) => setBrowserUrl(e.target.value)}
                    className="flex-1 mx-4 rounded bg-white px-2 py-1 text-sm border"
                    />
                </div>

                <iframe src={browserUrl} className="bg-white w-full h-full">
                </iframe>
            </div>
        </Window>
    )
}