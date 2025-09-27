import Window from "@/components/Window";

export default function Skills({onClose}:{onClose: ()=>void}){
    const skills = [
        { category: "Frontend", items: ["React", "TypeScript", "Tailwind CSS"] },
        { category: "Backend", items: ["Python", "Node.js", "Java", "Lua"] },
        { category: "Framework", items: ["Fabric","Paper/Bukkit", "React", "Next.js", "EEL", "Electron"] },
        { category: "Database", items: ["PostgreSQL", "Prisma"] },
        { category: "Tools", items: ["Git", "Docker", "Bash", "Canva", "CapCut"] },
        { category: "General", items: ["Discord Moderation", "Server Management", "Discord Server Management"]}
    ];
    return (
        <Window
          title="Skills & Technologies"
          width={450}
          height={400}
          position={[400, 200]}
          className="overflow-y-scroll"
          onClose={onClose}
        >
          <div className="flex-col p-6 space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">Skills & Technologies</h2>
            <div className="flex-1 space-y-4">
              {skills.map((skillGroup, index) => (
                <div key={index} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <h3 className="text-lg font-semibold text-purple-300 mb-3">{skillGroup.category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {skillGroup.items.map((skill, skillIndex) => (
                      <span 
                        key={skillIndex}
                        className="px-3 py-1 bg-purple-600 text-white text-sm rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Window>
    )
}