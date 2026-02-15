"use client";

import { useEffect, useRef } from "react";

interface GraphNode {
  id: string;
  title: string;
  tags: string[];
}

interface GraphLink {
  source: string;
  target: string;
  strength: number;
}

interface NoteGraphProps {
  nodes: GraphNode[];
  links: GraphLink[];
  onNodeClick?: (id: string) => void;
}

export function NoteGraph({ nodes, links, onNodeClick }: NoteGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const positionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || nodes.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = (canvas.width = canvas.offsetWidth);
    const h = (canvas.height = canvas.offsetHeight);

    const positions = new Map<string, { x: number; y: number }>();
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.35;

    nodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / nodes.length;
      positions.set(node.id, {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      });
    });
    positionsRef.current = positions;

    ctx.clearRect(0, 0, w, h);

    links.forEach((link) => {
      const from = positions.get(link.source);
      const to = positions.get(link.target);
      if (!from || !to) return;

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = `rgba(120, 120, 140, ${Math.max(0.15, link.strength)})`;
      ctx.lineWidth = Math.max(1, link.strength * 3);
      ctx.stroke();
    });

    nodes.forEach((node) => {
      const pos = positions.get(node.id);
      if (!pos) return;

      const connectionCount = links.filter(
        (l) => l.source === node.id || l.target === node.id
      ).length;
      const nodeRadius = Math.max(6, Math.min(16, 6 + connectionCount * 2));

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, nodeRadius, 0, 2 * Math.PI);
      ctx.fillStyle = "#1a1a2e";
      ctx.fill();
      ctx.strokeStyle = "#e94560";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#333";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        node.title.length > 20 ? node.title.slice(0, 20) + "..." : node.title,
        pos.x,
        pos.y + nodeRadius + 14
      );
    });
  }, [nodes, links]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onNodeClick) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const [id, pos] of positionsRef.current.entries()) {
      const dx = x - pos.x;
      const dy = y - pos.y;
      if (Math.sqrt(dx * dx + dy * dy) < 16) {
        onNodeClick(id);
        break;
      }
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="w-full h-full cursor-pointer"
      style={{ minHeight: "400px" }}
    />
  );
}
