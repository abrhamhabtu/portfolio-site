import { MoreHorizontal, Pencil, Star, StarOff, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useChats } from "../chat/store";
import type { ChatThread } from "../chat/types";
import { Menu } from "./Menu";
import { useUi } from "./UiProvider";

/** Shared Star / Rename / Delete behaviour for a chat thread. */
export function useThreadActions() {
  const { toggleStar, remove, restore } = useChats();
  const { toast } = useUi();
  const navigate = useNavigate();
  const location = useLocation();
  return {
    star(thread: ChatThread) {
      toggleStar(thread.id);
      toast(thread.starred ? "Removed from Starred" : "Added to Starred");
    },
    del(thread: ChatThread) {
      const removed = remove(thread.id);
      if (location.pathname === `/chats/${thread.id}`) navigate("/chats");
      toast(`Deleted “${thread.title}”`, removed ? { label: "Undo", run: () => restore(removed) } : undefined);
    },
  };
}

export function ThreadMenu({ thread, onRename, className = "row-menu" }: { thread: ChatThread; onRename: () => void; className?: string }) {
  const actions = useThreadActions();
  return (
    <Menu
      label={`Options for “${thread.title}”`}
      triggerClassName={className}
      trigger={<MoreHorizontal size={16} aria-hidden="true" />}
      items={[
        {
          id: "star",
          label: thread.starred ? "Unstar" : "Star",
          icon: thread.starred ? <StarOff size={15} aria-hidden="true" /> : <Star size={15} aria-hidden="true" />,
          onSelect: () => actions.star(thread),
        },
        { id: "rename", label: "Rename", icon: <Pencil size={15} aria-hidden="true" />, onSelect: onRename },
        { id: "delete", label: "Delete", danger: true, icon: <Trash2 size={15} aria-hidden="true" />, onSelect: () => actions.del(thread) },
      ]}
    />
  );
}

/** Inline rename field: Enter saves, Escape cancels, blur saves. */
export function RenameInput({ thread, onDone, className = "rename-input" }: { thread: ChatThread; onDone: () => void; className?: string }) {
  const { rename } = useChats();
  const [value, setValue] = useState(thread.title);
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const finish = (save: boolean) => {
    if (done.current) return;
    done.current = true;
    if (save) rename(thread.id, value);
    onDone();
  };
  return (
    <input
      ref={ref}
      className={className}
      aria-label="Rename chat"
      value={value}
      maxLength={80}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          finish(true);
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(false);
        }
      }}
    />
  );
}
