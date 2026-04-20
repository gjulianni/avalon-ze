// src/components/DiscordWidget.tsx
import { MessagesSquare } from 'lucide-react';

interface DiscordWidgetProps {
  serverId: string; 
}

export default function DiscordWidget({ serverId }: DiscordWidgetProps) {
  return (
    <div className="bg-avalon-dark border border-avalon-border rounded-xl overflow-hidden flex flex-col h-[500px]">
      
      {/* Custom Header to match the Avalon theme */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex items-center gap-3">
        <div className="p-2 bg-[#5865F2] rounded-md text-white">
          <MessagesSquare className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold uppercase tracking-wider text-sm text-white">Comunidade Avalon</h3>
          <p className="text-xs text-zinc-400">Live Voice & Chat</p>
        </div>
      </div>

      {/* The Native Discord Iframe */}
      <div className="flex-1 bg-black relative">
        <iframe 
          src={`https://discord.com/widget?id=${serverId}&theme=dark`} 
          width="100%" 
          height="100%" 
          allowTransparency={true} 
          sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
          className="absolute inset-0 border-none"
          title="Avalon Discord Widget"
        />
      </div>
    </div>
  );
}