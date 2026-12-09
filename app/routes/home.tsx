// ./app/routes/home.tsx

import { useState, useEffect } from "react";
import type { Route } from "./+types/home";
import { Poe1 } from "../poe1/Poe1";
import { Poe2 } from "../poe2/Poe2";
import type { Game } from "../shared/Header";

const GAME_STORAGE_KEY = "game";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "PoE Campaign" },
    { name: "description", content: "PoE campaign leveling guide" },
  ];
}

export default function Home() {
  const [game, setGame] = useState<Game>("poe1");

  useEffect(() => {
    if (localStorage.getItem(GAME_STORAGE_KEY) === "poe2") setGame("poe2");
  }, []);

  const handleGameChange = (g: Game) => {
    setGame(g);
    localStorage.setItem(GAME_STORAGE_KEY, g);
  };

  return game === "poe2"
    ? <Poe2 handleGameChange={handleGameChange} />
    : <Poe1 handleGameChange={handleGameChange} />;
}
