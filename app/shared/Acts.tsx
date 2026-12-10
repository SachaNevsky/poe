// ./app/shared/Acts.tsx

import { useState, useEffect, useRef } from "react";
import { formatter } from "./formatter";

export interface Currency {
    tag: string;
    label: string;
}

export type Guide = Record<string, { steps: string[]; image: boolean }>;

interface ActsProps {
    className: string;
    act: number;
    guide: Guide;
    buildsKey: string;
    selectedBuildKey: string;
    currencies: Currency[];
}

interface Build {
    name: string;
    regex: string; // legacy: single regex shared by all acts, used when an act has none of its own
    regexes: Record<string, string>;
    notes: Record<string, string[]>;
}

const NUM_BUILDS = 5;

function defaultBuilds(): Build[] {
    return Array.from({ length: NUM_BUILDS }, (_, i) => ({
        name: `Build ${i + 1}`,
        regex: "",
        regexes: {},
        notes: {},
    }));
}

function loadBuilds(key: string): Build[] {
    try {
        const raw: string | null = localStorage.getItem(key);
        if (raw) {
            const parsed: Build[] = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length === NUM_BUILDS) {
                return parsed.map((b) => ({ ...b, regex: b.regex ?? "", regexes: b.regexes ?? {} }));
            }
        }
    } catch { }
    return defaultBuilds();
}

function saveBuilds(key: string, builds: Build[]): void {
    localStorage.setItem(key, JSON.stringify(builds));
}

function loadSelectedBuild(key: string): number {
    const raw: string | null = localStorage.getItem(key);
    const parsed: number = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < NUM_BUILDS) return parsed;
    return 0;
}

function saveSelectedBuild(key: string, index: number): void {
    localStorage.setItem(key, String(index));
}

export function Acts({ className, act, guide, buildsKey, selectedBuildKey, currencies }: ActsProps) {
    const curAct: { steps: string[]; image: boolean } = guide[String(act)]
    const steps: string[] = curAct.steps;
    const image: boolean = curAct.image;

    const [builds, setBuilds] = useState<Build[]>(() => loadBuilds(buildsKey));
    const [selectedBuild, setSelectedBuild] = useState<number>(() => loadSelectedBuild(selectedBuildKey));
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [editText, setEditText] = useState<string>("");
    const [editName, setEditName] = useState<string>("");
    const [editRegex, setEditRegex] = useState<string>("");
    const [copied, setCopied] = useState<boolean>(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const actKey: string = String(act);
    const currentBuild: Build = builds[selectedBuild];
    const actRegex: string = currentBuild.regexes[actKey] ?? currentBuild.regex;
    const actNotes: string[] = currentBuild.notes[actKey] ?? [];
    const hasNotes: boolean = actNotes.length > 0 && actNotes.some((n) => n.trim() !== "");

    useEffect(() => {
        setIsEditing(false);
    }, [act, selectedBuild]);

    function handleSelectBuild(index: number): void {
        setSelectedBuild(index);
        saveSelectedBuild(selectedBuildKey, index);
    }

    function handleEdit(): void {
        setEditText(actNotes.join("\n"));
        setEditName(currentBuild.name);
        setEditRegex(actRegex);
        setIsEditing(true);
    }

    function handleSave(): void {
        const lines: string[] = editText
            .split("\n")
            .map((l) => l.trim())
            .filter((l) => l !== "");
        const trimmedName: string = editName.trim();
        const updated: Build[] = builds.map((b, i) =>
            i === selectedBuild
                ? { ...b, name: trimmedName || b.name, regexes: { ...b.regexes, [actKey]: editRegex.trim() }, notes: { ...b.notes, [actKey]: lines } }
                : b
        );
        setBuilds(updated);
        saveBuilds(buildsKey, updated);
        setIsEditing(false);
    }

    async function handleCopyRegex(): Promise<void> {
        try {
            await navigator.clipboard.writeText(actRegex);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch { }
    }

    function addFormatting(format: string): void {
        const textarea: HTMLTextAreaElement | null = textareaRef.current;
        if (!textarea) return;
        const start: number = textarea.selectionStart;
        const end: number = textarea.selectionEnd;
        const insertion: string = `<${format}></${format}>`;
        const newText: string = editText.slice(0, start) + insertion + editText.slice(end);
        setEditText(newText);
        const cursorPos: number = start + `<${format}>`.length;
        requestAnimationFrame(() => {
            textarea.selectionStart = cursorPos;
            textarea.selectionEnd = cursorPos;
            textarea.focus();
        });
    }

    function insertIcon(tag: string): void {
        const textarea: HTMLTextAreaElement | null = textareaRef.current;
        if (!textarea) return;
        const start: number = textarea.selectionStart;
        const end: number = textarea.selectionEnd;
        const insertion: string = `<${tag}/>`;
        const newText: string = editText.slice(0, start) + insertion + editText.slice(end);
        setEditText(newText);
        const cursorPos: number = start + insertion.length;
        requestAnimationFrame(() => {
            textarea.selectionStart = cursorPos;
            textarea.selectionEnd = cursorPos;
            textarea.focus();
        });
    }

    return (
        <div className={className}>
            <div className="ml-8 mr-4 lg:mx-16 text-base lg:text-xl grid grid-cols-1 lg:grid-cols-[max-content_minmax(0,1fr)] gap-x-4 lg:gap-x-10">
                <ol className="list-decimal order-2 lg:order-1 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:pl-12 lg:-ml-12 lg:sticky lg:top-4 lg:self-start">
                    <div className="mb-2 font-bold text-xl lg:text-2xl">Steps:</div>
                    {steps.map((step) => (
                        <li className="pl-2 pb-1 wrap-break-word max-w-full lg:max-w-[55vw]" key={step}>
                            {formatter(step)}
                        </li>
                    ))}
                    {image && <div className="py-1">
                        <img src={`act${act}.png`} />
                    </div>}
                </ol>

                <div className="min-w-0 order-1 lg:order-2">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        {builds.map((build, i) => (
                            <button
                                key={i}
                                onClick={() => handleSelectBuild(i)}
                                className={`text-sm px-3 py-1 rounded hover:cursor-pointer border border-current transition-opacity ${i === selectedBuild ? "opacity-100 bg-red-900" : "opacity-60"}`}
                            >
                                {build.name}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-4 mb-2">
                        <span className="font-bold text-xl lg:text-2xl">Notes:</span>
                        <button
                            onClick={isEditing ? handleSave : handleEdit}
                            className="text-sm px-3 py-0.5 rounded hover:cursor-pointer border border-current opacity-70 transition-opacity"
                        >
                            {isEditing ? "Save" : hasNotes ? "Edit" : "Add notes"}
                        </button>
                    </div>

                    {isEditing ? (
                        <div className="flex flex-col border border-current rounded w-full text-base">
                            <div className="flex flex-row gap-2 p-2 border-b border-current">
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    placeholder="Build name"
                                    className="flex-1 min-w-0 bg-transparent outline-none font-semibold px-1"
                                />
                                <input
                                    type="text"
                                    value={editRegex}
                                    onChange={(e) => setEditRegex(e.target.value)}
                                    placeholder="Regex"
                                    className="flex-1 min-w-0 bg-transparent outline-none font-mono text-sm px-1 border-l border-current"
                                />
                            </div>
                            <div className="flex flex-row items-center gap-2 p-2 border-b border-current flex-wrap">
                                <button onClick={() => addFormatting("blue")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-blue-500">Blue</button>
                                <button onClick={() => addFormatting("red")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-red-600">Red</button>
                                <button onClick={() => addFormatting("green")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-green-500">Green</button>
                                <button onClick={() => addFormatting("b")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-gray-100 text-black">Bold</button>
                                <button onClick={() => addFormatting("name")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-yellow-200 text-black">Yellow</button>
                                <button onClick={() => addFormatting("orange")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-orange-500 text-black">Orange</button>
                                <button onClick={() => addFormatting("item")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-green-400 text-black">Item</button>
                                <button onClick={() => addFormatting("pink")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-pink-500 text-black">Pink</button>
                                <button onClick={() => addFormatting("i")} className="h-8 px-3 rounded hover:cursor-pointer font-semibold bg-gray-100 text-black italic">Italic</button>

                                <div className="w-px self-stretch bg-current/40 mx-1" />

                                <button onClick={() => insertIcon("quest")} title="Quest" className="h-8 w-10 rounded bg-transparent hover:cursor-pointer transition-colors flex items-center justify-center">
                                    <i className="fa-solid fa-exclamation" style={{ color: "gold", fontSize: "1.75em" }} />
                                </button>
                                <button onClick={() => insertIcon("buy")} title="Buy" className="h-8 w-10 rounded bg-transparent hover:cursor-pointer transition-colors flex items-center justify-center">
                                    <i className="fa-solid fa-dollar-sign" style={{ color: "gold", fontSize: "1.75em" }} />
                                </button>
                                <button onClick={() => insertIcon("kill")} title="Kill" className="h-8 w-10 rounded bg-transparent hover:cursor-pointer transition-colors flex items-center justify-center">
                                    <i className="fa-solid fa-skull" style={{ color: "gold", fontSize: "1.75em" }} />
                                </button>
                                {currencies.map(({ tag, label }) => (
                                    <button key={tag} onClick={() => insertIcon(tag)} title={label} className="h-8 w-10 rounded bg-transparent hover:bg-white/10 transition-colors flex items-center justify-center">
                                        <img src={`${tag}.png`} alt={label} className="h-7 w-7" />
                                    </button>
                                ))}
                            </div>
                            <div className="relative w-full">
                                <div
                                    className="invisible whitespace-pre-wrap wrap-break-word w-full p-2"
                                    style={{ minHeight: "4rem" }}
                                >
                                    {editText + "\n"}
                                </div>
                                <textarea
                                    ref={textareaRef}
                                    className="absolute inset-0 w-full h-full bg-transparent p-2 text-base opacity-90 focus:opacity-100 outline-none resize-none overflow-hidden"
                                    value={editText}
                                    onChange={(e) => setEditText(e.target.value)}
                                    placeholder="Enter notes here"
                                />
                            </div>
                        </div>
                    ) : (
                        <>
                            {actRegex.trim() !== "" && (
                                <div className="inline-flex w-fit max-w-full items-center gap-2 mb-3 rounded border border-current/40">
                                    <code className="px-3 py-1.5 font-mono text-sm wrap-break-word whitespace-pre-wrap">
                                        {actRegex}
                                    </code>
                                    <button
                                        onClick={handleCopyRegex}
                                        aria-label="Copy regex"
                                        className="p-1.5 mr-1 rounded opacity-60 hover:opacity-100 transition-opacity shrink-0"
                                    >
                                        {copied ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                                                <rect x="9" y="9" width="13" height="13" rx="2" />
                                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            )}
                            {hasNotes && (
                                <ul className="list-disc list-outside ml-6">
                                    {actNotes.map((note, i) => (
                                        <li className="pl-2 pb-0.5" key={i}>
                                            {formatter(note)}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}