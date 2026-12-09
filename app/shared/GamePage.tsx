// ./app/shared/GamePage.tsx

import { useState, useEffect } from "react";
import { Header, type Game } from "./Header";
import { Acts, type Guide, type Currency } from "./Acts";

interface GamePageProps {
	game: Game;
	handleGameChange: (game: Game) => void;
	guide: Guide;
	numActs: number;
	actKey: string;
	buildsKey: string;
	selectedBuildKey: string;
	currencies: Currency[];
}

export function GamePage({ game, handleGameChange, guide, numActs, actKey, buildsKey, selectedBuildKey, currencies }: GamePageProps) {
	const [currentAct, setCurrentAct] = useState<number>(1);

	useEffect(() => {
		const stored: string | null = localStorage.getItem(actKey);
		const parsed: number = Number(stored);
		if (Number.isInteger(parsed) && parsed > 0 && parsed <= numActs) {
			setCurrentAct(parsed);
		} else {
			setCurrentAct(1);
		}
	}, [actKey, numActs]);

	const handleClick = (act: number) => {
		setCurrentAct(act);
		localStorage.setItem(actKey, String(act));
	};

	return (
		<main className="lg:grid lg:grid-cols-[max-content_1fr] justify-start mx-1 lg:mx-4 my-2 lg:my-4 min-h-full">
			<Header
				className="lg:text-3xl flex lg:flex-col lg:gap-4 pb-2 lg:pb-0"
				game={game}
				handleGameChange={handleGameChange}
				numActs={numActs}
				currentAct={currentAct}
				handleClick={handleClick}
			/>
			<Acts
				className="flex flex-col"
				act={currentAct}
				guide={guide}
				buildsKey={buildsKey}
				selectedBuildKey={selectedBuildKey}
				currencies={currencies}
			/>
		</main>
	);
}
