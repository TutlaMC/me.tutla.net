import { X } from "lucide-react";
import { useState, useRef } from "react";

type WindowProps = {
  title: string;
  width?: number;
  height?: number;
  position?: number[];
  onClose?: () => void;
  className?: string;
  children: React.ReactNode;
};

export default function Window({
  title,
  width = 512,
  height = 300,
  position = [0, 0],
  onClose,
  className="",
  children,
}: WindowProps) {
  const [pos, setPos] = useState({ x: position[0], y: position[1] });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const [size, setSize] = useState({ width, height });
  const [isResizing, setIsResizing] = useState(false);
  const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) setPos({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
    if (isResizing) {
      const newWidth = resizeStart.current.width + (e.clientX - resizeStart.current.x);
      const newHeight = resizeStart.current.height + (e.clientY - resizeStart.current.y);
      setSize({ width: Math.max(newWidth, 100), height: Math.max(newHeight, 100) });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    resizeStart.current = { x: e.clientX, y: e.clientY, width: size.width, height: size.height };
  };

  return (
    <div
      className="absolute rounded-lg shadow-lg overflow-hidden z-50"
      style={{
        width: size.width,
        height: size.height,
        top: pos.y,
        left: pos.x,
        background: "",
        padding: "1px",
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        className="flex justify-between items-center p-2 bg-gray-100/20 cursor-cell ps-5 text-sm"
        onMouseDown={handleMouseDown}
        style={{ height: 40 }}
      >
        <span>{title}</span>
        <button onClick={() => onClose && onClose()} className="bg-red-600/80 p-1 rounded">
          <X size={16} />
        </button>
      </div>

      <div className={`flex flex-col bg-black/80 h-full ${className}`} style={{ height: `calc(100% - 40px)` }}>
        {children}
      </div>

      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-gray-400"
        onMouseDown={handleResizeMouseDown}
      />
    </div>
  );
}
