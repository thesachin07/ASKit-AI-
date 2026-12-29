import { useEffect, useState } from "react";

const MIN = 200;
const MAX = 480;
const DEFAULT = 256;
const clamp = (value) => Math.min(MAX, Math.max(MIN, value));

export function useSidebarWidth() {
    const [width, setWidth] = useState(() => clamp(Number(localStorage.getItem("sidebarWidth")) || DEFAULT));

    useEffect(() => {
        localStorage.setItem("sidebarWidth", width);
    }, [width]);

    const startDrag = (event) => {
        event.preventDefault();
        const move = (e) => setWidth(clamp(e.clientX));
        const stop = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", stop);
            document.body.style.userSelect = "";
            document.body.style.cursor = "";
        };
        document.body.style.userSelect = "none";
        document.body.style.cursor = "col-resize";
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", stop);
    };

    return { width, startDrag, reset: () => setWidth(DEFAULT) };
}