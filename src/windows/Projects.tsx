import Window from "@/components/Window";
import { ExternalLink } from "lucide-react";

export default function Projects({onClose, openInBrowser}:{onClose: ()=>void; openInBrowser: (url: string) => void}){
    const projects = [
        {
          name: "tutla.net",
          tech: "Next.JS, PostgreSQL, Express.js, FastAPI",
          description: "The Tutla Hub: All tutla.net websites. Some using Next.Js others using FastAPI & Postgresql",
          link: "https://tutla.net",
          here: true,
        },
        {
          name: "Tutla Assistance",
          tech: "Python, Discord.py",
          description: "A General Purpose Discord Bot with many many QOL & helpful/moderation commands",
          link: "https://github.com/TutlaMC/tutla-assistant",
          here:false,
        },
        {
          name: "Tusan",
          tech: "Python/Java",
          description: "A language development library",
          link: "https://wiki.tutla.net/tusan",
          here:true,
        },
        {
          name: "Tusk",
          tech: "Python, Tusan",
          description: "A language made for making Discord Bot Development simpler",
          link: "https://tusk.tutla.net",
          here:true,
        },
        {
          name: "Tums",
          tech: "Fabric, Java, Tusan",
          description: "A language made for making Minecraft Mod Development (in Fabric) simpler",
          link: "https://wiki.tutla.net/tums",
          here:true,
        },
        {
          name: "Manhunt+",
          tech: "Paper, Java",
          description: "A a powerful manhunt plugin with compass tracking & twists!",
          link: "https://modrinth.com/plugin/manhunt+",
          here: false,
        },
        {
          name: "Spoofer+",
          tech: "Fabric, Java",
          description: "🎭 Mod to hide mods & spoof your F3 menu",
          link: "https://modrinth.com/mod/spoofer+",
          here: false,
        },
        {
          name: "LeaveBind!",
          tech: "Fabric, Java",
          description: "A mod that lets you leave a server with a keybind!",
          link: "https://modrinth.com/mod/leavebind",
          here: false,
        },
    ];
    return (
        <Window
          title="Projects"
          width={450}
          height={400}
          position={[300, 150]}
          className="overflow-y-scroll"
          onClose={onClose}
        >
          <div className="p-6 space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">Featured Projects</h2>
            <div className="space-y-4">
              {projects.map((project, index) => (
                <div key={index} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-white">{project.name}</h3>
                    {project.here?
                    (<ExternalLink onClick={() => openInBrowser(project.link)} size={16} className="text-purple-400 cursor-pointer hover:text-purple-300" />) 
                    : (<ExternalLink href={project.link} size={16} className="text-purple-400 cursor-pointer hover:text-purple-300" />) 
                    }
                  </div>
                  <p className="text-purple-300 text-sm mb-2">{project.tech}</p>
                  <p className="text-gray-300 text-sm">{project.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Window>
    )
}