// ./app/shared/Header.tsx

export type Game = "poe1" | "poe2";

interface HeaderProps {
    className: string;
    game: Game;
    handleGameChange: (game: Game) => void;
    numActs: number;
    currentAct: number;
    handleClick: (act: number) => void;
}

export function Header({ className, game, handleGameChange, numActs, currentAct, handleClick }: HeaderProps) {
    const acts: number[] = Array.from({ length: numActs }, (_, i) => i + 1);
    const games: { id: Game; label: string }[] = [
        { id: "poe1", label: "PoE1" },
        { id: "poe2", label: "PoE2" },
    ];

    return (
        <div className="w-full lg:w-auto flex flex-col gap-2 lg:gap-4">
            <div className="flex">
                {games.map(({ id, label }) =>
                    <button
                        key={id}
                        className={`flex-1 text-center rounded mr-1 lg:mr-2 last:mr-0 px-2 py-1 lg:py-2 cursor-pointer text-base lg:text-xl ${id === game ? "bg-red-900" : "bg-yellow-900"}`}
                        onClick={() => handleGameChange(id)}
                    >
                        {label}
                    </button>
                )}
            </div>
            <div className={className}>
                {acts.map((act) =>
                    <button
                        key={`act${act}`}
                        className={`flex-1 lg:flex-none lg:w-32 text-center lg:text-start rounded mr-1 lg:mr-0 px-2 lg:px-4 py-1 lg:py-2 cursor-pointer text-base lg:text-2xl ${act === currentAct ? "bg-red-900" : "bg-yellow-900"}`}
                        onClick={() => handleClick(act)}
                    >
                        <span className="lg:hidden">{act}</span>
                        <span className="hidden lg:inline">Act {act}</span>
                    </button>
                )}
            </div>
        </div>
    )
}
