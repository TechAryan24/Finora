import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Plus, Trash2, Search, Sparkles } from 'lucide-react';
import type { ConversationSession } from '@/services/copilotService';

interface ConversationSidebarProps {
  conversations: ConversationSession[];
  activeId?: string;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
}

export const ConversationSidebar: React.FC<ConversationSidebarProps> = ({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = conversations.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card className="shadow-sm border-border/60 rounded-2xl bg-card flex-1 min-h-0 flex flex-col overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/40 space-y-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" /> Conversations
          </CardTitle>
          <Button
            size="sm"
            onClick={onNewChat}
            className="rounded-xl h-8 px-3 text-xs font-bold gap-1 bg-primary text-primary-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> New Chat
          </Button>
        </div>

        <div className="relative">
          <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-9 text-xs rounded-xl"
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-2 p-3 flex-1 min-h-0 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <Sparkles className="h-6 w-6 text-muted-foreground mx-auto" />
            <p className="text-xs font-semibold text-muted-foreground">No chat history found</p>
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = conv.id === activeId;
            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
                  isActive
                    ? 'border-primary/40 bg-primary/10 text-foreground font-bold'
                    : 'border-border/40 bg-muted/10 hover:bg-muted/30 text-muted-foreground'
                }`}
              >
                <div className="space-y-0.5 min-w-0 flex-1 pr-2">
                  <p className={`text-xs truncate ${isActive ? 'font-bold text-foreground' : 'font-semibold text-foreground'}`}>
                    {conv.title}
                  </p>
                  <p className="text-[10px] text-muted-foreground font-medium">
                    {new Date(conv.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {isActive && <Badge variant="secondary" className="text-[9px] font-bold">Active</Badge>}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(conv.id);
                    }}
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover:text-rose-500"
                    title="Delete conversation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};
