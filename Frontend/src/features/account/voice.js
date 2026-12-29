import { useEffect, useState } from "react";

const synth = typeof window !== "undefined" ? window.speechSynthesis : null;

export function useVoices(language) {
    const [voices, setVoices] = useState(() => synth?.getVoices() || []);

    useEffect(() => {
        if (!synth) return;
        const load = () => setVoices(synth.getVoices());
        load();
        synth.addEventListener("voiceschanged", load);
        return () => synth.removeEventListener("voiceschanged", load);
    }, []);

    const matching = voices.filter((v) => v.lang.startsWith(language));
    return matching.length ? matching : voices;
}

let timer;
let queue = []; // keeps utterances alive until they finish

export function stopSpeaking() {
    clearTimeout(timer);
    queue = [];
    synth?.cancel();
}

export function speak(text, { voice } = {}, onEnd) {
    if (!synth) return onEnd?.();
    stopSpeaking();

    const clean = text.replace(/https?:\/\/\S+/g, "").replace(/[*_#`>|]/g, "");
    const parts = clean.match(/[^.!?।\n]{1,180}[.!?।]?/g)?.filter((p) => p.trim()) || [];
    if (!parts.length) return onEnd?.();

    const chosen = synth.getVoices().find((v) => v.name === voice);
    queue = parts.map((part) => {
        const utterance = new SpeechSynthesisUtterance(part.trim());
        if (chosen) utterance.voice = chosen;
        utterance.lang = chosen?.lang || "en-IN";
        utterance.onerror = (e) => {
            if (e.error !== "canceled" && e.error !== "interrupted") {
                console.error("Speech error:", e.error);
                onEnd?.();
            }
        };
        return utterance;
    });
    queue[queue.length - 1].onend = () => onEnd?.();

    // Chrome can drop speech that starts right after cancel()
    timer = setTimeout(() => queue.forEach((u) => synth.speak(u)), 100);
}