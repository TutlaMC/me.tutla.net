import Image from "next/image";
import Window from "@/components/Window";
import { X, User, Code, Briefcase, Mail, Github, Linkedin, ExternalLink, LucideIcon, WindIcon, Terminal, Tally1Icon, AccessibilityIcon, PanelTopDashed, PersonStanding, Shield, Construction, ConstructionIcon, BuildingIcon, Landmark, Workflow } from "lucide-react";
import { useEffect, useState } from "react";
import BarElement from "@/components/BarElement";
import SearchMenu from "@/components/SearchMenu";
import type {Item} from "@/components/SearchMenu"
import { useKeybind } from "../components/keybind";
import Browser from "@/windows/Browser";
import Skills from "@/windows/Skills";
import Projects from "@/windows/Projects";


function DesktopIcon({ Icon, label, onClick }:{Icon: LucideIcon, label:string, onClick: () => void}) {
  return (
    <div 
      className="flex flex-col items-center p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors select-none"
      onDoubleClick={onClick}
    >
      <Icon size={32} className="text-white mb-2" />
      <span className="text-white text-sm font-medium">{label}</span>
    </div>
  );
}

export default function Home() {

  // bar shi
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // launcher/app shi
  const [openSearchMenu, setOpenSearchMenu] = useState(true); // searchmenu/launcher
  const [searchMenuCategory, setSearchMenuCategory] = useState("help");

  const [openWindows, setOpenWindows] = useState({
    terminal: true,
    browser: false,
    discord: false,
    projects: false,
    skills: false
  });

  const openWindow = (windowName: string) => {
    setOpenWindows(prev => ({ ...prev, [windowName]: true }));
  };

  const closeWindow = (windowName: string) => {
    setOpenWindows(prev => ({ ...prev, [windowName]: false }));
  };

  const data: Record<string, Item[]> = {
    apps: [
      { name: "timpex", icon: <Terminal></Terminal>, onClick: () => openWindow("terminal") },
      { name: "Trowser", icon: <PanelTopDashed></PanelTopDashed>, onClick: () => openWindow("browser") },
      { name: "Discord", icon: <Shield></Shield>, onClick: () => openWindow("discord") },
      { name: "Projects", icon: <Landmark></Landmark>, onClick: () => openWindow("projects") },
      { name: "Skills", icon: <Workflow></Workflow>, onClick: () => openWindow("skills")},

    ],
    files: [],
    term: [],
    help: [],
  }

  useKeybind(() => {
    setSearchMenuCategory("apps")
    setOpenSearchMenu(true);
  }, ["Alt"])

  
  // content
  const [browserUrl, setBrowserUrl] = useState("https://tutla.net");
  

  // force landscape
  const [isLandscape, setIsLandscape] = useState(true);

  useEffect(() => {
    const checkOrientation = () => {
      const landscape = window.innerWidth > window.innerHeight;
      setIsLandscape(landscape);
    };

    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);

    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  if (!isLandscape) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white text-center p-6 z-50">
        <div>
          <h1 className="text-2xl font-bold mb-2">Rotate Your Device</h1>
          <p>This page only supports landscape (desktop view) mode.</p>
        </div>
      </div>
    );
  }

  // main shi
  return (
    <div className={`min-h-screen relative overflow-hidden  bg-[url("/images/background.jpg")] bg-cover bg-center font-mono`}>
      <div className="absolute top-0 right-0 flex h-screen w-screen items-center justify-center">
        <SearchMenu open={openSearchMenu} setOpen={() => {setOpenSearchMenu(false)}} activeTab={searchMenuCategory} setActiveTab={(cat: string )=> setSearchMenuCategory(cat)} data={data}/>
      </div>

      <div className="absolute top-16 left-8 space-y-4 z-5">
        <DesktopIcon 
          Icon={Terminal} 
          label="Terminal" 
          onClick={() => openWindow('terminal')} 
        />
        <DesktopIcon 
          Icon={Briefcase} 
          label="Projects" 
          onClick={() => openWindow('projects')} 
        />
        <DesktopIcon 
          Icon={Code} 
          label="Skills" 
          onClick={() => openWindow('skills')} 
        />
        
      </div>

      {openWindows.projects && (
        <Projects onClose={() => closeWindow("projects")} openInBrowser={(url: string) => {openWindow("browser"); setBrowserUrl(url)}}></Projects>
      )}

      {openWindows.browser && (
        <Browser onClose={() => {closeWindow("browser")}} browserUrl={browserUrl} setBrowserUrl={setBrowserUrl}></Browser>
      )}
      {openWindows.skills && (
        <Skills onClose={() => closeWindow("skills")}></Skills>
      )}
      <div className="z-100 m-1 absolute top-0 left-0 right-0 h-12 flex items-center justify-between text-white text-sm px-5">
        <div>
          <Image onClick={() => {setOpenSearchMenu(true)}} src={"/icon.png"} alt="tutlamc" width={32} height={32}></Image>
        </div>
        <BarElement className="rounded-2xl text-center text-lime-400">{time.toLocaleTimeString()}</BarElement>
      </div>
    </div>
  );
}
