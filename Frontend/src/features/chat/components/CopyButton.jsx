import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

const CopyButton = ({ text }) => {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <button type="button" onClick={copy} aria-label="Copy message" title={copied ? "Copied" : "Copy"}
            className="rounded-md p-1.5 text-white/45 hover:bg-white/[0.08] hover:text-white/80">
            {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
    );
};

export default CopyButton;