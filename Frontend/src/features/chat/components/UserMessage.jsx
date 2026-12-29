import React, { useState } from "react";
import { Pencil } from "lucide-react";
import CopyButton from "./CopyButton";

const UserMessage = ({ content, canEdit, onEdit }) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(content);

    const submit = (event) => {
        event.preventDefault();
        const text = draft.trim();
        if (!text) return;
        setEditing(false);
        if (text !== content) onEdit(text);
    };

    if (editing) {
        return (
            <form onSubmit={submit} className="w-[min(70vw,520px)] rounded-2xl border border-white/10 bg-white/[0.07] p-3">
                <textarea autoFocus rows={3} aria-label="Edit message" value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) submit(e);
                        if (e.key === "Escape") setEditing(false);
                    }}
                    className="w-full resize-none bg-transparent text-white/85 outline-none" />
                <div className="flex justify-end gap-2 text-[12px]">
                    <button type="button" onClick={() => setEditing(false)} className="rounded-full border border-white/15 px-3 py-1 text-white/70">Cancel</button>
                    <button type="submit" disabled={!canEdit} className="rounded-full bg-[#f97316] px-3 py-1 text-[#fff] disabled:opacity-50">Send</button>
                </div>
            </form>
        );
    }

    return (
        <div className="group flex flex-col items-end">
            <p className="whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm border border-white/[0.09] bg-white/[0.07] px-4 py-3 text-white/85">{content}</p>
            <div className="mt-1 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
                <CopyButton text={content} />
                {canEdit && (
                    <button type="button" aria-label="Edit message" title="Edit" onClick={() => { setDraft(content); setEditing(true); }}
                        className="rounded-md p-1.5 text-white/45 hover:bg-white/[0.08] hover:text-white/80">
                        <Pencil size={14} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default UserMessage;