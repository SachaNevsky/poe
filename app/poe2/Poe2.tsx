// ./app/poe2/Poe2.tsx

import { GamePage } from "../shared/GamePage";
import type { Game } from "../shared/Header";
import type { Guide, Currency } from "../shared/Acts";
import guide from "./poe2_guide.json";

const CURRENCIES: Currency[] = [
	{ tag: "gold", label: "Gold" },
	{ tag: "uncut_skill_gem", label: "Uncut Skill Gem" },
	{ tag: "uncut_spirit_gem", label: "Uncut Spirit Gem" },
	{ tag: "uncut_support_gem", label: "Uncut Support Gem" },
];

interface Poe2Props {
	handleGameChange: (game: Game) => void;
}

export function Poe2({ handleGameChange }: Poe2Props) {
	return (
		<GamePage
			game="poe2"
			handleGameChange={handleGameChange}
			guide={guide as Guide}
			numActs={6}
			actKey="poe2_currentAct"
			buildsKey="poe2_act_notes_builds"
			selectedBuildKey="poe2_act_notes_selected_build"
			currencies={CURRENCIES}
		/>
	);
}
