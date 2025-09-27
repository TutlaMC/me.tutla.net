"use client"

import { useState } from "react"
import { Search, Terminal, FileText, AppWindow, HelpCircle } from "lucide-react"
import { useKeybind } from "@/components/keybind"
import Code from "./Code"

export interface Item {
  name: string
  icon?: React.ReactNode
  image?: string
  onClick: () => void
}

const categories = [
  { id: "apps", label: "apps", icon: <AppWindow size={16} /> },
  { id: "files", label: "files", icon: <FileText size={16} /> },
  { id: "term", label: "_term", icon: <Terminal size={16} /> },
  { id: "help", label: "help", icon: <HelpCircle size={16} /> },
]



export default function SearchMenu({open, setOpen, activeTab, setActiveTab, data}:{open: boolean; setOpen: () => void; activeTab: string; setActiveTab: (e: string) => void; data:Record<string, Item[]>}) {
  const [query, setQuery] = useState("")

  const items = data[activeTab].filter(item =>
    item.name.toLowerCase().includes(query.toLowerCase())
  )

  useKeybind(() => {
    setOpen()
  }, ["Escape"])

  return (
    <div className={`h-[25%] max-h-[30%] min-h-[200px] bg-black/90 text-white w-[600px] rounded-xl overflow-hidden border border-gray-700 shadow-xl flex transition-all duration-500 ease-out
          ${open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
      <div className="flex flex-col w-20 border-r border-gray-700">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`flex items-center justify-center py-4 hover:bg-gray-700 transition ${
              activeTab === cat.id ? "bg-pink-800" : ""
            }`}
          >
            {cat.icon}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {activeTab!=="help" ? (<> <div className="flex items-center px-3 py-2 border-b border-gray-700">
          <Search size={16} className="text-gray-400 mr-2" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="search..."
            className="w-full bg-transparent outline-none text-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={()=>{setOpen();item.onClick()}}
              className="w-full flex items-center px-4 py-3 text-left hover:bg-pink-800/80 transition"
            >
              {item.image ? (
                <img src={item.image} alt="" className="w-5 h-5 mr-3" />
              ) : (
                item.icon && <span className="mr-3">{item.icon}</span>
              )}
              <span>{item.name}</span>
            </button>
          ))}
          {items.length === 0 && (
            <div className="px-4 py-3 text-gray-500 text-sm">No results</div>
          )}
        </div></>) : (<div className="p-4 overflow-y-scroll font-mono">
            <h2 className="text-2xl mb-2">Welcome to TutlaOS!</h2>
            <p>To launch an "app" press <Code>Alt</Code> on your keyboard. You can also use <Code>Esc</Code> to close the launcher!</p>
          </div>)}
      </div>
    </div>
    
  )
}
