import React, { useState } from "react";
import "./Sidebar.css";

export const Sidebar = ({
  conversations,
  currentConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onClearConversations,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = conversations.filter((conv) =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="sidebar bg-zinc-800 h-screen w-full flex flex-col border-r border-zinc-700">
      {/* Header */}
      <div className="p-4 border-b border-zinc-700 flex flex-col gap-3">
        <button
          onClick={onNewChat}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 px-4 text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          New Chat
        </button>

        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-750 text-zinc-100 placeholder-zinc-500 rounded-lg py-2 pl-8 pr-8 text-xs focus:outline-none"
          />
          <span className="absolute left-2.5 top-2.5 text-zinc-500 text-xs">🔍</span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-zinc-200 text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto hide-scrollbar py-2">
        {filteredConversations.length === 0 ? (
          <div className="p-4 text-zinc-500 text-xs text-center italic">
            {searchQuery ? "No matching chats" : "No chats yet"}
          </div>
        ) : (
          <div className="px-2 space-y-1">
            {filteredConversations.map((conv) => {
              const isActive = currentConversationId === conv.id;

              return (
                <div
                  key={conv.id}
                  className={`group relative rounded-lg transition-colors flex items-center justify-between ${
                    isActive ? "bg-zinc-700 text-white" : "hover:bg-zinc-750 text-zinc-300"
                  }`}
                >
                  <button
                    onClick={() => onSelectConversation(conv.id)}
                    className="w-full text-left pl-3 pr-10 py-2.5 text-xs truncate cursor-pointer font-medium"
                    title={conv.title}
                  >
                    {conv.title}
                  </button>
                  <button
                    onClick={() => onDeleteConversation(conv.id)}
                    className="absolute right-2 opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-400 p-1 rounded transition-opacity cursor-pointer"
                    title="Delete chat"
                  >
                    🗑️
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-700 bg-zinc-800 flex justify-between items-center text-xs text-zinc-500">
        <span>Chatbot v1.0</span>
        {conversations.length > 0 && (
          <button
            onClick={onClearConversations}
            className="text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
