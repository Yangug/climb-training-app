"use client";
import { VoiceRole } from "@/lib/voice-roles";
import { useState, useRef } from "react";

interface RoleSelectorProps {
    roles: VoiceRole[];
    selectedRole: VoiceRole | null;
    onSelect: (role: VoiceRole) => void;
    mode: "classic" | "theme";
    onModeChange: (mode: "classic" | "theme") => void;
}

export function RoleSelector(
    {
        roles,
        selectedRole,
        onSelect,
        mode,
        onModeChange
    }: RoleSelectorProps
) {
    const [previewingRole, setPreviewingRole] = useState<VoiceRole | null>(null);
    const previewAudioRef = useRef<HTMLAudioElement | null>(null);

    const handlePreview = async (role: VoiceRole) => {
        if (previewAudioRef.current) {
            previewAudioRef.current.pause();
            previewAudioRef.current.currentTime = 0;
            previewAudioRef.current = null;
        }

        setPreviewingRole(role);

        try {
            const response = await fetch("/api/tts", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    text: role.messages.start,
                    speaker: role.speaker,
                    speechRate: role.speechRate,
                    loudnessRate: role.loudnessRate
                })
            });

            if (response.ok) {
                const data = await response.json();
                const audio = new Audio(data.audioUri);
                previewAudioRef.current = audio;
                audio.play();

                audio.onended = () => {
                    setPreviewingRole(null);
                    previewAudioRef.current = null;
                };

                audio.onerror = () => {
                    setPreviewingRole(null);
                    previewAudioRef.current = null;
                };
            }
        } catch (error) {
            console.error("Preview error:", error);
            setPreviewingRole(null);
        }
    };

    const handleCardClick = (role: VoiceRole) => {
        if (previewAudioRef.current) {
            previewAudioRef.current.pause();
            previewAudioRef.current.currentTime = 0;
            previewAudioRef.current = null;
            setPreviewingRole(null);
        }

        onSelect(role);
    };

    return (
        <div className="w-full flex flex-col gap-6">
            {}
            <div className="flex bg-slate-100 rounded-xl p-1">
                <button
                    onClick={() => {
                        if (previewAudioRef.current) {
                            previewAudioRef.current.pause();
                            previewAudioRef.current.currentTime = 0;
                            previewAudioRef.current = null;
                            setPreviewingRole(null);
                        }

                        onModeChange("classic");
                    }}
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${mode === "classic" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                    <i className="fa-solid fa-dumbbell mr-2"></i>经典模式
                                                </button>
                <button
                    onClick={() => {
                        if (previewAudioRef.current) {
                            previewAudioRef.current.pause();
                            previewAudioRef.current.currentTime = 0;
                            previewAudioRef.current = null;
                            setPreviewingRole(null);
                        }

                        onModeChange("theme");
                    }}
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${mode === "theme" ? "bg-white text-pink-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                    <i className="fa-solid fa-crown mr-2"></i>主题模式
                                                </button>
            </div>
            {}
            <div className="grid grid-cols-2 gap-4">
                {roles.map(role => <div
                    key={role.id}
                    className={`relative overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${selectedRole?.id === role.id ? "border-blue-500 bg-blue-50 shadow-lg transform -translate-y-1" : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"}`}
                    onClick={() => handleCardClick(role)}>
                    {}
                    <div className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-10`} />
                    {}
                    <div
                        className="relative p-4"
                        style={{
                            padding: "8px",
                            margin: "8px"
                        }}>
                        {}
                        <div
                            className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br ${role.color} text-white mb-3`}>
                            <i className={`fa-solid ${role.icon} text-xl`}></i>
                        </div>
                        {}
                        <h3 className="font-bold text-slate-800 mb-1">{role.name}</h3>
                        {}
                        <p className="text-xs text-slate-500 mb-2">{role.description}</p>
                        {}
                        <div
                            className="inline-block px-2 py-1 rounded-full bg-slate-100 text-xs text-slate-600 mb-3">
                            {role.style === "strict" && "⚡ 严厉"}
                            {role.style === "gentle" && "💝 温柔"}
                            {role.style === "humorous" && "😄 幽默"}
                            {role.style === "professional" && "📊 专业"}
                        </div>
                        {}
                        <button
                            onClick={e => {
                                e.stopPropagation();
                                handlePreview(role);
                            }}
                            disabled={previewingRole?.id === role.id}
                            className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-all ${previewingRole?.id === role.id ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-blue-100 text-blue-600 hover:bg-blue-200"}`}>
                            {previewingRole?.id === role.id ? <span className="flex items-center justify-center gap-2">
                                <i className="fa-solid fa-spinner fa-spin"></i>播放中...
                                                                                  </span> : <span className="flex items-center justify-center gap-2">
                                <i className="fa-solid fa-play"></i>试听
                                                                                  </span>}
                        </button>
                        {}
                        {selectedRole?.id === role.id && <div className="absolute top-2 right-2">
                            <div
                                className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                <i className="fa-solid fa-check text-white text-xs"></i>
                            </div>
                        </div>}
                    </div>
                </div>)}
            </div>
        </div>
    );
}