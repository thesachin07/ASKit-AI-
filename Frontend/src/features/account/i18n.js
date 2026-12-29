import { useAuthStore } from "../auth/auth.store";

const strings = {
    en: {
        settings: "Settings", logout: "Log out", general: "General", profile: "Profile",
        theme: "Theme", light: "Light", dark: "Dark", language: "Language",
        voice: "Voice", defaultVoice: "Default", preview: "Preview", listen: "Listen", stop: "Stop",
        name: "Name", email: "Email address", phone: "Phone number", devices: "Devices management",
        manage: "Manage", hide: "Hide", thisDevice: "This device", signOut: "Sign out",
        logoutAll: "Log out of all devices", deleteAccount: "Delete account", delete: "Delete",
        edit: "Edit", save: "Save", cancel: "Cancel", close: "Close", password: "Password",
        deleteWarning: "This permanently deletes your account and all chats. Enter your password to confirm.",
        confirmLogoutAll: "Log out of every device, including this one?",
        newChat: "New Chat", recents: "Recents", ask: "Ask anything...", free: "Free",
        previewText: "Hello! This is how I sound.",
    },
    hi: {
        settings: "सेटिंग्स", logout: "लॉग आउट", general: "सामान्य", profile: "प्रोफ़ाइल",
        theme: "थीम", light: "लाइट", dark: "डार्क", language: "भाषा",
        voice: "आवाज़", defaultVoice: "डिफ़ॉल्ट", preview: "सुनें", listen: "सुनें", stop: "रोकें",
        name: "नाम", email: "ईमेल पता", phone: "फ़ोन नंबर", devices: "डिवाइस प्रबंधन",
        manage: "देखें", hide: "छिपाएँ", thisDevice: "यह डिवाइस", signOut: "साइन आउट",
        logoutAll: "सभी डिवाइस से लॉग आउट", deleteAccount: "खाता हटाएँ", delete: "हटाएँ",
        edit: "बदलें", save: "सेव करें", cancel: "रद्द करें", close: "बंद करें", password: "पासवर्ड",
        deleteWarning: "आपका खाता और सभी चैट हमेशा के लिए हट जाएँगे। पुष्टि के लिए पासवर्ड डालें।",
        confirmLogoutAll: "इस डिवाइस सहित सभी डिवाइस से लॉग आउट करें?",
        newChat: "नई चैट", recents: "हाल की चैट", ask: "कुछ भी पूछें...", free: "फ़्री",
        previewText: "नमस्ते! मेरी आवाज़ ऐसी है।",
    },
};

export function useText() {
    return strings.en;
}