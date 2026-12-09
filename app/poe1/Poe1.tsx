// ./app/poe1/Poe1.tsx

import { GamePage } from "../shared/GamePage";
import type { Game } from "../shared/Header";
import type { Guide, Currency } from "../shared/Acts";
import guide from "./poe1_guide.json";

const CURRENCIES: Currency[] = [
	{ tag: "wisdom", label: "Wisdom" },
	{ tag: "transmutation", label: "Transmutation" },
	{ tag: "augmentation", label: "Augmentation" },
	{ tag: "alteration", label: "Alteration" },
	{ tag: "chance", label: "Chance" },
	{ tag: "alchemy", label: "Alchemy" },
];

interface Poe1Props {
	handleGameChange: (game: Game) => void;
}

export function Poe1({ handleGameChange }: Poe1Props) {
	return (
		<GamePage
			game="poe1"
			handleGameChange={handleGameChange}
			guide={guide as Guide}
			numActs={10}
			actKey="currentAct"
			buildsKey="act_notes_builds"
			selectedBuildKey="act_notes_selected_build"
			currencies={CURRENCIES}
		/>
	);
}
