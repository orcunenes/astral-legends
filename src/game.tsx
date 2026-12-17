import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Anvil,
  Backpack,
  CalendarDays,
  Castle,
  CircleDotDashed,
  Flame,
  Gem,
  GraduationCap,
  Home,
  Mail,
  Orbit,
  PawPrint,
  Shield,
  ShoppingCart,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { gsap } from "gsap";
import { ThreeCharacter } from "./three-character";
import { PixiScene } from "./pixi-scene";

type HeroClass = "Vanguard" | "Arcanist" | "Ranger";
type View = "town" | "campaign" | "hero" | "forge" | "systems" | "social" | "arena" | "events";
type Item = { id: number; name: string; slot: string; level: number; power: number; rarity: string };
type Astral = {
  id: number;
  kind: number;
  name: string;
  level: number;
  xp: number;
  rarity: string;
  locked?: boolean;
};
type BattleState = { enemyHp: number; max: number; log: string[]; turn: number; result?: Item };
type GameState = {
  name: string;
  heroClass: HeroClass;
  level: number;
  xp: number;
  gold: number;
  diamonds: number;
  bound: number;
  energy: number;
  power: number;
  attack: number;
  defense: number;
  hp: number;
  crit: number;
  stage: number;
  dailyPoints: number;
  inventorySlots: number;
  inventory: Item[];
  equipped: Record<string, Item | null>;
  sylphLevel: number;
  mountLevel: number;
  guardianLevel: number;
  academyLevel: number;
  fateLevel: number;
  guildLevel: number;
  blacksmith: number;
  tutorial: number;
  claimed: string[];
  mail: number;
  married: boolean;
  mountFeed: number;
  mountSoul: number;
  activeMount: number;
  unlockedMounts: number[];
  mountStars: Record<string, number>;
  riding: boolean;
  astralPoints: number;
  astralLuck: number;
  astralStage: number;
  astrals: Astral[];
  equippedAstrals: (Astral | null)[];
  fashionLevel: number;
  activeTitle: string;
  protectionLevel: number;
  soulCrystalLevel: number;
  soulShards: number;
  fateWheelLevel: number;
  fateEssence: number;
  tattooLevel: number;
  tattooInk: number;
  honor: number;
  honorLevel: number;
  dragonSoulLevel: number;
  dragonFood: number;
  dragonHatch: number;
  forgeOre: number;
  craftFragments: number;
  gems: Record<string, number>;
  gemLevels: Record<string, number>;
  sockets: Record<string, string[]>;
  barracksLevel: number;
  unitLevels: number[];
  activeUnit: number;
  armyPopulation: number;
  farmLevel: number;
  farmPlots: string[];
  kyanite: number;
  bountyCount: number;
  arenaTokens: number;
  catacombFloor: number;
  spireFloor: number;
  cardLevel: number;
  eudaemonLevel: number;
  eudaemonBlood: number;
  activeSylph: number;
  ownedSylphs: number[];
  sylphRanks: number[];
  sylphStars: number[];
  sylphMahra: number;
  advancedMahra: number;
  sylphSepulcrum: number;
  starSand: number;
  starTears: number;
  moonRock: number;
  moonDust: number;
  divinityShards: number;
  sylphSkillScrolls: number;
  sylphEssence: number;
  activeGuardian: number;
  ownedGuardians: number[];
  guardianLevels: number[];
  guardianSkillScrolls: number;
  booksOfWisdom: number;
  warEmblem: number;
  guardianResReduction: number;
  guardianResistance: number;
  guardianGear: number[];
  guardianDiamonds: number[];
  guardianTalent: number;
  guardianPatrol: number;
  fateGuardianLevels: number[];
  fateMaterials: number[];
  fateFreeSpins: number[];
  fateSpinCosts: number[];
  daru: number;
  troopEnlightenment: number[];
  troopEnlightenmentType: string[];
  formationSlots: number[];
  arenaAttempts: number;
  leaguePoints: number;
  leagueTier: number;
  battlegroundScore: number[];
  dryadBlessing: number;
  guildContribution: number;
  guildWealth: number;
  guildSkills: number[];
  guildBuildings: number[];
  guildMerit: number;
  guildDevotion: number;
  guildVaultUsed: number;
  stableExp: number;
  magicMountLevel: number;
  mountWhips: number;
};

const slots = ["Weapon", "Helmet", "Armor", "Gloves", "Boots", "Necklace", "Ring", "Relic"];
const rarityColor: Record<string, string> = {
  Common: "#b9c1ca",
  Rare: "#4cc9ff",
  Epic: "#bd78ff",
  Legendary: "#ffbe3f",
};
const itemIcon = (item: Item) => {
  const name = item.name.toLowerCase();
  if (name.includes("fate")) return 9;
  if (name.includes("gem")) return 10;
  return (
    (
      { Weapon: 1, Helmet: 3, Armor: 4, Gloves: 5, Boots: 6, Necklace: 7, Ring: 8, Relic: 11 } as Record<
        string,
        number
      >
    )[item.slot] ?? 11
  );
};
const activities = [
  { time: "12:00", title: "Astral Amphitheater", desc: "Cross-realm challenge • 5 rounds", icon: "♛" },
  { time: "15:30", title: "Celestial World Boss", desc: "Server-wide cooperative battle", icon: "🐉" },
  { time: "18:00", title: "Crystal Battlefield", desc: "15 vs 15 objective PvP", icon: "⚔" },
  { time: "20:00", title: "Guild Citadel", desc: "Guild raid • weekly rewards", icon: "🏰" },
];
const quests = [
  ["Complete 3 campaign battles", 20],
  ["Enhance equipment once", 10],
  ["Visit the Academy", 10],
  ["Challenge a dungeon", 20],
  ["Send friendship energy", 10],
  ["Join a timed event", 30],
];
const buildings = [
  { id: "campaign", label: "Astral Observatory", sub: "Campaign gate", x: 47, y: 19, icon: "⚔" },
  { id: "systems", label: "Royal Academy", sub: "Research", x: 19, y: 38, icon: "⌂" },
  { id: "forge", label: "Celestial Forge", sub: "Enhance gear", x: 15, y: 61, icon: "⚒" },
  { id: "social", label: "Guild Basilica", sub: "Allies & raids", x: 76, y: 57, icon: "♜" },
  { id: "events", label: "High Citadel", sub: "Timed events", x: 80, y: 25, icon: "♛" },
] as const;

const initial: GameState = {
  name: "Aster",
  heroClass: "Vanguard",
  level: 12,
  xp: 340,
  gold: 48250,
  diamonds: 320,
  bound: 740,
  energy: 86,
  power: 18420,
  attack: 4420,
  defense: 2710,
  hp: 18950,
  crit: 718,
  stage: 8,
  dailyPoints: 40,
  inventorySlots: 24,
  inventory: [
    { id: 1, name: "Stormbow", slot: "Weapon", level: 10, power: 860, rarity: "Epic" },
    { id: 2, name: "Cloudguard Helm", slot: "Helmet", level: 10, power: 420, rarity: "Rare" },
    { id: 3, name: "Sunsteel Armor", slot: "Armor", level: 20, power: 790, rarity: "Legendary" },
    { id: 4, name: "Fate Stone", slot: "Material", level: 1, power: 0, rarity: "Epic" },
    { id: 5, name: "Ruby Gem II", slot: "Gem", level: 2, power: 110, rarity: "Rare" },
  ],
  equipped: Object.fromEntries(slots.map((s) => [s, null])),
  sylphLevel: 5,
  mountLevel: 3,
  guardianLevel: 4,
  academyLevel: 6,
  fateLevel: 2,
  guildLevel: 3,
  blacksmith: 1,
  tutorial: 0,
  claimed: [],
  mail: 3,
  married: false,
  mountFeed: 551,
  mountSoul: 7160,
  activeMount: 0,
  unlockedMounts: [0, 1],
  mountStars: { "0": 1, "1": 0 },
  riding: false,
  astralPoints: 141,
  astralLuck: 18,
  astralStage: 1,
  astrals: [
    { id: 101, kind: 0, name: "Crimson Dominion", level: 2, xp: 35, rarity: "Rare" },
    { id: 102, kind: 1, name: "Sapphire Bulwark", level: 1, xp: 0, rarity: "Common" },
    { id: 103, kind: 4, name: "Blessing Spirit", level: 3, xp: 90, rarity: "Epic" },
  ],
  equippedAstrals: [null, null, null, null, null, null, null, null],
  fashionLevel: 1,
  activeTitle: "Skywarden",
  protectionLevel: 3,
  soulCrystalLevel: 5,
  soulShards: 610,
  fateWheelLevel: 5,
  fateEssence: 10530,
  tattooLevel: 1,
  tattooInk: 5,
  honor: 18569,
  honorLevel: 1,
  dragonSoulLevel: 1,
  dragonFood: 20,
  dragonHatch: 37,
  forgeOre: 84,
  craftFragments: 42,
  gems: { Attack: 6, Defense: 8, Health: 5, Critical: 4 },
  gemLevels: { Attack: 2, Defense: 2, Health: 2, Critical: 2 },
  sockets: {},
  barracksLevel: 10,
  unitLevels: [10, 1, 1, 1, 1, 1, 1, 1, 1],
  activeUnit: 0,
  armyPopulation: 240,
  farmLevel: 3,
  farmPlots: ["Gold", "XP", "Kyanite", "", "", ""],
  kyanite: 3200,
  bountyCount: 3,
  arenaTokens: 240,
  catacombFloor: 14,
  spireFloor: 1,
  cardLevel: 1,
  eudaemonLevel: 1,
  eudaemonBlood: 75,
  activeSylph: 0,
  ownedSylphs: [0, 3, 6, 9, 12, 15],
  sylphRanks: Array(24).fill(0),
  sylphStars: Array(24).fill(1),
  sylphMahra: 180,
  advancedMahra: 24,
  sylphSepulcrum: 42,
  starSand: 1250,
  starTears: 18,
  moonRock: 520,
  moonDust: 520,
  divinityShards: 600,
  sylphSkillScrolls: 12,
  sylphEssence: 240,
  activeGuardian: 1,
  ownedGuardians: [0, 1, 2],
  guardianLevels: [1, 3, 1, 0, 0, 0, 0, 0, 0, 0],
  guardianSkillScrolls: 54,
  booksOfWisdom: 0,
  warEmblem: 1,
  guardianResReduction: 1,
  guardianResistance: 1,
  guardianGear: [1, 1, 0, 0, 0, 0],
  guardianDiamonds: [1, 0, 0, 0, 0, 0],
  guardianTalent: 1,
  guardianPatrol: 0,
  fateGuardianLevels: [2, 1, 1],
  fateMaterials: [10530, 150, 90],
  fateFreeSpins: [1, 1, 1],
  fateSpinCosts: [30, 30, 30],
  daru: 8500000,
  troopEnlightenment: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  troopEnlightenmentType: ["HP", "PATK", "PATK", "MATK", "PDEF", "PDEF", "MATK", "PATK", "MATK"],
  formationSlots: [0, -1, -1, -1, -1, -1],
  arenaAttempts: 15,
  leaguePoints: 1240,
  leagueTier: 2,
  battlegroundScore: [1840, 1570],
  dryadBlessing: 0,
  guildContribution: 860,
  guildWealth: 18400,
  guildSkills: [2, 2, 1, 1, 1, 2],
  guildBuildings: [3, 3, 2, 2],
  guildMerit: 75,
  guildDevotion: 320,
  guildVaultUsed: 4,
  stableExp: 51000,
  magicMountLevel: 0,
  mountWhips: 551,
};

function loadState() {
  if (typeof window === "undefined") return initial;
  try {
    const saved = JSON.parse(localStorage.getItem("astral-legends-save") || "{}");
    const loadedLevel = Math.max(1, Math.min(80, saved.level ?? initial.level));
    return {
      ...initial,
      ...saved,
      level: loadedLevel,
      heroClass: "Vanguard" as HeroClass,
      unitLevels: initial.unitLevels.map((x, i) => saved.unitLevels?.[i] ?? x),
      guardianLevels: initial.guardianLevels.map((x, i) => saved.guardianLevels?.[i] ?? x),
      barracksLevel: Math.min(loadedLevel, saved.barracksLevel ?? initial.barracksLevel),
    };
  } catch {
    return initial;
  }
}

type AudioEngine = {
  enabled: boolean;
  music: number;
  sfx: number;
  toggle: () => void;
  setMusic: (value: number) => void;
  setSfx: (value: number) => void;
  play: (name: "click" | "attack" | "crit" | "victory" | "upgrade" | "mail" | "error") => void;
};

function useGameAudio(view: View): AudioEngine {
  const context = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const step = useRef(0);
  const [enabled, setEnabled] = useState(false);
  const [music, setMusicState] = useState(0.38);
  const [sfx, setSfxState] = useState(0.62);
  const musicRef = useRef(music);
  const sfxRef = useRef(sfx);

  const ensure = useCallback(() => {
    if (!context.current) context.current = new AudioContext();
    if (context.current.state === "suspended") void context.current.resume();
    return context.current;
  }, []);

  const tone = useCallback(
    (frequency: number, duration: number, volume: number, type: OscillatorType = "sine", delay = 0) => {
      const ctx = ensure();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime + delay;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.04);
    },
    [ensure],
  );

  const play = useCallback(
    (name: Parameters<AudioEngine["play"]>[0]) => {
      if (!enabled) return;
      const v = sfxRef.current;
      if (name === "click") tone(620, 0.06, 0.045 * v, "triangle");
      if (name === "attack") {
        tone(145, 0.13, 0.11 * v, "sawtooth");
        tone(82, 0.18, 0.08 * v, "square", 0.03);
      }
      if (name === "crit") {
        [880, 1174, 1568].forEach((n, i) => tone(n, 0.28, 0.055 * v, "triangle", i * 0.045));
      }
      if (name === "victory") {
        [392, 523, 659, 784].forEach((n, i) => tone(n, 0.55, 0.07 * v, "triangle", i * 0.11));
      }
      if (name === "upgrade") {
        [330, 440, 660].forEach((n, i) => tone(n, 0.34, 0.06 * v, "sine", i * 0.07));
      }
      if (name === "mail") {
        tone(987, 0.18, 0.05 * v, "sine");
        tone(1318, 0.3, 0.04 * v, "sine", 0.12);
      }
      if (name === "error") {
        tone(110, 0.2, 0.08 * v, "square");
      }
    },
    [enabled, tone],
  );

  useEffect(() => {
    if (!enabled) {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      return;
    }
    const scales: Record<View, number[]> = {
      town: [220, 261.63, 329.63, 392, 329.63, 261.63, 246.94, 329.63],
      campaign: [146.83, 174.61, 220, 261.63, 220, 196, 174.61, 130.81],
      hero: [196, 246.94, 293.66, 369.99, 293.66, 246.94, 220, 293.66],
      forge: [164.81, 196, 246.94, 329.63, 246.94, 220, 196, 261.63],
      systems: [174.61, 220, 277.18, 329.63, 277.18, 220, 207.65, 261.63],
      social: [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 369.99],
      arena: [146.83, 196, 220, 293.66, 261.63, 220, 196, 174.61],
      events: [220, 277.18, 329.63, 440, 329.63, 277.18, 246.94, 329.63],
    };
    const notes = scales[view];
    timer.current = setInterval(() => {
      const i = step.current++ % notes.length;
      const v = musicRef.current;
      tone(notes[i], 1.15, 0.018 * v, "triangle");
      tone(notes[i] / 2, 1.45, 0.012 * v, "sine");
      if (i % 4 === 0) tone(notes[i] * 1.5, 2.2, 0.008 * v, "sine", 0.12);
    }, 720);
    return () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
    };
  }, [enabled, tone, view]);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      void context.current?.close();
    },
    [],
  );
  const toggle = () => {
    ensure();
    setEnabled((value) => !value);
  };
  const setMusic = (value: number) => {
    musicRef.current = value;
    setMusicState(value);
  };
  const setSfx = (value: number) => {
    sfxRef.current = value;
    setSfxState(value);
  };
  return { enabled, music, sfx, toggle, setMusic, setSfx, play };
}

export function AstralLegends() {
  const [game, setGame] = useState<GameState>(initial);
  const [view, setView] = useState<View>("town");
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("Welcome to Aetheria, Skywarden.");
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [tab, setTab] = useState("Sylphs");
  const [selected, setSelected] = useState<Item | null>(null);
  const [chat, setChat] = useState([
    "[World] Lyra: World boss in 14 minutes!",
    "[Guild] Brann: Need one for the Crystal Vault.",
  ]);
  const audio = useGameAudio(view);

  useEffect(() => {
    setGame(loadState());
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("astral-legends-save", JSON.stringify(game));
  }, [game, ready]);
  useEffect(() => {
    if (!ready) return;
    const target = document.querySelector(".game-shell > .panel, .game-shell > .town");
    if (!target) return;
    const transition = gsap.fromTo(
      target,
      { autoAlpha: 0, x: 14 },
      {
        autoAlpha: 1,
        x: 0,
        duration: 0.34,
        ease: "power3.out",
        clearProps: "transform,opacity,visibility",
      },
    );
    return () => {
      transition.kill();
    };
  }, [ready, view]);

  const xpMax = game.level * 100;
  const equippedPower = useMemo(
    () => Object.values(game.equipped).reduce((a, i) => a + (i?.power || 0), 0),
    [game.equipped],
  );
  const update = (patch: Partial<GameState>) => setGame((g) => ({ ...g, ...patch }));
  const reward = (gold: number, xp: number, msg: string) => {
    setGame((g) => {
      let level = g.level,
        nextXp = g.xp + xp;
      while (nextXp >= level * 100 && level < 80) {
        nextXp -= level * 100;
        level++;
      }
      return {
        ...g,
        gold: g.gold + gold,
        xp: nextXp,
        level,
        power: g.power + Math.floor(xp / 2),
        dailyPoints: Math.min(100, g.dailyPoints + 10),
      };
    });
    audio.play("victory");
    setNotice(msg);
  };

  const startBattle = (boss = false) => {
    const max = boss ? 18000 + game.level * 850 : 4200 + game.stage * 680;
    setBattle({
      enemyHp: max,
      max,
      log: [`A Lv.${boss ? Math.max(20, game.level) : game.stage + 5} enemy approaches.`],
      turn: 1,
    });
  };
  const attack = (skill: string, multiplier: number) => {
    if (!battle) return;
    const crit = Math.random() < Math.min(0.65, game.crit / 4000);
    const damage = Math.floor(game.attack * multiplier * (0.82 + Math.random() * 0.35) * (crit ? 1.65 : 1));
    const hp = Math.max(0, battle.enemyHp - damage);
    const enemy = Math.max(180, Math.floor(game.stage * 145 + 500 - game.defense * 0.12));
    const line = `${skill} dealt ${damage.toLocaleString()}${crit ? " CRITICAL!" : ""}`;
    if (hp === 0) {
      const rarity = game.stage % 5 === 0 ? "Legendary" : game.stage % 3 === 0 ? "Epic" : "Rare";
      const levelBand = Math.min(80, Math.ceil((game.stage + 2) / 10) * 10);
      const drop: Item = {
        id: Date.now(),
        name: `${rarity} Sky ${slots[game.stage % slots.length]}`,
        slot: slots[game.stage % slots.length],
        level: levelBand,
        power: 180 + game.stage * 55,
        rarity,
      };
      setGame((g) => ({
        ...g,
        stage: g.stage + 1,
        inventory: g.inventory.length < g.inventorySlots ? [...g.inventory, drop] : g.inventory,
        energy: Math.max(0, g.energy - 6),
      }));
      reward(1200 + game.stage * 180, 90 + game.stage * 12, `Victory! ${drop.name} dropped.`);
      setBattle({
        enemyHp: 0,
        max: battle.max,
        turn: battle.turn + 1,
        log: [line, ...battle.log].slice(0, 5),
        result: drop,
      });
    } else {
      audio.play(crit ? "crit" : "attack");
      setBattle({
        enemyHp: hp,
        max: battle.max,
        turn: battle.turn + 1,
        log: [line, `Enemy strikes back for ${enemy}.`, ...battle.log].slice(0, 5),
      });
    }
  };

  const upgrade = (
    kind: keyof Pick<
      GameState,
      "sylphLevel" | "mountLevel" | "guardianLevel" | "academyLevel" | "fateLevel" | "guildLevel"
    >,
    label: string,
  ) => {
    const cost = game[kind] * 1400;
    if (game.gold < cost) return setNotice(`You need ${cost.toLocaleString()} gold.`);
    setGame((g) => ({ ...g, [kind]: g[kind] + 1, gold: g.gold - cost, power: g.power + 240 + g[kind] * 40 }));
    setNotice(`${label} advanced. Battle power increased!`);
    audio.play("upgrade");
  };
  const equip = (item: Item) => {
    if (!slots.includes(item.slot)) return setNotice("This is an upgrade material.");
    setGame((g) => {
      const replaced = g.equipped[item.slot];
      const inventory = g.inventory.filter((i) => i.id !== item.id);
      if (replaced) inventory.push(replaced);
      return {
        ...g,
        inventory,
        equipped: { ...g.equipped, [item.slot]: item },
        power: Math.max(0, g.power - (replaced?.power || 0) + item.power),
      };
    });
    setSelected(null);
    setNotice(`${item.name} equipped.`);
    audio.play("click");
  };
  const enhance = () => {
    const cost = 1500 * game.blacksmith;
    if (game.gold < cost) return setNotice("Not enough gold.");
    update({
      gold: game.gold - cost,
      blacksmith: game.blacksmith + 1,
      attack: game.attack + 120,
      power: game.power + 280,
      dailyPoints: Math.min(100, game.dailyPoints + 10),
    });
    setNotice(`All equipped gear enhanced to +${game.blacksmith}.`);
    audio.play("upgrade");
  };
  const navItems = [
    ["hero", "Bag", "", 1, 0],
    ["systems", "Sylph", "Sylphs", 50, 1],
    ["systems", "Guardian", "Guardians", 70, 2],
    ["systems", "Mount", "Mounts", 40, 3],
    ["systems", "Academy", "Academy", 18, 4],
    ["forge", "Forge", "", 6, 5],
    ["systems", "Astral", "Astrals", 25, 6],
    ["systems", "Fate", "Fates", 55, 7],
    ["systems", "Soldiers", "Soldiers", 8, 8],
    ["arena", "Arena", "", 12, 9],
    ["systems", "Skills", "Skills", 1, 10],
    ["social", "Guild", "", 16, 11],
    ["events", "Events", "", 10, 12],
  ] as const;

  if (!ready) return <main className="loading">Opening the gates of Aetheria…</main>;
  return (
    <main className="game-shell">
      <header className="topbar">
        <button
          className="brand"
          onClick={() => {
            audio.play("click");
            setView("town");
          }}
        >
          <span>✦</span>
          <b>ASTRAL LEGENDS</b>
          <small>REALMS OF AETHERIA</small>
        </button>
        <div className="profile">
          <div className="portrait">
            <img src="/assets/knight.png" alt="Hero portrait" />
            <i>{game.level}</i>
          </div>
          <div className="hero-bars">
            <b>{game.name}</b>
            <span>
              {game.heroClass} • BR {game.power.toLocaleString()}
            </span>
            <div className="health-line">
              <i style={{ width: "88%" }} />
            </div>
            <div className="rage-line">
              <i style={{ width: "62%" }} />
            </div>
          </div>
        </div>
        <div className="xp">
          <span style={{ width: `${Math.min(100, (game.xp / xpMax) * 100)}%` }} />
          <small>
            {game.xp}/{xpMax} XP
          </small>
        </div>
        <div className="currencies">
          <span>🪙 {game.gold.toLocaleString()}</span>
          <span>💎 {game.diamonds}</span>
          <span>♦ {game.bound}</span>
          <span>⚡ {game.energy}/120</span>
        </div>
        <div className="audio-controls">
          <button
            className={audio.enabled ? "sound-on" : ""}
            onClick={audio.toggle}
            title="Enable or mute audio"
          >
            {audio.enabled ? <Volume2 /> : <VolumeX />}
          </button>
          {audio.enabled && (
            <div className="mixer">
              <label>
                Music
                <input
                  aria-label="Music volume"
                  type="range"
                  min="0"
                  max="1"
                  step=".05"
                  value={audio.music}
                  onChange={(e) => audio.setMusic(Number(e.target.value))}
                />
              </label>
              <label>
                SFX
                <input
                  aria-label="Sound effect volume"
                  type="range"
                  min="0"
                  max="1"
                  step=".05"
                  value={audio.sfx}
                  onChange={(e) => audio.setSfx(Number(e.target.value))}
                />
              </label>
            </div>
          )}
        </div>
        <button
          className="mail"
          onClick={() => {
            audio.play("mail");
            update({ mail: 0 });
            setNotice("Mail rewards collected.");
          }}
        >
          <Mail />
          <i>{game.mail}</i>
        </button>
      </header>

      <nav className={`main-nav ${view === "campaign" && battle ? "battle-hidden" : ""}`}>
        {navItems.map(([id, label, target, unlock, symbol]) => (
          <button
            key={label}
            disabled={game.level < unlock}
            title={game.level < unlock ? `Unlocks at level ${unlock}` : label}
            className={view === id && (!target || tab === target) ? "active" : ""}
            onClick={() => {
              if (game.level < unlock) {
                setNotice(`${label} unlocks at level ${unlock}.`);
                return;
              }
              audio.play("click");
              if (target) setTab(target);
              setView(id);
            }}
          >
            <i
              className="menu-symbol"
              aria-hidden="true"
              style={{
                backgroundPosition: `${((symbol % 4) * 100) / 3}% ${(Math.floor(symbol / 4) * 100) / 3}%`,
              }}
            />
            <span>{label}</span>
            {game.level < unlock && <small className="unlock-level">Lv.{unlock}</small>}
          </button>
        ))}
      </nav>

      <section className="notice">
        <span>✧</span>
        {notice}
        <button onClick={() => setNotice("")}>×</button>
      </section>

      {view === "town" && <Town setView={setView} setTab={setTab} game={game} />}
      {view === "campaign" && (
        <Campaign
          game={game}
          battle={battle}
          startBattle={startBattle}
          attack={attack}
          finishBattle={(destination) => {
            setBattle(null);
            if (destination === "town") setView("town");
          }}
        />
      )}
      {view === "hero" && (
        <Hero
          game={game}
          selected={selected}
          setSelected={setSelected}
          equip={equip}
          enhance={enhance}
          equippedPower={equippedPower}
          update={update}
        />
      )}
      {view === "forge" && <Forge game={game} update={update} setNotice={setNotice} />}
      {view === "systems" && (
        <Growth game={game} tab={tab} setTab={setTab} upgrade={upgrade} update={update} />
      )}
      {view === "social" && <Social game={game} update={update} chat={chat} setChat={setChat} />}
      {view === "arena" && <ArenaSystem game={game} update={update} startBattle={startBattle} />}
      {view === "events" && <Events game={game} reward={reward} startBattle={startBattle} update={update} />}

      <footer>
        <span>Server: Celestial Dawn • UTC+3</span>
        <span>Daily reset 05:00 • Weekly reset Monday</span>
        <button
          onClick={() => {
            localStorage.removeItem("astral-legends-save");
            location.reload();
          }}
        >
          Reset hero
        </button>
      </footer>
    </main>
  );
}

function Town({
  setView,
  setTab,
  game,
}: {
  setView: (v: View) => void;
  setTab: (tab: string) => void;
  game: GameState;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  return (
    <div
      className="town"
      style={
        {
          "--far-x": `${tilt.x * -7}px`,
          "--far-y": `${tilt.y * -4}px`,
          "--upper-x": `${tilt.x * -15}px`,
          "--upper-y": `${tilt.y * -9}px`,
          "--city-x": `${tilt.x * -25}px`,
          "--city-y": `${tilt.y * -14}px`,
          "--front-x": `${tilt.x * -39}px`,
          "--front-y": `${tilt.y * -21}px`,
          "--mist-x": `${tilt.x * -46}px`,
          "--mist-y": `${tilt.y * -14}px`,
          "--light-x": `${tilt.x * 22}px`,
        } as React.CSSProperties
      }
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="iso-scene" aria-label="The layered isometric floating capital of Skyhold">
        <img className="iso-layer iso-sky" src="/assets/skyhold-isometric.png" alt="" />
        <img className="iso-layer iso-upper" src="/assets/skyhold-isometric.png" alt="" />
        <img className="iso-layer iso-city" src="/assets/skyhold-isometric.png" alt="" />
        <img className="iso-layer iso-front" src="/assets/skyhold-isometric.png" alt="" />
        <div className="iso-haze haze-far" />
        <div className="iso-haze haze-near" />
        <div className="sun-shaft shaft-a" />
        <div className="sun-shaft shaft-b" />
      </div>
      <PixiScene mode="town" />
      <div className="cloud-layer cloud-a" />
      <div className="cloud-layer cloud-b" />
      <div className="spark-field">
        {Array.from({ length: 18 }).map((_, i) => (
          <i
            key={i}
            style={
              { "--i": i, left: `${(i * 47) % 96}%`, top: `${18 + ((i * 31) % 68)}%` } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="sky-orb one" />
      <div className="sky-orb two" />
      <div className="town-title">
        <small>THE FLOATING CAPITAL</small>
        <h1>SKYHOLD</h1>
        <p>Explore the districts • WASD / arrow keys</p>
      </div>
      {buildings.map((b, i) => (
        <button
          key={b.label}
          className={`building site-${i}`}
          style={{ left: `${b.x}%`, top: `${b.y}%` }}
          onClick={() => {
            if (b.label === "Royal Academy") setTab("Academy");
            setView(b.id as View);
          }}
        >
          <span className="building-glow" />
          <i>{b.icon}</i>
          <b>{b.label}</b>
          <small>{b.sub}</small>
        </button>
      ))}
      <aside className="quest-tracker">
        <h3>QUEST TRACKER</h3>
        <p>
          <b>Into the Tempest</b>
          <br />
          Clear Campaign Stage {game.stage}
        </p>
        <p>
          <b>Daily Training</b>
          <br />
          {game.dailyPoints}/100 activity
        </p>
      </aside>
      <aside className="mini-agenda">
        <h3>NEXT EVENT</h3>
        <b>Celestial World Boss</b>
        <span>Starts in 00:14:32</span>
      </aside>
      <aside className="city-actions">
        <button onClick={() => setView("town")}>
          <Home />
          <span>Home</span>
        </button>
        <button onClick={() => setView("campaign")}>
          <CircleDotDashed />
          <span>Wilds</span>
        </button>
        <button onClick={() => setView("events")}>
          <Flame />
          <span>Boss</span>
          <em>14:32</em>
        </button>
        <button onClick={() => setView("social")}>
          <ShoppingCart />
          <span>Market</span>
        </button>
        <button onClick={() => setView("campaign")}>
          <Swords />
          <span>Duel</span>
        </button>
      </aside>
      <div className="world-chat">
        <p>
          <b>System</b> The Celestial Forge has completed an enhancement.
        </p>
        <p>
          <b>Guild</b> Lyra is recruiting for Crystal Vault.
        </p>
        <span>Server time 09:26</span>
      </div>
    </div>
  );
}

function Campaign({
  game,
  battle,
  startBattle,
  attack,
  finishBattle,
}: {
  game: GameState;
  battle: BattleState | null;
  startBattle: (b?: boolean) => void;
  attack: (s: string, m: number) => void;
  finishBattle: (destination: "map" | "town") => void;
}) {
  const [casting, setCasting] = useState<{ name: string; kind: number } | null>(null);
  const [bossTurn, setBossTurn] = useState(false);
  const campaignRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (campaignRef.current) campaignRef.current.scrollTop = 0;
  }, [battle?.result, casting, bossTurn]);
  const cast = (name: string, multiplier: number, kind: number) => {
    if (casting || bossTurn) return;
    setCasting({ name, kind });
    setTimeout(() => attack(name, multiplier), 520);
    setTimeout(() => {
      setCasting(null);
      setBossTurn(true);
    }, 1150);
    setTimeout(() => setBossTurn(false), 2050);
  };
  return (
    <div className="panel campaign" ref={campaignRef}>
      <div className="section-head">
        <div>
          <small>CHAPTER II • THE SHATTERED SKIES</small>
          <h1>Campaign Expedition</h1>
        </div>
        <div className="energy">⚡ {game.energy}/120</div>
      </div>
      {battle?.result ? (
        <div className="battle-result">
          <div className="result-rays" />
          <ThreeCharacter
            className="result-knight"
            model="/assets/models/Knight.glb"
            animation="Cheer"
            accent="#ffd45c"
          />
          <section>
            <small>STAGE {game.stage - 1} CLEAR</small>
            <h2>VICTORY</h2>
            <div className="result-grade">S</div>
            <div className="result-rewards">
              <article>
                <i className={`item-sprite item-${itemIcon(battle.result)}`} />
                <span>
                  <b>{battle.result.name}</b>
                  <small>
                    {battle.result.rarity} · Lv.{battle.result.level}
                  </small>
                </span>
              </article>
              <article>
                <Gem />
                <span>
                  <b>{(1200 + (game.stage - 1) * 180).toLocaleString()}</b>
                  <small>Gold earned</small>
                </span>
              </article>
            </div>
            <div className="result-actions">
              <button onClick={() => finishBattle("map")}>Stage Map</button>
              <button onClick={() => finishBattle("town")}>Return to Skyhold</button>
            </div>
          </section>
        </div>
      ) : !battle ? (
        <div className="stage-map">
          {[0, 1, 2, 3, 4].map((n) => {
            const s = game.stage - 2 + n;
            return (
              <button
                key={s}
                className={`stage ${n === 2 ? "current" : ""} ${s < game.stage ? "done" : ""}`}
                onClick={() => startBattle(false)}
              >
                <span>{s < game.stage ? "✓" : s}</span>
                <b>{n === 4 ? "Storm Tyrant" : "Sky Ruins"}</b>
                <small>{n === 2 ? "Current" : s < game.stage ? "Cleared" : "Locked"}</small>
              </button>
            );
          })}
          <div className="drop-preview">
            <h3>STAGE {game.stage} REWARDS</h3>
            <div>🎁 Level {Math.min(80, Math.ceil((game.stage + 2) / 10) * 10)} equipment</div>
            <div>🪙 {(1200 + game.stage * 180).toLocaleString()} gold</div>
            <button onClick={() => startBattle(false)}>ENTER BATTLE • 6 ⚡</button>
          </div>
        </div>
      ) : (
        <div
          className={`battlefield ${casting ? `casting cast-${casting.kind}` : ""} ${bossTurn ? "boss-turn" : ""}`}
        >
          <div className="battle-depth back" />
          <div className="battle-depth mid" />
          <div className="battle-floor" />
          <PixiScene mode="battle" />
          <div className="battle-particles">
            {Array.from({ length: 22 }).map((_, i) => (
              <i
                key={i}
                style={
                  {
                    "--i": i,
                    left: `${3 + ((i * 43) % 94)}%`,
                    top: `${18 + ((i * 31) % 65)}%`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <div className="battle-camera-flash" />
          <div className="battle-vignette" />
          <div className="boss-hud">
            <strong>x4</strong>
            <div>
              <i style={{ width: `${(battle.enemyHp / battle.max) * 100}%` }} />
              <b>
                {battle.enemyHp.toLocaleString()} / {battle.max.toLocaleString()}
              </b>
            </div>
            <span>69</span>
            <em>&lt;Elite&gt; Abyssal Tempest Warden</em>
          </div>
          <div className="auto-banner">Auto Battle in Progress · Turn {battle.turn}</div>
          <div className="fighter ally model-fighter">
            <span className="combat-shadow" />
            <ThreeCharacter
              model="/assets/models/Knight.glb"
              animation={casting ? "2H_Melee_Attack_Spin" : bossTurn ? "Hit_A" : "2H_Melee_Idle"}
              facing="right"
              accent="#58c9ff"
            />
            <b>{game.name}</b>
            <i>Lv. {game.level}</i>
          </div>
          <div className="battle-guardian model-guardian">
            <span className="combat-shadow" />
            <ThreeCharacter
              model="/assets/models/Rogue_Hooded.glb"
              animation={casting?.kind === 5 ? "1H_Ranged_Shoot" : "1H_Ranged_Aiming"}
              facing="right"
              accent="#ffd95e"
            />
            <b>Solar Guardian</b>
            <small>Assist</small>
          </div>
          <div className="fighter enemy model-fighter">
            <span className="boss-aura" />
            <span className="boss-sigil" />
            <span className="combat-shadow" />
            <ThreeCharacter
              model="/assets/models/Barbarian.glb"
              animation={bossTurn ? "2H_Melee_Attack_Chop" : casting ? "Hit_A" : "2H_Melee_Idle"}
              facing="left"
              accent="#ff473d"
            />
            <b>Abyssal Warden</b>
            <div className="hpbar">
              <i style={{ width: `${(battle.enemyHp / battle.max) * 100}%` }} />
            </div>
          </div>
          <div className="battle-fx projectile" />
          <div className="battle-fx arrow-rain" />
          <div className="battle-fx astral-lance" />
          <div className="battle-fx impact" />
          <div className="battle-fx shockwave" />
          <div className="battle-fx boss-claw" />
          <div className="battle-fx boss-bolt" />
          <div className="damage-number">
            {casting
              ? `${casting.kind > 2 ? "CRIT " : ""}${Math.round(game.attack * (1 + casting.kind * 0.28)).toLocaleString()}`
              : ""}
          </div>
          <div className="hero-damage">{bossTurn ? "8,742" : ""}</div>
          {casting && <div className="skill-callout">{casting.name}</div>}
          <div className="combat-log">
            {battle.log.slice(-3).map((l: string, i: number) => (
              <p key={i}>{l}</p>
            ))}
          </div>
          <button className="afk-toggle">AFK</button>
          <div className="battle-status">
            <div className="sylph-meter">
              <i className="game-symbol symbol-1" />
              <b>Sylph Awakening</b>
              <span>250 / 3000</span>
            </div>
            <div className="hero-bars">
              <div>
                <i style={{ width: "100%" }} />
                <b>
                  {game.hp.toLocaleString()} / {game.hp.toLocaleString()}
                </b>
              </div>
              <div>
                <i style={{ width: "42%" }} />
                <b>53 / 125</b>
              </div>
            </div>
          </div>
          <div className="skills">
            {[
              ["Piercing Shot", 1, 16],
              ["Rune of Fury", 1.25, 8],
              ["Astral Focus", 1.55, 5],
              ["Sylph Burst", 2.25, 1],
              ["Guardian Rush", 1.8, 2],
              ["Void Sever", 2.6, 6],
            ].map(([name, mult, icon], i) => (
              <button
                key={String(name)}
                disabled={!!casting || bossTurn}
                onClick={() => cast(String(name), Number(mult), i + 1)}
                title={`${name} · ${Math.round(Number(mult) * 100)}% ATK`}
              >
                <i className={`game-symbol symbol-${icon}`} />
                <b>{name}</b>
                <small>{i === 3 ? "40/100" : i < 2 ? `${i + 1}` : ""}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Hero({ game, selected, setSelected, equip, enhance, equippedPower, update }: any) {
  const [page, setPage] = useState("Inventory");
  const unlock = () =>
    game.bound >= 120 && update({ bound: game.bound - 120, inventorySlots: game.inventorySlots + 8 });
  return (
    <div className="panel hero-page">
      <div className="section-head">
        <div>
          <small>CHARACTER & EQUIPMENT</small>
          <h1>
            {game.name} <em>BR {(game.power + equippedPower).toLocaleString()}</em>
          </h1>
        </div>
        <button className="gold-button" onClick={enhance}>
          Enhance all +{game.blacksmith}
        </button>
      </div>
      <nav className="character-tabs">
        {[
          "Inventory",
          "Fashion",
          "Titles",
          "Stats",
          "Protection",
          "Soul Crystal",
          "Fate Wheel",
          "Tattoos",
          "Honor",
          "Dragon Soul",
        ].map((x) => (
          <button className={page === x ? "active" : ""} onClick={() => setPage(x)} key={x}>
            {x}
          </button>
        ))}
      </nav>
      {page === "Inventory" ? (
        <div className="hero-layout">
          <div className="paperdoll">
            <div className="fixed-class">
              <b>DAWN VANGUARD</b>
              <small>Permanent Knight Class</small>
            </div>
            <div className="hero-art hero-asset">
              <div className="hero-rune-ring" />
              <div className="hero-aura" />
              <div className="hero-platform" />
              <ThreeCharacter
                className="inventory-knight"
                model="/assets/models/Knight.glb"
                animation="2H_Melee_Idle"
                accent="#6ecbff"
              />
              <div className="hero-petals">
                {Array.from({ length: 18 }).map((_, i) => (
                  <i
                    key={i}
                    style={
                      {
                        "--p": i,
                        left: `${8 + ((i * 37) % 84)}%`,
                        top: `${18 + ((i * 29) % 67)}%`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              <span className="hero-spark">✦</span>
            </div>
            <div className="gear-grid">
              {slots.map((s) => {
                const equipped = game.equipped[s];
                return (
                  <button
                    key={s}
                    className={`gear ${equipped ? `rarity-${equipped.rarity.toLowerCase()}` : ""}`}
                    style={{ gridArea: s.toLowerCase() }}
                    title={equipped?.name || s}
                  >
                    <small>{s}</small>
                    {equipped ? (
                      <b className={`equipped-item item-sprite item-${itemIcon(equipped)}`} />
                    ) : (
                      <b>+</b>
                    )}
                    <i>{equipped?.name || "Empty"}</i>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="stats">
            <h3>COMBAT ATTRIBUTES</h3>
            <p>
              <span>Attack</span>
              <b>{game.attack.toLocaleString()}</b>
            </p>
            <p>
              <span>Defense</span>
              <b>{game.defense.toLocaleString()}</b>
            </p>
            <p>
              <span>Health</span>
              <b>{game.hp.toLocaleString()}</b>
            </p>
            <p>
              <span>Critical</span>
              <b>{game.crit.toLocaleString()}</b>
            </p>
            <p>
              <span>Equipment</span>
              <b>+{game.blacksmith}</b>
            </p>
            <button onClick={() => setSelected(game.inventory[0])}>Auto equip best</button>
          </div>
          <div className="inventory">
            <div className="inventory-head">
              <h3>INVENTORY</h3>
              <span>
                {game.inventory.length}/{game.inventorySlots}
              </span>
            </div>
            <div className="bag">
              {Array.from({ length: game.inventorySlots }).map((_, i) => {
                const it = game.inventory[i];
                return (
                  <button
                    key={i}
                    title={it?.name}
                    onClick={() => it && setSelected(it)}
                    className={`${selected?.id === it?.id ? "selected " : ""}${it ? `rarity-${it.rarity.toLowerCase()}` : ""}`}
                  >
                    {it ? (
                      <>
                        <i className={`item-sprite item-${itemIcon(it)}`} aria-hidden="true" />
                        <small>Lv.{it.level}</small>
                      </>
                    ) : (
                      <span />
                    )}
                  </button>
                );
              })}
            </div>
            <button className="unlock" onClick={unlock}>
              🔒 Unlock 8 slots • 120 ♦
            </button>
            {selected && (
              <div className="item-card">
                <b style={{ color: rarityColor[selected.rarity] }}>{selected.name}</b>
                <span>
                  {selected.rarity} • {selected.slot} • Lv.{selected.level}
                </span>
                <p>Power +{selected.power}</p>
                <button onClick={() => equip(selected)}>Equip</button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <CharacterSystem page={page} game={game} update={update} equippedPower={equippedPower} />
      )}
    </div>
  );
}

function CharacterSystem({ page, game, update, equippedPower }: any) {
  const upgrade = (field: string, currency: string, cost: number, power: number) => {
    if (game[currency] < cost) return;
    update({ [field]: game[field] + 1, [currency]: game[currency] - cost, power: game.power + power });
  };
  const hero = (
    <div className="suite-hero">
      <ThreeCharacter
        className="suite-knight"
        model="/assets/models/Knight.glb"
        animation="2H_Melee_Idle"
        accent="#6ecbff"
      />
      <b>{game.activeTitle}</b>
      <span>BR {(game.power + equippedPower).toLocaleString()}</span>
      <div className="suite-xp">
        <i style={{ width: `${(game.xp / (game.level * 100)) * 100}%` }} />
        <small>
          Lv.{game.level}　{game.xp}/{game.level * 100} EXP
        </small>
      </div>
    </div>
  );
  if (page === "Stats")
    return (
      <div className="character-suite">
        {hero}
        <section className="stat-sheet">
          <h2>Complete Attributes</h2>
          {[
            ["Strength", game.attack / 3],
            ["Armor", game.defense],
            ["Intellect", game.fateLevel * 190],
            ["Endurance", game.hp / 12],
            ["Leadership", game.guildLevel * 288],
            ["Attack", game.attack],
            ["Defense", game.defense],
            ["Critical", game.crit],
            ["Max HP", game.hp],
            ["Troops", game.level * 20],
          ].map((x) => (
            <p key={x[0] as string}>
              <span>{x[0]}</span>
              <b>{Math.floor(Number(x[1])).toLocaleString()}</b>
            </p>
          ))}
          <h3>ELEMENT RESISTANCE</h3>
          {["Fire", "Water", "Wind", "Lightning", "Dark", "Light"].map((x, i) => (
            <p key={x}>
              <span>{x}</span>
              <b>{game.protectionLevel * (95 + i * 17)}</b>
            </p>
          ))}
        </section>
      </div>
    );
  if (page === "Fashion")
    return (
      <div className="character-suite">
        {hero}
        <section className="collection">
          <h2>Fashion Collection</h2>
          <div className="fashion-preview">
            <div className="system-asset asset-0" />
            <div className="system-asset asset-1" />
          </div>
          <p>Collection bonuses stack even when appearances are hidden.</p>
          <div className="collection-grid">
            {[
              "Crimson Ascendant Wings",
              "Celestial Crown",
              "Moonlit Regalia",
              "Dragonfire Weapon",
              "Wedding Authority",
              "Temple Radiance",
            ].map((x, i) => (
              <article className={i > game.fashionLevel ? "locked" : ""} key={x}>
                <div className={`system-asset asset-${i % 2}`} />
                <b>{x}</b>
                <span>{"★".repeat(Math.min(5, game.fashionLevel))}</span>
                <button
                  onClick={() =>
                    update({ fashionLevel: Math.max(game.fashionLevel, i + 1), power: game.power + 180 })
                  }
                >
                  {i <= game.fashionLevel ? "Wear" : "Activate"}
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  if (page === "Titles")
    return (
      <div className="character-suite">
        {hero}
        <section className="title-list">
          <h2>Titles & Achievements</h2>
          {[
            ["Skywarden", "Complete the opening chapter", 0],
            ["Great Warrior", "Reach top 10 personal power", 1],
            ["Master Ranger", "Win 20 arena battles", 2],
            ["Elite Soldier", "Reach 4,000 Honor", 3],
            ["Dragonbound", "Hatch a Dragon Soul", 4],
          ].map((t, i) => (
            <article key={t[0] as string}>
              <div>
                <b>{t[0]}</b>
                <span>{t[1]}</span>
                <small>Power +{(i + 1) * 120}</small>
              </div>
              <button onClick={() => update({ activeTitle: t[0], power: game.power + 20 })}>
                {game.activeTitle === t[0] ? "Equipped" : "Equip"}
              </button>
            </article>
          ))}
        </section>
      </div>
    );
  const configs: any = {
    Protection: {
      asset: 2,
      title: "Elemental Protection",
      level: game.protectionLevel,
      currency: "gold",
      amount: game.gold,
      cost: 20000,
      field: "protectionLevel",
      desc: "Upgrade six elemental resistances and resistance reduction.",
    },
    "Soul Crystal": {
      asset: 3,
      title: "Soul Crystal",
      level: game.soulCrystalLevel,
      currency: "soulShards",
      amount: game.soulShards,
      cost: 58,
      field: "soulCrystalLevel",
      desc: "Amplifies every gem socketed into equipped gear.",
    },
    "Fate Wheel": {
      asset: 4,
      title: "Fate Wheel",
      level: game.fateWheelLevel,
      currency: "fateEssence",
      amount: game.fateEssence,
      cost: 350,
      field: "fateWheelLevel",
      desc: "Unlock fate rings and permanent attack and health bonuses.",
    },
    Tattoos: {
      asset: 5,
      title: "Dragon Tattoos",
      level: game.tattooLevel,
      currency: "tattooInk",
      amount: game.tattooInk,
      cost: 3,
      field: "tattooLevel",
      desc: "Inscribe dragon traits with powerful gains and balancing penalties.",
    },
    Honor: {
      asset: 6,
      title: "Gladiator Honor",
      level: game.honorLevel,
      currency: "honor",
      amount: game.honor,
      cost: 20000,
      field: "honorLevel",
      desc: "Raise battlefield rank from Gladiator to Warlord and unlock titles.",
    },
    "Dragon Soul": {
      asset: game.dragonHatch >= 60 ? 7 : 8,
      title: "Dragon Soul",
      level: game.dragonSoulLevel,
      currency: "dragonFood",
      amount: game.dragonFood,
      cost: 5,
      field: "dragonSoulLevel",
      desc: "Feed the celestial egg, hatch your dragon and evolve its soul.",
    },
  };
  const c = configs[page];
  const doUpgrade = () => {
    if (page === "Dragon Soul" && game.dragonHatch < 60) {
      if (game.dragonFood < 5) return;
      update({
        dragonFood: game.dragonFood - 5,
        dragonHatch: Math.min(60, game.dragonHatch + 8),
        power: game.power + 100,
      });
      return;
    }
    upgrade(c.field, c.currency, c.cost, 260);
  };
  return (
    <div className="character-suite">
      {hero}
      <section className="progress-system">
        <div className={`system-asset asset-${c.asset}`} />
        <h2>{c.title}</h2>
        <div className="rank-stars">
          {"★".repeat(Math.min(5, c.level))}
          {"☆".repeat(Math.max(0, 5 - c.level))}
        </div>
        <p>{c.desc}</p>
        <div className="upgrade-comparison">
          <article>
            <small>CURRENT</small>
            <b>Lv. {c.level}</b>
            <span>Attack +{c.level * 110}</span>
            <span>Defense +{c.level * 45}</span>
          </article>
          <strong>➜</strong>
          <article>
            <small>NEXT</small>
            <b>Lv. {c.level + 1}</b>
            <span>Attack +{(c.level + 1) * 110}</span>
            <span>Defense +{(c.level + 1) * 45}</span>
          </article>
        </div>
        {page === "Dragon Soul" && game.dragonHatch < 60 && (
          <div className="hatch-bar">
            <i>
              <span style={{ width: `${(game.dragonHatch / 60) * 100}%` }} />
            </i>
            {game.dragonHatch}/60 incubation
          </div>
        )}
        <div className="system-currency">
          {c.amount.toLocaleString()} available　•　{c.cost} required
        </div>
        <button className="red-button" onClick={doUpgrade}>
          {page === "Dragon Soul" && game.dragonHatch < 60 ? "Feed Egg" : "Upgrade"}
        </button>
      </section>
    </div>
  );
}

function Forge({ game, update, setNotice }: any) {
  const [mode, setMode] = useState<"Enhance" | "Socket" | "Craft" | "Transmute">("Enhance");
  const [gear, setGear] = useState<Item>(
    game.inventory.find((x: Item) => slots.includes(x.slot)) || game.inventory[0],
  );
  const [gem, setGem] = useState("Attack");
  const cost = 1800 * (game.blacksmith + 1);
  const enhance = () => {
    if (game.gold < cost) return setNotice("Not enough gold.");
    update({
      gold: game.gold - cost,
      blacksmith: game.blacksmith + 1,
      power: game.power + gear.power / 4,
      attack: game.attack + 90,
    });
    setNotice(`${gear.name} enhanced to +${game.blacksmith + 1}.`);
  };
  const socket = () => {
    if ((game.gems[gem] || 0) < 1) return setNotice(`No ${gem} gems available.`);
    const existing = game.sockets[String(gear.id)] || [];
    if (existing.length >= 4) return setNotice("All four sockets are occupied.");
    update({
      gems: { ...game.gems, [gem]: game.gems[gem] - 1 },
      sockets: { ...game.sockets, [String(gear.id)]: [...existing, gem] },
      power: game.power + game.gemLevels[gem] * 120,
    });
    setNotice(`${gem} gem socketed.`);
  };
  const craft = () => {
    const level = Math.min(80, Math.max(20, Math.ceil(game.level / 10) * 10));
    if (game.craftFragments < 20 || game.gold < 12000)
      return setNotice("Requires 20 fragments and 12,000 gold.");
    const item: Item = {
      id: Date.now(),
      name: `Skyforged Lv.${level} ${slots[game.inventory.length % slots.length]}`,
      slot: slots[game.inventory.length % slots.length],
      level,
      power: level * 58,
      rarity: level >= 60 ? "Legendary" : "Epic",
    };
    update({
      craftFragments: game.craftFragments - 20,
      gold: game.gold - 12000,
      inventory: [...game.inventory, item],
    });
    setGear(item);
    setNotice(`${item.name} crafted.`);
  };
  const transmute = () => {
    if (game.gems[gem] < 3) return setNotice("Three matching gems are required.");
    update({
      gems: { ...game.gems, [gem]: game.gems[gem] - 3 },
      gemLevels: { ...game.gemLevels, [gem]: game.gemLevels[gem] + 1 },
      power: game.power + 160,
    });
    setNotice(`${gem} gem advanced to Lv.${game.gemLevels[gem] + 1}.`);
  };
  const action =
    mode === "Enhance" ? enhance : mode === "Socket" ? socket : mode === "Craft" ? craft : transmute;
  return (
    <div className="panel forge-page">
      <div className="section-head">
        <div>
          <small>CELESTIAL WORKSHOP</small>
          <h1>Blacksmith</h1>
        </div>
        <div className="forge-wallet">
          🪙 {game.gold.toLocaleString()}　⛏ {game.forgeOre}　◆ {game.craftFragments}
        </div>
      </div>
      <nav className="forge-tabs">
        {(["Enhance", "Socket", "Craft", "Transmute"] as const).map((x) => (
          <button className={mode === x ? "active" : ""} onClick={() => setMode(x)} key={x}>
            {x}
          </button>
        ))}
      </nav>
      <div className="forge-layout">
        <section className="forge-inventory">
          <h2>{mode === "Craft" ? "Crafting Recipes" : "Equipment & Materials"}</h2>
          <div className="forge-items">
            {game.inventory.slice(0, 20).map((it: Item) => (
              <button
                className={gear?.id === it.id ? "selected" : ""}
                onClick={() => setGear(it)}
                key={it.id}
              >
                <i className={`item-sprite item-${itemIcon(it)}`} />
                <small>Lv.{it.level}</small>
              </button>
            ))}
          </div>
          {mode !== "Enhance" && (
            <>
              <h3>GEM VAULT</h3>
              <div className="gem-row">
                {Object.keys(game.gems).map((g, i) => (
                  <button className={gem === g ? "selected" : ""} onClick={() => setGem(g)} key={g}>
                    <i className={`forge-gem gem-${i}`} />
                    <b>{g}</b>
                    <small>
                      Lv.{game.gemLevels[g]} ×{game.gems[g]}
                    </small>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
        <section className="forge-station">
          <div className="forge-sparks" />
          {mode === "Craft" ? (
            <div className="recipe">
              <i className="item-sprite item-11" />
              <h2>Skyforged Lv.{Math.min(80, Math.max(20, Math.ceil(game.level / 10) * 10))} Equipment</h2>
              <p>Creates an Epic or Legendary item appropriate for your current level band.</p>
              <div>
                <span>◆ Fragments　{game.craftFragments}/20</span>
                <span>🪙 Gold　{game.gold.toLocaleString()}/12,000</span>
              </div>
            </div>
          ) : (
            <>
              <div className="forge-gear">
                <i className={`item-sprite item-${itemIcon(gear)}`} />
                <b>{gear.name}</b>
                <span>
                  {gear.rarity} • Lv.{gear.level} • +{game.blacksmith}
                </span>
              </div>
              {mode === "Enhance" && (
                <div className="forge-compare">
                  <span>Power {gear.power}</span>
                  <strong>➜</strong>
                  <span>Power {Math.floor(gear.power * 1.12)}</span>
                  <p>Success rate 100% • next enhancement +{game.blacksmith + 1}</p>
                </div>
              )}
              {mode === "Socket" && (
                <div className="socket-board">
                  <div className="socket-gear">
                    <i className={`item-sprite item-${itemIcon(gear)}`} />
                  </div>
                  {[0, 1, 2, 3].map((i) => (
                    <div className="gem-socket" key={i}>
                      {game.sockets[String(gear.id)]?.[i] ? (
                        <i
                          className={`forge-gem gem-${Object.keys(game.gems).indexOf(game.sockets[String(gear.id)][i])}`}
                        />
                      ) : (
                        "+"
                      )}
                    </div>
                  ))}
                  <p>Recommended: Attack, Critical, Defense and Health</p>
                </div>
              )}
              {mode === "Transmute" && (
                <div className="transmute-board">
                  <div>
                    <i className={`forge-gem gem-${Object.keys(game.gems).indexOf(gem)}`} />
                    <b>3 × Lv.{game.gemLevels[gem]}</b>
                  </div>
                  <strong>➜</strong>
                  <div>
                    <i className={`forge-gem gem-${Object.keys(game.gems).indexOf(gem)}`} />
                    <b>1 × Lv.{game.gemLevels[gem] + 1}</b>
                  </div>
                  <p>Merge matching gems, or select another type to change the active recipe.</p>
                </div>
              )}
            </>
          )}
          <button className="forge-action" onClick={action}>
            {mode} •{" "}
            {mode === "Enhance"
              ? `${cost.toLocaleString()} 🪙`
              : mode === "Socket"
                ? `1 ${gem} Gem`
                : mode === "Craft"
                  ? "20 ◆ + 12,000 🪙"
                  : "3 Gems"}
          </button>
        </section>
      </div>
    </div>
  );
}

function Growth({ game, tab, setTab, upgrade, update }: any) {
  const systems = [
    [
      "Sylphs",
      1,
      "Sylph Sanctuary",
      game.sylphLevel,
      "Collect, awaken, refine and merge all elemental Sylph lines.",
    ],
    [
      "Guardians",
      2,
      "Eudaemon Hall",
      game.guardianLevel,
      "Summon Eudaemons, learn skills and strengthen War Emblems.",
    ],
    ["Mounts", 3, "Nimbus Stag", game.mountLevel, "Train mounts to unlock speed, stats and new appearances."],
    [
      "Academy",
      9,
      "Royal Academy",
      game.academyLevel,
      "Research attack, defense, troop and economy technologies.",
    ],
    ["Fates", 10, "Celestial Fate", game.fateLevel, "Use Fate Stones to awaken permanent constellations."],
    [
      "Astrals",
      5,
      "Celestial Astrology",
      game.astralStage,
      "Capture, merge and equip astrals to shape your combat destiny.",
    ],
    [
      "Soldiers",
      11,
      "Royal Barracks",
      game.barracksLevel,
      "Recruit, train and deploy troop formations alongside your knight.",
    ],
    [
      "Skills",
      6,
      "Ascension Arts",
      Math.floor(game.level / 10),
      "Unlock skill branches and class advancement at level 80.",
    ],
  ];
  const current = systems.find((s) => s[0] === tab) || systems[0];
  const key: any = {
    Sylphs: "sylphLevel",
    Guardians: "guardianLevel",
    Mounts: "mountLevel",
    Academy: "academyLevel",
    Fates: "fateLevel",
  };
  return (
    <div className="panel growth">
      <div className="section-head">
        <div>
          <small>LONG-TERM PROGRESSION</small>
          <h1>Hall of Ascension</h1>
        </div>
      </div>
      {tab === "Sylphs" ? (
        <SylphSystem game={game} update={update} />
      ) : tab === "Guardians" ? (
        <GuardianSystem game={game} update={update} />
      ) : tab === "Mounts" ? (
        <MountSystem game={game} update={update} />
      ) : tab === "Astrals" ? (
        <AstralSystem game={game} update={update} />
      ) : tab === "Fates" ? (
        <FateSystem game={game} update={update} />
      ) : tab === "Soldiers" ? (
        <SoldierSystem game={game} update={update} />
      ) : (
        <div className="system-focus">
          <div className="system-art">
            <span className={`game-symbol symbol-${current[1]}`} />
            <div className="rings" />
            <small>ACTIVE</small>
          </div>
          <div>
            <small>{String(current[0]).toUpperCase()} DEVELOPMENT</small>
            <h2>{current[2]}</h2>
            <p>{current[4]}</p>
            <div className="level-track">
              <b>Rank {current[3]}</b>
              <i>
                <span style={{ width: `${Math.min(90, Number(current[3]) * 9)}%` }} />
              </i>
              <em>Rank {Number(current[3]) + 1}</em>
            </div>
            <div className="bonuses">
              <span>Attack +{Number(current[3]) * 120}</span>
              <span>HP +{Number(current[3]) * 450}</span>
              <span>Power +{Number(current[3]) * 310}</span>
            </div>
            {key[tab] ? (
              <button className="gold-button" onClick={() => upgrade(key[tab], tab)}>
                ADVANCE • {(Number(current[3]) * 1400).toLocaleString()} 🪙
              </button>
            ) : (
              <button className="locked">Unlocks at Level 80</button>
            )}
          </div>
        </div>
      )}
      <div className="milestones">
        {[10, 20, 30, 40, 50, 60, 70, 80].map((l) => (
          <div className={game.level >= l ? "reached" : ""} key={l}>
            <b>Lv.{l}</b>
            <span>
              {l === 20
                ? "Runes"
                : l === 30
                  ? "Guardian"
                  : l === 40
                    ? "Marriage"
                    : l === 50
                      ? "Talents"
                      : l === 60
                        ? "Soulforge"
                        : l === 70
                          ? "Mythic Gear"
                          : l === 80
                            ? "Class Ascension"
                            : "Arena"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const sylphs = [
  ["Iris", "Water", 1, "MATK", "Deluge Strike"],
  ["Triton", "Water", 2, "MATK", "Tsunami"],
  ["Poseidon", "Water", 3, "MATK", "Acheron Wave"],
  ["Pan", "Wind", 1, "PATK", "Shock Wave"],
  ["Medusa", "Wind", 2, "PATK", "Airy Guardian"],
  ["Goddess of Prosperity", "Wind", 3, "PATK", "Baleful Strike"],
  ["Amazon Queen", "Fire", 1, "PATK", "Burning Strike"],
  ["Cerberus", "Fire", 2, "PATK", "Dragon Blast"],
  ["Ares", "Fire", 3, "PATK", "Vulcan's Judgment"],
  ["Eve", "Electro", 1, "MATK", "Lightning Strike"],
  ["Hercules", "Electro", 2, "MATK", "Thunder Wave"],
  ["Zeus", "Electro", 3, "MATK", "Jupiter's Wrath"],
  ["Hades", "Dark", 1, "PATK", "Shadow Strike"],
  ["Gaia", "Dark", 2, "PATK", "Devour Soul"],
  ["Hecate", "Dark", 3, "PATK", "Endless Night"],
  ["Apollo", "Light", 1, "MATK", "Holy Seal"],
  ["Athena", "Light", 2, "MATK", "Sacred Light"],
  ["Venus", "Light", 3, "MATK", "Divine Prayer"],
  ["Loki", "Light + Dark", 1, "Hybrid", "Twilight Ruin"],
  ["Odin", "Light + Dark", 2, "Hybrid", "Ragnarök"],
  ["Freya", "Wind + Water", 1, "Hybrid", "Frozen Tempest"],
  ["Frigga", "Wind + Water", 2, "Hybrid", "Winter Dominion"],
  ["Tyre", "Electro + Fire", 1, "Hybrid", "Voltaic Blaze"],
  ["Thor", "Electro + Fire", 2, "Hybrid", "God of Thunder"],
] as const;
const sylphElements: Record<string, string> = {
  Water: "💧",
  Wind: "🌪",
  Fire: "🔥",
  Electro: "⚡",
  Dark: "☾",
  Light: "☀",
  "Light + Dark": "☯",
  "Wind + Water": "❄",
  "Electro + Fire": "🌋",
};
const sylphResist: Record<string, string> = {
  Water: "Fire +100 · Water +200 · Electro −200",
  Wind: "Fire −200 · Wind +200 · Electro +100",
  Fire: "Fire +200 · Water −200 · Wind +100",
  Electro: "Electro +200 · Water +100 · Wind −200",
  Dark: "Dark +100 · Light −200",
  Light: "Light +100 · Dark −200",
  "Light + Dark": "Light/Dark fusion resistance",
  "Wind + Water": "Wind/Water fusion resistance",
  "Electro + Fire": "Electro/Fire fusion resistance",
};
const sylphSkills: Record<string, string[]> = {
  Water: ["Deluge Strike", "Warm Spring", "Acheron Wave", "Ocean Mirror"],
  Wind: ["Shock Wave", "Airy Guardian", "Baleful Strike", "Wind's Grace"],
  Fire: ["Burning Strike", "Dragon Blast", "Vulcan's Judgment", "Scorching Shield"],
  Electro: ["Lightning Strike", "Thunder Wave", "Jupiter's Wrath", "Electro Shield"],
  Dark: ["Shadow Strike", "Devour Soul", "Endless Night", "Dementia"],
  Light: ["Holy Seal", "Sacred Light", "Divine Prayer", "Blessed Light"],
  "Light + Dark": ["Twilight Ruin", "Chaos Ward", "Eclipse", "Divine Wrath"],
  "Wind + Water": ["Frozen Tempest", "Healing Gale", "Winter Dominion", "Blessed Wind"],
  "Electro + Fire": ["Voltaic Blaze", "Thunderfire", "God of Thunder", "Blessed Fire"],
};
const qualities = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

function SylphSystem({ game, update }: any) {
  const [screen, setScreen] = useState<"Collection" | "Upgrade" | "Skills" | "Equipment" | "Atoll & Merge">(
    "Collection",
  );
  const [selected, setSelected] = useState(game.activeSylph || 0);
  const [filter, setFilter] = useState("All");
  const s = sylphs[selected];
  const owned = game.ownedSylphs.includes(selected);
  const rank = game.sylphRanks[selected] || 0;
  const stars = game.sylphStars[selected] || 1;
  const summon = () => {
    if (owned || game.sylphEssence < 60 || s[2] > 1) return;
    update({ sylphEssence: game.sylphEssence - 60, ownedSylphs: [...game.ownedSylphs, selected] });
  };
  const upgradeQuality = () => {
    if (!owned || game.sylphMahra < stars || rank >= 5) return;
    const nextStars = [...game.sylphStars],
      nextRanks = [...game.sylphRanks];
    if (stars >= 5) {
      nextRanks[selected] = rank + 1;
      nextStars[selected] = rank >= 4 ? 0 : 1;
    } else nextStars[selected] = stars + 1;
    update({
      sylphMahra: game.sylphMahra - Math.max(1, stars),
      sylphStars: nextStars,
      sylphRanks: nextRanks,
      power: game.power + 240 + rank * 90,
    });
  };
  const evolve = () => {
    const target =
      selected < 18 && selected % 3 < 2
        ? selected + 1
        : selected >= 18 && selected % 2 === 0
          ? selected + 1
          : -1;
    if (target < 0 || game.ownedSylphs.includes(target)) return;
    const tier = s[2];
    const lightDark = s[1] === "Light" || s[1] === "Dark";
    if (
      (tier === 1 &&
        (rank < 3 ||
          game.starSand < 1000 ||
          game.starTears < 10 ||
          (lightDark && game.divinityShards < 500))) ||
      (tier === 2 && (rank < 4 || game.moonRock < 500 || game.moonDust < 500))
    )
      return;
    update({
      ownedSylphs: [...game.ownedSylphs, target],
      activeSylph: target,
      starSand: game.starSand - (tier === 1 ? 1000 : 0),
      starTears: game.starTears - (tier === 1 ? 10 : 0),
      moonRock: game.moonRock - (tier === 2 ? 500 : 0),
      moonDust: game.moonDust - (tier === 2 ? 500 : 0),
      divinityShards: game.divinityShards - (tier === 1 && lightDark ? 500 : 0),
      gold: Math.max(0, game.gold - 5000000),
      power: game.power + 1800,
    });
    setSelected(target);
  };
  const learnSkill = () => {
    if (game.sylphSkillScrolls < 1) return;
    update({ sylphSkillScrolls: game.sylphSkillScrolls - 1, power: game.power + 90 });
  };
  return (
    <div className="sylph-system">
      <nav className="system-subnav">
        {(["Collection", "Upgrade", "Skills", "Equipment", "Atoll & Merge"] as const).map((x) => (
          <button className={screen === x ? "active" : ""} onClick={() => setScreen(x)} key={x}>
            {x}
          </button>
        ))}
        <span>
          Essence {game.sylphEssence} · Mahra {game.sylphMahra} · Awakening 250/3000
        </span>
      </nav>
      <div className="sylph-layout">
        <aside className="sylph-roster">
          <div className="element-filter">
            {["All", "Water", "Wind", "Fire", "Electro", "Dark", "Light", "Dual"].map((x) => (
              <button className={filter === x ? "active" : ""} onClick={() => setFilter(x)} key={x}>
                {x}
              </button>
            ))}
          </div>
          {sylphs.map(
            (x, i) =>
              (filter === "All" || x[1] === filter || (filter === "Dual" && String(x[1]).includes("+"))) && (
                <button
                  className={`${selected === i ? "selected" : ""} ${game.ownedSylphs.includes(i) ? "owned" : "locked"}`}
                  onClick={() => setSelected(i)}
                  key={x[0]}
                >
                  <i>{sylphElements[x[1]]}</i>
                  <span>
                    <b>{x[0]}</b>
                    <small>
                      {x[1]} · Tier {x[2]} · {x[3]}
                    </small>
                  </span>
                  <em>{game.ownedSylphs.includes(i) ? "◆" : "🔒"}</em>
                </button>
              ),
          )}
        </aside>
        <section
          className={`sylph-detail element-${String(s[1]).toLowerCase().replaceAll(" ", "-").replaceAll("+", "")}`}
        >
          <header>
            <div className="sylph-avatar">
              <i>{sylphElements[s[1]]}</i>
              <span className="sylph-orbit" />
            </div>
            <div>
              <small>
                {s[1]} SYLPH · TIER {s[2]}
              </small>
              <h2>{s[0]}</h2>
              <p>
                {s[3]} · Base BR 700 · Lv.{game.level}
              </p>
              <div className="quality">
                {qualities[rank]} · {"★".repeat(stars)}
                {"☆".repeat(Math.max(0, 5 - stars))}
              </div>
            </div>
          </header>
          {screen === "Collection" ? (
            <div className="sylph-info">
              <h3>Elemental Profile</h3>
              <p>{sylphResist[s[1]]}</p>
              <div className="stat-four">
                <span>
                  Strength <b>{120 + game.sylphLevel * 8}</b>
                </span>
                <span>
                  Intellect <b>{135 + game.sylphLevel * 9}</b>
                </span>
                <span>
                  Armor <b>{110 + game.sylphLevel * 7}</b>
                </span>
                <span>
                  Endurance <b>{145 + game.sylphLevel * 10}</b>
                </span>
              </div>
              <p>Every level grants 5 assignable attribute points. Only one Sylph may be active.</p>
              {owned ? (
                <button className="red-button" onClick={() => update({ activeSylph: selected })}>
                  {game.activeSylph === selected ? "ACTIVE" : "SET ACTIVE"}
                </button>
              ) : (
                <button className="red-button" disabled={s[2] > 1 || game.sylphEssence < 60} onClick={summon}>
                  SUMMON · 60 ESSENCE
                </button>
              )}
            </div>
          ) : screen === "Upgrade" ? (
            <div className="sylph-upgrade">
              <h3>Quality & Refinement</h3>
              <div className="quality-road">
                {qualities.map((q, i) => (
                  <span className={rank >= i ? "reached" : ""} key={q}>
                    {q}
                  </span>
                ))}
              </div>
              <p>
                Mahra gives 10 points and may trigger a 50-point Sylph Blessing. Advanced Mahra is used after
                sophisticated refinement.
              </p>
              <button className="red-button" onClick={upgradeQuality}>
                UPGRADE STAR · {Math.max(1, stars)} MAHRA
              </button>
              <div className="refine-cost">
                <b>Next evolution</b>
                <span>
                  {s[2] === 1
                    ? "Epic quality · Lv.60 · 1,000 Star Sand · 10 elemental Star Tears · 5,000,000 Gold"
                    : s[2] === 2
                      ? "Legendary quality · 500 Moon Rock · 500 Moon Dust · 5,000,000 Gold"
                      : "Final evolution reached"}
                </span>
              </div>
              <button
                className="gold-button"
                onClick={evolve}
                disabled={(selected < 18 && selected % 3 === 2) || (selected >= 18 && selected % 2 === 1)}
              >
                REFINE / EVOLVE
              </button>
            </div>
          ) : screen === "Skills" ? (
            <div className="sylph-skillbook">
              <h3>Awakened Skill Book</h3>
              <p>5 active slots · 3 passive slots · free learning cooldown: 8 hours</p>
              <div>
                {sylphSkills[s[1]].map((x, i) => (
                  <article key={x}>
                    <i>{sylphElements[s[1]]}</i>
                    <b>{x}</b>
                    <small>
                      {i === 3 ? "Passive" : i === 2 ? "Delphic · 500 Awakening" : "Active"} ·{" "}
                      {i === 0 ? "1 sec" : i === 1 ? "15 sec" : i === 2 ? "45 sec" : "Always"}
                    </small>
                  </article>
                ))}
              </div>
              <button className="red-button" onClick={learnSkill}>
                LEARN RANDOM SKILL · 1 SCROLL
              </button>
              <span>Scrolls {game.sylphSkillScrolls}</span>
            </div>
          ) : screen === "Equipment" ? (
            <div className="sylph-equipment">
              <h3>Six-piece Sylph Equipment</h3>
              <div>
                {["Weapon", "Armor", "Helm", "Ring", "Accessory", "Belt"].map((x, i) => (
                  <button key={x}>
                    <i>{["⚔", "◈", "♜", "○", "◇", "═"][i]}</i>
                    <b>{x}</b>
                    <small>{rank >= 2 ? "+10 Rare" : "Requires Rare Sylph"}</small>
                  </button>
                ))}
              </div>
              <p>
                Each piece costs 400 Equipment Shards. Enchant, socket Divinity Souls, refine with Golden Holy
                Water, then upgrade Rare → Epic → Legendary → Mythic.
              </p>
            </div>
          ) : (
            <div className="sylph-atoll">
              <h3>Sylph Atoll & Fusion</h3>
              <p>Lv.50 access · defeat Shadow Sylphs for elemental Essence and Seals.</p>
              <div className="fusion-lines">
                <span>
                  Triton + Medusa <b>→ Freya</b>
                </span>
                <span>
                  Athena + Gaia <b>→ Loki</b>
                </span>
                <span>
                  Hercules + Cerberus <b>→ Tyre</b>
                </span>
              </div>
              <p>
                Fusion requires two Lv.80, full-aptitude Tier 2 Sylphs plus 500 Blast of Sun, 500 Sun Core,
                500 matching Emblems and Bound Balens.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const guardians = [
  ["Battle Oracle", "Mage", "Male", "MATK"],
  ["Sanctuary Hunter", "Archer", "Female", "PATK"],
  ["Sacred Knight", "Knight", "Female", "PATK"],
  ["Scourge Mage", "Mage", "Female", "MATK"],
  ["Wind Ranger", "Archer", "Male", "PATK"],
  ["Blood Warrior", "Knight", "Male", "MATK"],
  ["Frost Panther Lord", "Knight", "Panther", "PATK"],
  ["Flying Rabbit", "Mage", "Female", "MATK"],
  ["Frost Dwarf", "Knight", "Male", "MATK"],
  ["Blood Demon", "Demon", "Unknown", "MATK"],
] as const;
function GuardianSystem({ game, update }: any) {
  const [screen, setScreen] = useState<
    "Roster" | "Skills" | "Equipment" | "War Emblem" | "Talent" | "Growth"
  >("Roster");
  const [selected, setSelected] = useState(game.activeGuardian || 0);
  const g = guardians[selected],
    owned = game.ownedGuardians.includes(selected),
    level = game.guardianLevels[selected] || 0;
  const summon = () => {
    if (owned || game.eudaemonBlood < 20) return;
    const levels = [...game.guardianLevels];
    levels[selected] = 1;
    update({
      ownedGuardians: [...game.ownedGuardians, selected],
      guardianLevels: levels,
      eudaemonBlood: game.eudaemonBlood - 20,
    });
  };
  const levelUp = () => {
    if (!owned || game.eudaemonBlood < 10) return;
    const levels = [...game.guardianLevels];
    levels[selected]++;
    update({ guardianLevels: levels, eudaemonBlood: game.eudaemonBlood - 10, power: game.power + 260 });
  };
  const emblem = (kind: "warEmblem" | "guardianResReduction" | "guardianResistance") => {
    if (game.eudaemonBlood < 10) return;
    update({ [kind]: game[kind] + 1, eudaemonBlood: game.eudaemonBlood - 10, power: game.power + 180 });
  };
  const gearUp = (i: number) => {
    if (game.eudaemonBlood < 5) return;
    const gear = [...game.guardianGear];
    gear[i] = (gear[i] || 0) + 1;
    update({ guardianGear: gear, eudaemonBlood: game.eudaemonBlood - 5, power: game.power + 120 });
  };
  const diamondUp = (i: number) => {
    if (game.guardianSkillScrolls < 3) return;
    const gems = [...game.guardianDiamonds];
    gems[i] = (gems[i] || 0) + 1;
    update({
      guardianDiamonds: gems,
      guardianSkillScrolls: game.guardianSkillScrolls - 3,
      power: game.power + 95,
    });
  };
  const growth = game.guardianLevels.reduce((n: number, x: number) => n + x * 100, 0),
    growthRank = Math.min(13, Math.floor(growth / 1000));
  return (
    <div className="guardian-system">
      <nav className="system-subnav">
        {(["Roster", "Skills", "Equipment", "War Emblem", "Talent", "Growth"] as const).map((x) => (
          <button className={screen === x ? "active" : ""} onClick={() => setScreen(x)} key={x}>
            {x}
          </button>
        ))}
        <span>
          Blood of Zeus {game.eudaemonBlood} · Scrolls {game.guardianSkillScrolls} · Wisdom{" "}
          {game.booksOfWisdom}
        </span>
      </nav>
      <div className="guardian-layout">
        <aside>
          {guardians.map((x, i) => (
            <button
              className={`${selected === i ? "selected" : ""} ${game.ownedGuardians.includes(i) ? "owned" : "locked"}`}
              onClick={() => setSelected(i)}
              key={x[0]}
            >
              <i>{x[1] === "Archer" ? "🏹" : x[1] === "Mage" ? "✦" : x[1] === "Knight" ? "⚔" : "☠"}</i>
              <span>
                <b>{x[0]}</b>
                <small>
                  {x[1]} · {x[3]} · Lv.{game.guardianLevels[i] || 0}
                </small>
              </span>
            </button>
          ))}
        </aside>
        <section>
          <header className="guardian-hero">
            {selected === 1 ? (
              <img src="/assets/guardian-ranger-v1.png" alt="Sanctuary Hunter" />
            ) : (
              <div>{g[1] === "Archer" ? "🏹" : g[1] === "Mage" ? "🔮" : g[1] === "Knight" ? "🛡" : "👹"}</div>
            )}
            <span>
              <small>
                EUDAEMON · {g[2]} · {g[3]}
              </small>
              <h2>{g[0]}</h2>
              <p>Inherits part of the owner's attributes and may carry an attached Sylph.</p>
            </span>
          </header>
          {screen === "Roster" ? (
            <div className="guardian-sheet">
              <div className="stat-four">
                <span>
                  Attack <b>{820 + level * 53}</b>
                </span>
                <span>
                  Defense <b>{610 + level * 47}</b>
                </span>
                <span>
                  Magic Defense <b>{540 + level * 40}</b>
                </span>
                <span>
                  HP <b>{1780 + level * 83}</b>
                </span>
              </div>
              {owned ? (
                <>
                  <button className="red-button" onClick={levelUp}>
                    UPGRADE · 10 BLOOD
                  </button>
                  <button className="gold-button" onClick={() => update({ activeGuardian: selected })}>
                    {game.activeGuardian === selected ? "DEPLOYED" : "DEPLOY"}
                  </button>
                </>
              ) : (
                <button className="red-button" onClick={summon}>
                  SUMMON · 20 BLOOD
                </button>
              )}
            </div>
          ) : screen === "Skills" ? (
            <div className="guardian-skills">
              <h3>General Skills</h3>
              {[
                ["Fury Master", "Maximum Rage", 10, 20, 30, 40, 50],
                ["Awakening Master", "Reduced Awakening drain", 10, 15, 20, 25, 30],
                ["Chaos Resistance", "Chaos resistance %", 5, 10, 15, 20, 30],
                ["Anti-amnesia", "Anti-amnesia %", 5, 10, 15, 20, 30],
              ].map((x) => (
                <article key={x[0] as string}>
                  <b>{x[0]}</b>
                  <small>{x[1]}</small>
                  <span>Lv.1–5: {x.slice(2).join(" / ")}</span>
                  <em>Costs 1, 10, 40, 160, 640 Scrolls; Lv.6–7 use 1,000/2,000 Books of Wisdom.</em>
                </article>
              ))}
            </div>
          ) : screen === "Equipment" ? (
            <div className="guardian-equipment">
              <h3>Eudaemon Equipment & Diamonds</h3>
              <div>
                {["Weapon", "Helmet", "Armor", "Shoes", "Ring", "Charm"].map((x, i) => (
                  <article key={x}>
                    <i className={`game-symbol symbol-${i + 1}`} />
                    <b>
                      {x} +{game.guardianGear[i] || 0}
                    </b>
                    <small>Diamond Lv.{game.guardianDiamonds[i] || 0}</small>
                    <button onClick={() => gearUp(i)}>Enhance · 5 Blood</button>
                    <button onClick={() => diamondUp(i)}>Socket · 3 Scrolls</button>
                  </article>
                ))}
              </div>
              <p>
                Equipment strengthens only the deployed Eudaemon. Diamonds may be synthesized and freely moved
                between matching slots.
              </p>
            </div>
          ) : screen === "War Emblem" ? (
            <div className="emblem-board">
              <div className="emblem-core">✹</div>
              <h3>War Emblem</h3>
              <p>Strengthens base stats and unlocks higher resistance levels.</p>
              <button onClick={() => emblem("warEmblem")}>Warpath Lv.{game.warEmblem} · Upgrade</button>
              <button onClick={() => emblem("guardianResReduction")}>
                RES Reduction Lv.{game.guardianResReduction} · Engrave
              </button>
              <button onClick={() => emblem("guardianResistance")}>
                Resistance Orb Lv.{game.guardianResistance} · Improve
              </button>
              <small>Resistance orbs can be swapped free at any time.</small>
            </div>
          ) : screen === "Talent" ? (
            <div className="guardian-talent">
              <h3>Talent & Patrol</h3>
              <div className="talent-orbit">
                <b>Lv.{game.guardianTalent}</b>
                {["Attack", "Defense", "Support", "Control"].map((x, i) => (
                  <span className={`talent-${i}`} key={x}>
                    {x}
                    <small>+{game.guardianTalent * (i + 2)}%</small>
                  </span>
                ))}
              </div>
              <p>
                Talent bonuses apply to every owned Eudaemon. Patrol sends the active guardian to gather Blood
                of Zeus and skill materials.
              </p>
              <button
                className="red-button"
                onClick={() =>
                  game.eudaemonBlood >= 15 &&
                  update({
                    guardianTalent: game.guardianTalent + 1,
                    eudaemonBlood: game.eudaemonBlood - 15,
                    power: game.power + 300,
                  })
                }
              >
                ADVANCE TALENT · 15 BLOOD
              </button>
              <button
                className="gold-button"
                onClick={() =>
                  update({ guardianPatrol: game.guardianPatrol + 1, eudaemonBlood: game.eudaemonBlood + 5 })
                }
              >
                COMPLETE PATROL #{game.guardianPatrol + 1}
              </button>
            </div>
          ) : (
            <div className="guardian-growth">
              <h3>Collection Growth</h3>
              <strong>{growth.toLocaleString()}</strong>
              <p>Growth equals the highest level of every owned Eudaemon type ×100. All types stack.</p>
              <div>
                <i style={{ width: `${(growth % 1000) / 10}%` }} />
              </div>
              <b>Growth Rank {growthRank}/13</b>
              <span>
                Damage dealt +{Math.min(25, 5 + Math.floor(growthRank / 3) * 5)}% · Damage received −
                {Math.min(40, Math.floor(growthRank / 3) * 10)}% · Crit received −
                {Math.min(40, Math.floor(growthRank / 3) * 10)}%
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const astralNames = [
  "Crimson Dominion",
  "Sapphire Bulwark",
  "Emerald Renewal",
  "Solar Judgment",
  "Blessing Spirit",
  "Cometstep",
  "Sacred Radiance",
  "Chaos Eclipse",
];
function AstralSystem({ game, update }: any) {
  const [screen, setScreen] = useState<"capture" | "star">("capture");
  const [selected, setSelected] = useState<Astral | null>(null);
  const cost = [4000, 5000, 6500, 8000, 10000][game.astralStage - 1] || 4000;
  const capture = () => {
    if (game.gold < cost) return;
    const roll = Math.random();
    const rarity = roll > 0.92 ? "Legendary" : roll > 0.72 ? "Epic" : roll > 0.35 ? "Rare" : "Common";
    const kind = Math.floor(Math.random() * 8);
    const nextStage = Math.random() < 0.42 ? Math.min(5, game.astralStage + 1) : 1;
    const item: Astral = {
      id: Date.now() + Math.random(),
      kind,
      name: astralNames[kind],
      level: 1,
      xp: 0,
      rarity,
    };
    update({
      gold: game.gold - cost,
      astrals: [...game.astrals, item],
      astralPoints: game.astralPoints + (rarity === "Legendary" ? 15 : rarity === "Epic" ? 8 : 3),
      astralStage: nextStage,
      astralLuck: Math.min(100, game.astralLuck + 4),
    });
  };
  const sell = () => {
    if (!selected || selected.locked) return;
    update({
      astrals: game.astrals.filter((a: Astral) => a.id !== selected.id),
      gold: game.gold + selected.level * 1800,
    });
    setSelected(null);
  };
  const merge = () => {
    if (!selected) return;
    const food = game.astrals.filter((a: Astral) => a.id !== selected.id && !a.locked).slice(0, 2);
    if (!food.length) return;
    const gain = food.reduce((n: number, a: Astral) => n + a.level * 45, 0);
    const xp = selected.xp + gain;
    const level = selected.level + Math.floor(xp / 100);
    const next = { ...selected, level, xp: xp % 100 };
    update({
      astrals: game.astrals
        .filter((a: Astral) => !food.some((f: Astral) => f.id === a.id))
        .map((a: Astral) => (a.id === selected.id ? next : a)),
    });
    setSelected(next);
  };
  const equip = () => {
    if (!selected) return;
    const slot = game.equippedAstrals.findIndex((x: Astral | null) => !x);
    if (slot < 0) return;
    const eq = [...game.equippedAstrals];
    eq[slot] = selected;
    update({ equippedAstrals: eq, power: game.power + selected.level * 220 });
  };
  return (
    <div className="astral-system">
      <nav className="astral-head">
        <button className={screen === "capture" ? "active" : ""} onClick={() => setScreen("capture")}>
          Astrology
        </button>
        <button className={screen === "star" ? "active" : ""} onClick={() => setScreen("star")}>
          Luck Star
        </button>
        <span>
          🪙 {game.gold.toLocaleString()}　Points: {game.astralPoints}　Luck: {game.astralLuck}%
        </span>
      </nav>
      {screen === "capture" ? (
        <div className="astrology">
          <div className="galaxy-field">
            <div className="constellation">
              {Array.from({ length: 18 }).map((_, i) => (
                <i key={i} style={{ left: `${(i * 37) % 94}%`, top: `${(i * 53) % 82}%` }} />
              ))}
              <b>CELESTIAL RESONANCE</b>
              <small>Higher astrologers increase rare astral chance</small>
            </div>
          </div>
          <div className="capture-actions">
            <button
              onClick={() => update({ astrals: game.astrals.filter((a: Astral) => a.rarity !== "Common") })}
            >
              Quick Sell
            </button>
            <button onClick={merge}>Quick Merge</button>
            <button
              onClick={() => {
                for (let i = 0; i < 5 && game.gold >= cost * (i + 1); i++) setTimeout(capture, i * 100);
              }}
            >
              Quick Astrology
            </button>
            <button onClick={() => setScreen("star")}>Collect All</button>
          </div>
          <div className="astrologers">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                className={game.astralStage === n ? "active" : game.astralStage < n ? "locked" : ""}
                key={n}
                onClick={() => game.astralStage === n && capture()}
              >
                <i>{n === 1 ? "☾" : n === 2 ? "☀" : n === 3 ? "◉" : n === 4 ? "✦" : "✺"}</i>
                <b>{[4000, 5000, 6500, 8000, 10000][n - 1].toLocaleString()}</b>
                <small>
                  {game.astralStage === n ? "Capture" : game.astralStage < n ? "Dormant" : "Passed"}
                </small>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="luck-star">
          <section className="astral-wheel">
            <h2>Equipped Astrals</h2>
            <div className="wheel-core">✦</div>
            {game.equippedAstrals.map((a: Astral | null, i: number) => (
              <button key={i} className={`astral-socket socket-${i}`}>
                {a ? (
                  <>
                    <i className={`astral-orb astral-${a.kind}`} />
                    <small>Lv.{a.level}</small>
                  </>
                ) : (
                  <span>{i < 4 ? "+" : "🔒"}</span>
                )}
              </button>
            ))}
          </section>
          <section className="astral-vault">
            <h2>
              Astral Vault <small>{game.astrals.length}/16</small>
            </h2>
            <div className="astral-grid">
              {Array.from({ length: 16 }).map((_, i) => {
                const a = game.astrals[i];
                return (
                  <button
                    key={i}
                    className={selected?.id === a?.id ? "selected" : ""}
                    onClick={() => a && setSelected(a)}
                  >
                    {a ? (
                      <>
                        <i className={`astral-orb astral-${a.kind}`} />
                        <small>
                          Lv.{a.level}
                          {a.locked ? " 🔒" : ""}
                        </small>
                      </>
                    ) : (
                      <span />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="astral-buttons">
              <button onClick={equip}>Quick Equip</button>
              <button onClick={merge}>Merge</button>
              <button onClick={sell}>Quick Sell</button>
              <button onClick={() => selected && setSelected({ ...selected, locked: !selected.locked })}>
                {selected?.locked ? "Unlock" : "Lock"}
              </button>
            </div>
            {selected && (
              <div className="astral-card">
                <i className={`astral-orb astral-${selected.kind}`} />
                <div>
                  <b>
                    {selected.name}　Lv.{selected.level}
                  </b>
                  <span>
                    {selected.rarity} • EXP {selected.xp}/100
                  </span>
                  <p>
                    {selected.kind === 0
                      ? "Attack"
                      : selected.kind === 1
                        ? "Defense"
                        : selected.kind === 4
                          ? "Damage reduction"
                          : "All attributes"}{" "}
                    +{selected.level * 6}%
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

const mounts = [
  ["White Battle Steed", "Common", 1, 30, 10],
  ["Imperial Steed", "Common", 2, 30, 20],
  ["Phantom Steed", "Common", 3, 40, 30],
  ["Heavenly Pegasus", "Common", 4, 40, 40],
  ["Thunder Panther", "Common", 5, 50, 50],
  ["Phantom Komodo", "Common", 6, 50, 60],
  ["Hades' Lion", "Common", 7, 60, 70],
  ["Azure Dragon", "Common", 8, 60, 80],
  ["Ancient Pegasus", "Special", 4, 50, 55],
  ["Winter Crown Bear", "Special", 5, 45, 45],
  ["Voidclaw Panther", "Magic", 7, 65, 75],
  ["Clockwork Dragon", "Magic", 8, 65, 90],
] as const;

function MountSystem({ game, update }: any) {
  const [screen, setScreen] = useState<"stable" | "train" | "collection" | "awaken" | "magic">("stable");
  const [qty, setQty] = useState(20);
  const [category, setCategory] = useState("All");
  const active = mounts[game.activeMount] || mounts[0],
    stars = game.mountStars[String(game.activeMount)] || 0;
  const stableLevel = Math.min(8, Math.max(1, game.mountLevel));
  const unlocked = (i: number) => game.unlockedMounts.includes(i) || stableLevel >= mounts[i][2];
  const train = () => {
    const spend = Math.min(qty, game.mountWhips);
    if (!spend) return;
    const blessing = Math.random() < 0.12 ? 5 : 1;
    update({
      mountWhips: game.mountWhips - spend,
      mountFeed: Math.max(0, game.mountFeed - spend),
      stableExp: game.stableExp + spend * 10,
      mountLevel: Math.min(80, game.mountLevel + Math.floor(spend / 20)),
      power: game.power + spend * 3 * blessing,
      attack: game.attack + spend * blessing,
      defense: game.defense + Math.floor(spend * 0.8 * blessing),
    });
  };
  const awaken = () => {
    const cost = (stars + 1) * 8;
    if (game.mountSoul < cost || stars >= 5) return;
    update({
      mountSoul: game.mountSoul - cost,
      mountStars: { ...game.mountStars, [String(game.activeMount)]: stars + 1 },
      power: game.power + 160 * (stars + 1),
    });
  };
  const unlockActive = () => {
    if (unlocked(game.activeMount)) return;
    const cost = mounts[game.activeMount][2] * 2500;
    if (game.gold < cost) return;
    update({
      gold: game.gold - cost,
      unlockedMounts: [...game.unlockedMounts, game.activeMount],
      power: game.power + mounts[game.activeMount][4] * 10,
    });
  };
  return (
    <div className="mount-system">
      <nav className="mount-subnav">
        {(["stable", "train", "collection", "awaken", "magic"] as const).map((x) => (
          <button className={screen === x ? "active" : ""} onClick={() => setScreen(x)} key={x}>
            {x === "stable"
              ? "Stable"
              : x === "train"
                ? "Training"
                : x === "collection"
                  ? "Mount Collection"
                  : x === "awaken"
                    ? "Beast Soul"
                    : "Magic Mount"}
          </button>
        ))}
        <span>
          Whips {game.mountWhips}　◆ Soul {game.mountSoul}
        </span>
      </nav>
      {screen === "collection" ? (
        <div className="soul-screen">
          <div className="mount-categories">
            {["All", "Common", "Special", "Magic"].map((c) => (
              <button className={category === c ? "active" : ""} onClick={() => setCategory(c)} key={c}>
                {c}
              </button>
            ))}
          </div>
          <div className="mount-gallery">
            {mounts.map(
              (m, i) =>
                (category === "All" || category === m[1]) && (
                  <article
                    className={`${unlocked(i) ? "" : "locked"} ${game.activeMount === i ? "selected" : ""}`}
                    key={m[0]}
                  >
                    <h3>
                      {m[0]} <small>Stable {m[2]}</small>
                    </h3>
                    <div className={`mount-sprite mount-${i % 6}`} />
                    <span>
                      Speed +{m[3]}% · Mount STR +{m[4] * 10}
                    </span>
                    <div className="stars">
                      {"★".repeat(game.mountStars[String(i)] || 0)}
                      {"☆".repeat(5 - (game.mountStars[String(i)] || 0))}
                    </div>
                    <button onClick={() => update({ activeMount: i })}>Inspect</button>
                    {unlocked(i) ? (
                      <button
                        className="gold-button"
                        onClick={() => update({ activeMount: i, riding: true })}
                      >
                        Ride
                      </button>
                    ) : (
                      <button onClick={unlockActive}>Activate</button>
                    )}
                  </article>
                ),
            )}
          </div>
          <p className="soul-total">
            Every activated mount's four attribute bonuses stack, even while another mount is equipped.
          </p>
        </div>
      ) : screen === "stable" ? (
        <div className="stable-screen">
          <section>
            <h2>Stable Lv.{stableLevel}</h2>
            <div className={`mount-sprite mount-${game.activeMount % 6}`} />
            <b>{active[0]}</b>
            <span>
              Move Speed +{active[3]}% · {game.riding ? "Currently riding" : "Resting"}
            </span>
            <button className="gold-button" onClick={() => update({ riding: !game.riding })}>
              {game.riding ? "REST" : "RIDE"}
            </button>
          </section>
          <aside>
            <h3>Stable Progression</h3>
            {mounts.slice(0, 8).map((m, i) => (
              <button
                className={stableLevel >= m[2] ? "reached" : ""}
                onClick={() => setScreen("collection")}
                key={m[0]}
              >
                <b>Lv.{m[2]}</b>
                <span>{m[0]}</span>
                <em>+{m[3]}% speed</em>
              </button>
            ))}
            <p>
              Next stable EXP: {game.stableExp.toLocaleString()} /{" "}
              {[0, 13000, 51000, 101000, 125000, 125000, 150000, 150000][stableLevel - 1].toLocaleString()}
            </p>
          </aside>
        </div>
      ) : screen === "train" ? (
        <div className="mount-detail">
          <section className="mount-showcase">
            <h2>{active[0]}</h2>
            <div className="stars">
              {"★".repeat(stars)}
              {"☆".repeat(5 - stars)}
            </div>
            <div className={`mount-sprite mount-${game.activeMount % 6}`} />
            <small>Training Whips add 10 points; Therion's Blessing multiplies a training result ×5.</small>
          </section>
          <section className="mount-training">
            <h2>Attribute Training</h2>
            {["Strength", "Intellect", "Endurance", "Armor"].map((x, i) => (
              <div className="mount-stat" key={x}>
                <button className={i === 0 ? "checked" : ""}>{i === 0 ? "✓" : ""}</button>
                <b>
                  {x} +{game.mountLevel * 5 + active[4]}
                </b>
                <i>
                  <span style={{ width: `${(game.stableExp / 500 + i * 13) % 100}%` }} />
                </i>
                <em>+5 per level</em>
              </div>
            ))}
            <div className="train-controls">
              <button onClick={() => setQty(qty === 20 ? 1 : 20)}>{qty === 20 ? "1×" : "20×"}</button>
              <b>{qty}</b>
              <button className="red-button" onClick={train}>
                TRAIN
              </button>
            </div>
          </section>
        </div>
      ) : screen === "magic" ? (
        <div className="magic-mount">
          <div className="mount-sprite mount-5" />
          <section>
            <small>UNLOCKS AT PLAYER LEVEL 70</small>
            <h2>Supreme Magic Mount</h2>
            <p>
              Magic mounts consume Beast Essence, inherit their category's total refinement bonus and can be
              upgraded with Mount Training Whips.
            </p>
            <div className="stat-four">
              <span>
                Magic Mount Lv.<b>{game.magicMountLevel}</b>
              </span>
              <span>
                Category refinement <b>+{stars * 5}%</b>
              </span>
            </div>
            <button
              className="red-button"
              disabled={game.level < 70 || game.mountWhips < 20}
              onClick={() =>
                update({
                  magicMountLevel: game.magicMountLevel + 1,
                  mountWhips: game.mountWhips - 20,
                  power: game.power + 500,
                })
              }
            >
              REFINE · 20 WHIPS
            </button>
          </section>
        </div>
      ) : (
        <div className="mount-detail">
          <section className="mount-showcase">
            <h2>{active[0]}</h2>
            <div className={`mount-sprite mount-${game.activeMount % 6}`} />
            <div className="giant-stars">
              {"★".repeat(stars)}
              {"☆".repeat(5 - stars)}
            </div>
          </section>
          <section className="mount-awaken">
            <h2>Beast Soul Awakening</h2>
            <p>
              Each awakened star permanently increases Strength, Intellect, Endurance, Armor and Beast Soul
              value.
            </p>
            {["Strength", "Intellect", "Endurance", "Armor"].map((x) => (
              <div key={x}>
                <span>
                  {x} +{stars * 16}
                </span>
                <b>+{(stars + 1) * 16} ↑</b>
              </div>
            ))}
            <div className="blessing">Awakening {stars}/5</div>
            <button className="red-button" onClick={awaken} disabled={stars >= 5}>
              AWAKEN · {(stars + 1) * 8} SOUL
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

const fatePaths = [
  ["Brutal Edge", "Fate Stones", "ATK, PDEF, MDEF and Max HP", "20% chance to ignore enemy defense", "✦"],
  ["Tenacity", "Tenacity Marks", "Intensity and Tenacity", "20% chance to reduce PvP damage", "⬢"],
  ["Influence", "Beads of Influence", "Influence", "20% chance to reflect PvP damage", "◉"],
] as const;
function FateSystem({ game, update }: any) {
  const [screen, setScreen] = useState<"guardian" | "wheel" | "auras">("guardian"),
    [selected, setSelected] = useState(0),
    [spinning, setSpinning] = useState(false);
  const level = game.fateGuardianLevels[selected] || 0,
    material = game.fateMaterials[selected] || 0,
    cost = Math.max(20, 58 * (level + 1));
  const train = () => {
    if (material < cost || level >= 20) return;
    const levels = [...game.fateGuardianLevels],
      materials = [...game.fateMaterials];
    levels[selected]++;
    materials[selected] -= cost;
    update({ fateGuardianLevels: levels, fateMaterials: materials, power: game.power + level * 160 + 300 });
  };
  const spin = (ten = false) => {
    const count = ten ? 10 : 1,
      free = game.fateFreeSpins[selected] > 0,
      currencyCost = free ? 0 : game.fateSpinCosts[selected] * count;
    if (game.diamonds < currencyCost) return;
    setSpinning(true);
    setTimeout(() => setSpinning(false), 850);
    const reward = count * (1 + Math.floor(Math.random() * 4)),
      materials = [...game.fateMaterials],
      freeSpins = [...game.fateFreeSpins],
      spinCosts = [...game.fateSpinCosts];
    materials[selected] += reward;
    if (free) freeSpins[selected] = 0;
    else spinCosts[selected] = Math.min(410, spinCosts[selected] + 20);
    update({
      fateMaterials: materials,
      fateFreeSpins: freeSpins,
      fateSpinCosts: spinCosts,
      diamonds: game.diamonds - currencyCost,
    });
  };
  return (
    <div className="fate-system">
      <nav className="system-subnav">
        {(["guardian", "wheel", "auras"] as const).map((x) => (
          <button className={screen === x ? "active" : ""} onClick={() => setScreen(x)} key={x}>
            {x === "guardian" ? "Fate Guardian" : x === "wheel" ? "Wheel of Fate" : "Guardian Auras"}
          </button>
        ))}
        <span>Unlocked Lv.55 · Skill cap Lv.20</span>
      </nav>
      <div className="fate-paths">
        {fatePaths.map((x, i) => (
          <button className={selected === i ? "active" : ""} onClick={() => setSelected(i)} key={x[0]}>
            <i>{x[4]}</i>
            <b>{x[0]}</b>
            <small>
              Lv.{game.fateGuardianLevels[i]} · {game.fateMaterials[i]} {x[1]}
            </small>
          </button>
        ))}
      </div>
      {screen === "guardian" ? (
        <div className="fate-guardian">
          <section>
            <div className={`fate-aura aura-${selected}`}>
              <i>{fatePaths[selected][4]}</i>
              <b>Lv.{level}</b>
            </div>
            <h2>{fatePaths[selected][0]}</h2>
            <p>{fatePaths[selected][2]}</p>
          </section>
          <aside>
            <h3>Current → Next</h3>
            <div className="fate-compare">
              <span>
                Primary attributes <b>+{level * 150}</b>
              </span>
              <strong>➜</strong>
              <span>
                Primary attributes <b>+{(level + 1) * 150}</b>
              </span>
            </div>
            <p>
              {fatePaths[selected][3]}:{" "}
              <b>
                {level}% → {level + 1}%
              </b>
            </p>
            <div className="fate-xp">
              <i style={{ width: `${Math.min(100, (material / cost) * 100)}%` }} />
              <b>
                {material}/{cost} {fatePaths[selected][1]}
              </b>
            </div>
            <button className="red-button" onClick={train}>
              TRAIN FATE GUARDIAN
            </button>
          </aside>
        </div>
      ) : screen === "wheel" ? (
        <div className="fate-wheel-system">
          <section>
            <div className={`fate-spinner ${spinning ? "spinning" : ""}`}>
              {[1, 2, 3, 4, 10, 2, 4, 1].map((x, i) => (
                <span
                  style={{ transform: `rotate(${i * 45}deg) translateY(-115px) rotate(${-i * 45}deg)` }}
                  key={i}
                >
                  {x}
                </span>
              ))}
              <b>{fatePaths[selected][4]}</b>
            </div>
            <i className="wheel-pointer">▼</i>
          </section>
          <aside>
            <h2>{fatePaths[selected][0]} Wheel</h2>
            <p>
              Possible rewards: 1, 2, 3, 4 or 10 {fatePaths[selected][1]}. Each Fate skill owns a separate
              wheel.
            </p>
            <button className="gold-button" onClick={() => spin(false)}>
              {game.fateFreeSpins[selected]
                ? "FREE DAILY SPIN"
                : `SPIN · ${game.fateSpinCosts[selected]} DIAMONDS`}
            </button>
            <button className="red-button" onClick={() => spin(true)}>
              SPIN ×10
            </button>
            <small>
              Paid spin cost rises by 20 and caps at 410. A premium skip removes the two lowest prizes.
            </small>
          </aside>
        </div>
      ) : (
        <div className="fate-auras">
          <h2>Fate Guardian Aura Milestones</h2>
          <p>Circular effects beneath the hero become more elaborate at higher Brutal Edge levels.</p>
          <div>
            {fatePaths.map((x, i) => (
              <article key={x[0]}>
                <div className={`fate-aura aura-${i}`}>
                  <i>{x[4]}</i>
                </div>
                <b>{x[0]}</b>
                <span>Lv.{game.fateGuardianLevels[i]} / 20</span>
                <small>{x[3]}</small>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const units = [
  ["Lancer", "Basic physical front-line", "🛡", 1, 1],
  ["Hunter", "Ranged physical attacker", "🏹", 1, 1],
  ["Paladin", "Elite attack and PDEF", "⚔", 20, 2],
  ["Priest", "Elemental MATK and MDEF", "✚", 20, 2],
  ["Gryphon", "Fast attacker with strong defense", "🦅", 30, 3],
  ["Knight", "Heavy armor and durability", "♞", 40, 4],
  ["Angel", "Healing caster with Restore", "🪽", 40, 4],
  ["Templar", "Supreme PATK and Soul Chop", "✠", 50, 5],
  ["Warlock", "Dark magic and high MDEF", "☠", 50, 5],
] as const;
function SoldierSystem({ game, update }: any) {
  const [screen, setScreen] = useState<"barracks" | "recruit" | "enlightenment" | "formation">("barracks"),
    active = game.activeUnit,
    level = game.unitLevels[active] || 1,
    unit = units[active],
    available = game.barracksLevel >= unit[3];
  const cap = game.barracksLevel * 120,
    cost = Math.floor((Math.pow(level + 1, 3) * unit[4] * 10) / 10) * 10;
  const upgrade = () => {
    if (!available || level >= game.barracksLevel || game.daru < cost) return;
    const levels = [...game.unitLevels];
    levels[active] = level + 1;
    update({ daru: game.daru - cost, unitLevels: levels, power: game.power + 180 });
  };
  const recruit = (amount: number) => {
    const goldCost = amount * 25;
    if (!available || game.gold < goldCost || game.armyPopulation >= cap) return;
    update({ armyPopulation: Math.min(cap, game.armyPopulation + amount), gold: game.gold - goldCost });
  };
  const enlighten = () => {
    const rank = game.troopEnlightenment[active] || 1,
      prices = [
        0, 5000000, 10000000, 20000000, 40000000, 70000000, 110000000, 200000000, 320000000, 480000000,
      ],
      price = prices[Math.min(9, rank)];
    if (game.daru < price || rank >= 10) return;
    const e = [...game.troopEnlightenment],
      types = [...game.troopEnlightenmentType],
      pool = ["HP", "PATK", "MATK", "PDEF", "MDEF"];
    e[active] = rank + 1;
    types[active] = pool[(active + rank) % pool.length];
    update({
      daru: game.daru - price,
      troopEnlightenment: e,
      troopEnlightenmentType: types,
      power: game.power + rank * 240,
    });
  };
  const deploy = (slot: number) => {
    const formation = [...game.formationSlots];
    formation[slot] = active;
    update({ formationSlots: formation, activeUnit: active });
  };
  return (
    <div className="soldier-system">
      <nav>
        {(["barracks", "recruit", "enlightenment", "formation"] as const).map((x) => (
          <button className={screen === x ? "active" : ""} onClick={() => setScreen(x)} key={x}>
            {x === "barracks"
              ? "Barracks"
              : x === "recruit"
                ? "Recruit"
                : x === "enlightenment"
                  ? "Enlightenment"
                  : "Formation"}
          </button>
        ))}
        <span>
          Daru {game.daru.toLocaleString()} · Population {game.armyPopulation}/{cap}
        </span>
      </nav>
      {screen === "barracks" ? (
        <div className="barracks-layout">
          <section className="unit-list">
            {units.map((u, i) => (
              <button
                className={`${active === i ? "active" : ""} ${game.barracksLevel < u[3] ? "locked" : ""}`}
                onClick={() => update({ activeUnit: i })}
                key={u[0]}
              >
                <i>{u[2]}</i>
                <div>
                  <b>
                    {u[0]}　Lv.{game.unitLevels[i] || 1}
                  </b>
                  <small>
                    {u[1]} · Barracks Lv.{u[3]}
                  </small>
                </div>
              </button>
            ))}
          </section>
          <section className="unit-detail">
            <div className="unit-portrait">{unit[2]}</div>
            <h2>
              {unit[0]} Lv.{level}
            </h2>
            <p>{unit[1]}</p>
            <div className="unit-stats">
              <span>
                Attack <b>{620 + level * 53}</b>
                <em>+53</em>
              </span>
              <span>
                Physical Defense <b>{480 + level * 47}</b>
                <em>+47</em>
              </span>
              <span>
                Magic Defense <b>{410 + level * 40}</b>
                <em>+40</em>
              </span>
              <span>
                Health <b>{1200 + level * 83}</b>
                <em>+83</em>
              </span>
            </div>
            <div className="unit-skills">
              <article>
                <i>✦</i>
                <b>
                  {active === 6
                    ? "Restore"
                    : active === 7
                      ? "Soul Chop"
                      : active === 8
                        ? "Dark Invocation"
                        : "Battle Skill"}
                </b>
                <small>
                  {active === 7 ? "50% chance for 170% physical damage" : "Automatic troop ability"}
                </small>
              </article>
              <article>
                <i>⬡</i>
                <b>Troop Count Rule</b>
                <small>Each legion HP = troop HP × count / 200</small>
              </article>
            </div>
            <button
              className="red-button"
              disabled={!available || level >= game.barracksLevel}
              onClick={upgrade}
            >
              UPGRADE · {cost.toLocaleString()} DARU
            </button>
          </section>
        </div>
      ) : screen === "recruit" ? (
        <div className="troop-recruit">
          <section>
            <div className="unit-portrait">{unit[2]}</div>
            <h2>Recruit {unit[0]}</h2>
            <p>
              Recruitment adds troops to the shared army population. Cottage capacity controls stored troops;
              Troop Count controls how many enter battle.
            </p>
            <div className="recruit-controls">
              {[10, 100, 500].map((n) => (
                <button onClick={() => recruit(n)} key={n}>
                  Recruit {n}
                  <small>{(n * 25).toLocaleString()} Gold</small>
                </button>
              ))}
            </div>
          </section>
          <aside>
            <h3>Army Reserve</h3>
            <strong>{game.armyPopulation}</strong>
            <div>
              <i style={{ width: `${(game.armyPopulation / cap) * 100}%` }} />
            </div>
            <b>Capacity {cap}</b>
          </aside>
        </div>
      ) : screen === "enlightenment" ? (
        <div className="enlightenment">
          <section>
            <div className="unit-portrait">{unit[2]}</div>
            <h2>{unit[0]} Enlightenment</h2>
            <p>Only the actively deployed troop grants its transformation bonus to the hero.</p>
          </section>
          <aside>
            <h3>
              {game.troopEnlightenmentType[active]} Transformation Lv.{game.troopEnlightenment[active]}
            </h3>
            <div className="enlight-ring">
              <b>{game.troopEnlightenment[active]}%</b>
              <span>{game.troopEnlightenmentType[active]}</span>
            </div>
            <p>Training rolls a new random attribute. HP transformations use the larger health scaling.</p>
            <button className="red-button" onClick={enlighten}>
              ENLIGHTEN
            </button>
            <button className="gold-button">SWAP WITH ANOTHER TROOP · 2M DARU</button>
          </aside>
        </div>
      ) : (
        <div className="formation-screen">
          <section>
            <h2>Two Equal Legions</h2>
            <div className="formation-grid">
              {game.formationSlots.map((x: number, i: number) => (
                <button key={i} className={x >= 0 ? "filled" : ""} onClick={() => deploy(i)}>
                  {x >= 0 ? (
                    <>
                      <i>{units[x]?.[2]}</i>
                      <b>{units[x]?.[0]}</b>
                      <small>{Math.floor(game.armyPopulation / 2)} troops</small>
                    </>
                  ) : (
                    "+"
                  )}
                </button>
              ))}
            </div>
          </section>
          <aside>
            <h2>Formation Rules</h2>
            <p>
              Front row PDEF <b>+{level * 3}%</b>
            </p>
            <p>
              Active troop attack <b>+{level * 4}%</b>
            </p>
            <p>
              Legion HP{" "}
              <b>{Math.floor(((1200 + level * 83) * game.armyPopulation) / 200).toLocaleString()}</b>
            </p>
            <p>Troop quantity changes legion HP, not troop attack or defense.</p>
            <button className="red-button">SAVE FORMATION</button>
          </aside>
        </div>
      )}
    </div>
  );
}

function Social({ game, update, chat, setChat }: any) {
  const [message, setMessage] = useState(""),
    [page, setPage] = useState<"overview" | "members" | "skills" | "shop" | "vault" | "altar" | "battle">(
      "overview",
    );
  const skillNames = [
    "Power Boost",
    "Defense Boost",
    "Intellect Boost",
    "Charisma Boost",
    "Gold Boost",
    "Endurance Boost",
  ];
  const donate = () => {
    if (game.gold < 10000) return;
    update({
      gold: game.gold - 10000,
      guildContribution: game.guildContribution + 10,
      guildWealth: game.guildWealth + 10,
      guildDevotion: game.guildDevotion + 5,
    });
  };
  const skillUp = (i: number) => {
    const levels = [...game.guildSkills],
      level = levels[i] || 0,
      cost = [20, 50, 100, 200, 300, 400, 500, 600, 800, 1000][level] || 1000;
    if (game.guildContribution < cost || level >= 10) return;
    levels[i]++;
    update({
      guildContribution: game.guildContribution - cost,
      guildSkills: levels,
      power: game.power + (i === 3 ? 80 : 160),
    });
  };
  const buy = (cost: number) => {
    if (game.guildContribution < cost) return;
    update({ guildContribution: game.guildContribution - cost, mail: game.mail + 1 });
  };
  const altar = () => {
    if (game.guildContribution < 20) return;
    update({
      guildContribution: game.guildContribution - 20,
      guildMerit: game.guildMerit + 2,
      mail: game.mail + 1,
    });
  };
  return (
    <div className="panel social guild-system">
      <div className="section-head">
        <div>
          <small>SKYFORGED · RANK #7</small>
          <h1>Guild Basilica</h1>
        </div>
        <div className="guild-wallet">
          Contribution {game.guildContribution} · Wealth {game.guildWealth.toLocaleString()} · Merit{" "}
          {game.guildMerit}
        </div>
      </div>
      <nav className="guild-tabs">
        {(["overview", "members", "skills", "shop", "vault", "altar", "battle"] as const).map((x) => (
          <button className={page === x ? "active" : ""} onClick={() => setPage(x)} key={x}>
            {x === "overview"
              ? "Guild Hall"
              : x === "members"
                ? "Members & Chat"
                : x === "skills"
                  ? "Skill Tower"
                  : x === "shop"
                    ? "Guild Shop"
                    : x === "vault"
                      ? "Vault"
                      : x === "altar"
                        ? "Altar"
                        : "Guild Battle"}
          </button>
        ))}
      </nav>
      {page === "overview" ? (
        <div className="guild-overview">
          <section className="guild-card">
            <div className="crest">♜</div>
            <h2>Skyforged</h2>
            <p>
              Guild Lv.{game.guildLevel} · 38/50 members · Weekly upkeep {game.guildLevel * 500} Wealth
            </p>
            <div className="guild-bar">
              <span style={{ width: `${Math.min(100, game.guildDevotion / 10)}%` }} />
            </div>
            <b>Guild Devotion {game.guildDevotion}/1000</b>
            <button className="red-button" onClick={donate}>
              DONATE 10,000 GOLD
            </button>
          </section>
          <section className="guild-buildings">
            {["Guild Shop", "Skill Tower", "Guild Altar", "Guild Vault"].map((x, i) => (
              <article key={x}>
                <i>{["🏪", "🗼", "✦", "🧰"][i]}</i>
                <b>
                  {x} Lv.{game.guildBuildings[i]}
                </b>
                <span>
                  {i === 3
                    ? `${game.guildBuildings[i] * 5} storage slots`
                    : "Unlocks stronger guild benefits"}
                </span>
                <button disabled>Master Upgrade</button>
              </article>
            ))}
          </section>
        </div>
      ) : page === "members" ? (
        <div className="guild-social">
          <section>
            <h3>MEMBER HIERARCHY</h3>
            {[
              ["Aurelia", "Guild Master"],
              ["Brann", "Assistant Guild Master"],
              ["Lyra", "Guild Officer"],
              ["Mira", "Guild Member"],
              ["Orin", "Guild Member"],
            ].map((n, i) => (
              <div className="friend" key={n[0]}>
                <i className={i === 4 ? "offline" : ""} />
                <b>
                  {n[0]}
                  <small>{n[1]}</small>
                </b>
                <button>⚡ Send</button>
              </div>
            ))}
          </section>
          <section>
            <h3>GUILD CHAT</h3>
            <div className="chat">
              {chat.map((c: string, i: number) => (
                <p key={i}>{c}</p>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (message) {
                  setChat([...chat, `[Guild] ${game.name}: ${message}`]);
                  setMessage("");
                }
              }}
            >
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Message the guild…"
              />
              <button>Send</button>
            </form>
            <p>Leaving voluntarily applies a 24-hour guild join cooldown.</p>
          </section>
        </div>
      ) : page === "skills" ? (
        <div className="guild-skills">
          <h2>Skill Tower Lv.{game.guildBuildings[1]}</h2>
          {skillNames.map((x, i) => {
            const lv = game.guildSkills[i] || 0,
              cost = [20, 50, 100, 200, 300, 400, 500, 600, 800, 1000][lv] || 1000;
            return (
              <article key={x}>
                <i>{["⚔", "🛡", "✦", "♟", "🪙", "♥"][i]}</i>
                <span>
                  <b>
                    {x} Lv.{lv}
                  </b>
                  <small>
                    {i === 3
                      ? `Troop Count +${lv * 20}`
                      : i === 4
                        ? `Gold Production +${lv}%`
                        : `Core attribute +${lv * 40}`}
                  </small>
                </span>
                <button onClick={() => skillUp(i)}>Learn · {cost}</button>
              </article>
            );
          })}
        </div>
      ) : page === "shop" ? (
        <div className="guild-shop">
          <h2>Bound Guild Shop Goods</h2>
          {[
            ["Lv.3 Luck Stone", 5, 3],
            ["White Iron / Crystaloid", 20, 4],
            ["Mahra / Adv. Mahra", 20, 4],
            ["Sylph Sepulcrum", 20, 4],
            ["Eudaemon Skill Scroll", 20, 4],
            ["Rough Stone / Darksteel", 10, 4],
          ].map((x, i) => (
            <article className={game.guildBuildings[0] < Number(x[2]) ? "locked" : ""} key={x[0] as string}>
              <i className={`game-symbol symbol-${9 + i}`} />
              <b>{x[0]}</b>
              <span>Shop Lv.{x[2]} · Bound</span>
              <button disabled={game.guildBuildings[0] < Number(x[2])} onClick={() => buy(Number(x[1]))}>
                {x[1]} Contribution
              </button>
            </article>
          ))}
        </div>
      ) : page === "vault" ? (
        <div className="guild-vault">
          <section>
            <h2>Guild Vault Lv.{game.guildBuildings[3]}</h2>
            <p>
              Every upgrade adds five storage slots. Items are returned by system mail when a member leaves or
              is removed.
            </p>
            <div>
              {Array.from({ length: game.guildBuildings[3] * 5 }).map((_, i) => (
                <button className={i < game.guildVaultUsed ? "filled" : ""} key={i}>
                  {i < game.guildVaultUsed ? <i className={`game-symbol symbol-${i % 12}`} /> : "+"}
                </button>
              ))}
            </div>
          </section>
          <aside>
            <b>
              {game.guildVaultUsed}/{game.guildBuildings[3] * 5}
            </b>
            <span>Personal guild storage</span>
            <button
              onClick={() =>
                update({ guildVaultUsed: Math.max(0, game.guildVaultUsed - 1), mail: game.mail + 1 })
              }
            >
              Withdraw to Mail
            </button>
          </aside>
        </div>
      ) : page === "altar" ? (
        <div className="guild-altar">
          <div className="altar-wheel">
            <i>✦</i>
            <span>BLESSING</span>
          </div>
          <section>
            <h2>Guild Altar Lv.{game.guildBuildings[2]}</h2>
            <p>
              Spend 20 Contribution per blessing. Each altar level grants three daily blessing opportunities
              and unlocks stronger deity rewards.
            </p>
            <div>
              {["War Deity", "Fortune Deity", "Wisdom Deity"].map((x, i) => (
                <button onClick={altar} key={x}>
                  <b>{x}</b>
                  <small>
                    {i === 0
                      ? "20 Contribution"
                      : i === 1
                        ? "20 Contribution + 20 Merit"
                        : "20 Contribution + 30 Merit"}
                  </small>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="guild-battle">
          <section>
            <h2>Citadel War · 20:00 Mon/Wed/Fri</h2>
            <div className="ward-towers">
              <article>
                <b>SKYFORGED WARD</b>
                <span>60,000,000 HP</span>
              </article>
              <strong>{game.guildWealth > 10000 ? "2" : "1"} / 4 Mystery Towers</strong>
              <article>
                <b>ENEMY WARD</b>
                <span>60,000,000 HP</span>
              </article>
            </div>
            <div className="tower-map">
              {[0, 1, 2, 3].map((i) => (
                <button className={i < 2 ? "owned" : ""} key={i}>
                  ♜<small>Tower {i + 1}</small>
                </button>
              ))}
            </div>
          </section>
          <aside>
            <h3>Victory Conditions</h3>
            <p>Gain a 4,000-point lead, destroy the enemy Ward Tower, or lead when 60 minutes expire.</p>
            <p>Captured towers generate 17 / 35 / 57 / 75 points per tick and modify Ward Tower damage.</p>
            <div>
              {[
                ["Inspiration", "80 starting Rage", 10000],
                ["Call to Arms", "Summon siege NPC", 20000],
                ["Invincible", "120 seconds", 5000],
                ["Goddess Blessing", "Restore Ward HP 30%", 50000],
              ].map((x) => (
                <button disabled={game.guildWealth < Number(x[2])} key={x[0] as string}>
                  {x[0]}
                  <small>
                    {x[1]} · {Number(x[2]).toLocaleString()} Wealth
                  </small>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function ArenaSystem({ game, update, startBattle }: any) {
  const [page, setPage] = useState<"party" | "league" | "battleground" | "shop">("party");
  const leagueNames = ["Unranked", "Iron", "Silver", "Gold", "Diamond"],
    league = leagueNames[game.leagueTier] || "Unranked";
  const fight = (win = true) => {
    if (game.arenaAttempts <= 0) return;
    update({
      arenaAttempts: game.arenaAttempts - 1,
      arenaTokens: game.arenaTokens + (win ? 30 : 10),
      leaguePoints:
        game.leaguePoints +
        (win ? [190, 190, 220, 235, 250][game.leagueTier] : [30, 130, 140, 145, 150][game.leagueTier]),
      honor: game.honor + (win ? 30 : 10),
    });
    startBattle(false);
  };
  const mine = (kind: "crystal" | "guardian" | "player") => {
    const gain = kind === "crystal" ? 80 : kind === "guardian" ? 120 : 200,
      score = [...game.battlegroundScore];
    score[0] += gain;
    update({
      battlegroundScore: score,
      honor: game.honor + (kind === "player" ? 25 : 5),
      arenaTokens: game.arenaTokens + 5,
    });
  };
  const buy = (cost: number) => {
    if (game.arenaTokens < cost) return;
    update({ arenaTokens: game.arenaTokens - cost, mail: game.mail + 1 });
  };
  return (
    <div className="panel arena-system">
      <div className="section-head">
        <div>
          <small>CROSS-SERVER PVP</small>
          <h1>Celestial Arena</h1>
        </div>
        <div className="arena-wallet">
          Insignia {game.arenaTokens} · Honor {game.honor.toLocaleString()}
        </div>
      </div>
      <nav className="arena-tabs">
        {(["party", "league", "battleground", "shop"] as const).map((x) => (
          <button className={page === x ? "active" : ""} onClick={() => setPage(x)} key={x}>
            {x === "party"
              ? "Multiplayer Arena"
              : x === "league"
                ? "League"
                : x === "battleground"
                  ? "Battleground"
                  : "Arena Shop"}
          </button>
        ))}
      </nav>
      {page === "party" ? (
        <div className="party-arena">
          <section>
            <h2>3 vs 3 Team Arena</h2>
            <p>Open daily 12:00–14:00 and 18:00–20:00 server time.</p>
            <div className="arena-team">
              {[
                ["Aster", "Vanguard", game.power],
                ["Lyra", "Arcanist", 17220],
                ["Brann", "Vanguard", 18950],
              ].map((x, i) => (
                <article key={x[0] as string}>
                  <img
                    src={i === 0 ? "/assets/knight.png" : "/assets/guardian-ranger-v1.png"}
                    alt="team member"
                  />
                  <b>{x[0]}</b>
                  <span>
                    {x[1]} · BR {Number(x[2]).toLocaleString()}
                  </span>
                </article>
              ))}
            </div>
            <button className="red-button" disabled={!game.arenaAttempts} onClick={() => fight(true)}>
              MATCH TEAM
            </button>
          </section>
          <aside>
            <h3>Daily Attempts</h3>
            <strong>{game.arenaAttempts}/15</strong>
            <div>
              <i style={{ width: `${(game.arenaAttempts / 15) * 100}%` }} />
            </div>
            <p>Win: 30 Insignia + PvP Points</p>
            <p>Loss: 10 Insignia</p>
            <small>You may continue fighting after attempts reach zero, but no rewards are awarded.</small>
          </aside>
        </div>
      ) : page === "league" ? (
        <div className="league-system">
          <section>
            <div className={`league-emblem league-${game.leagueTier}`}>♛</div>
            <h2>{league} League</h2>
            <strong>{game.leaguePoints.toLocaleString()} Points</strong>
            <p>Rankings update daily at 03:00 and reset weekly.</p>
          </section>
          <aside>
            <h3>4 vs 4 League Rewards</h3>
            {leagueNames.slice(1).map((x, i) => (
              <article className={game.leagueTier === i + 1 ? "active" : ""} key={x}>
                <b>{x}</b>
                <span>Weekly: {[900, 1200, 1500, 2000][i]} League Insignia</span>
                <em>Win: {[6, 12, 18, 30][i]} League Insignia</em>
              </article>
            ))}
            <button className="red-button" onClick={() => fight(true)}>
              ENTER LEAGUE MATCH
            </button>
          </aside>
        </div>
      ) : page === "battleground" ? (
        <div className="battleground-system">
          <header>
            <div>
              <b>AZURE HOST</b>
              <strong>{game.battlegroundScore[0]}</strong>
            </div>
            <span>First to +5,000 lead wins</span>
            <div>
              <b>CRIMSON HOST</b>
              <strong>{game.battlegroundScore[1]}</strong>
            </div>
          </header>
          <div className="battle-map">
            <button onClick={() => mine("crystal")}>
              ◆<small>Amethyst Crystal</small>
            </button>
            <button onClick={() => mine("guardian")}>
              ♜<small>Enemy Guardian</small>
            </button>
            <button onClick={() => mine("player")}>
              ⚔<small>Enemy Player</small>
            </button>
            <button onClick={() => mine("crystal")}>
              ◇<small>Resource Cart</small>
            </button>
          </div>
          <aside>
            <p>Defeat players and guardians or deliver resources to gain Faction Points and Honor.</p>
            <p>
              Dryad's Blessing after consecutive defeats: <b>+{game.dryadBlessing}% all stats</b>, up to 100%.
            </p>
            <p>Winner reward: 90 Honor + 80 Insignia · Loser: 30 Honor + 30 Insignia.</p>
          </aside>
        </div>
      ) : (
        <div className="arena-shop">
          <h2>Honor-Gated Arena Shop</h2>
          {[
            ["Warrior Medallion", 100, 0],
            ["Knight's PvP Helm", 240, 1000],
            ["Knight's PvP Armor", 400, 5000],
            ["Crusader Medallion", 650, 10000],
            ["Battleground Treasure Chest", 60, 0],
            ["Double Honor Scroll", 120, 2000],
          ].map((x, i) => (
            <article className={game.honor < Number(x[2]) ? "locked" : ""} key={x[0] as string}>
              <i className={`game-symbol symbol-${(i + 12) % 24}`} />
              <b>{x[0]}</b>
              <span>{x[2] ? `Requires ${Number(x[2]).toLocaleString()} Honor` : "No Honor requirement"}</span>
              <button disabled={game.honor < Number(x[2])} onClick={() => buy(Number(x[1]))}>
                {x[1]} Insignia
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Events({ game, reward, startBattle, update }: any) {
  const [page, setPage] = useState<"Agenda" | "Realm Activities">("Agenda");
  return (
    <div className="panel events">
      <div className="section-head">
        <div>
          <small>SERVER CALENDAR</small>
          <h1>Today’s Agenda</h1>
        </div>
        <div className="reset">Reset in 07:24:16</div>
      </div>
      <nav className="event-tabs">
        <button className={page === "Agenda" ? "active" : ""} onClick={() => setPage("Agenda")}>
          Agenda & Dungeons
        </button>
        <button
          className={page === "Realm Activities" ? "active" : ""}
          onClick={() => setPage("Realm Activities")}
        >
          Realm Activities
        </button>
      </nav>
      {page === "Agenda" ? (
        <>
          <div className="event-layout">
            <div className="timeline">
              {activities.map((a, i) => (
                <div className="event-row" key={a.title}>
                  <time>{a.time}</time>
                  <i className={`game-symbol symbol-${[20, 14, 18, 8][i]}`} />
                  <div>
                    <b>{a.title}</b>
                    <span>{a.desc}</span>
                  </div>
                  <button
                    onClick={() =>
                      i === 1
                        ? startBattle(true)
                        : reward(500, 25, `${a.title} participation reward claimed.`)
                    }
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
            <aside className="daily">
              <h3>DAILY ROUTINE</h3>
              <div className="daily-ring" style={{ "--p": `${game.dailyPoints * 3.6}deg` } as any}>
                <b>{game.dailyPoints}</b>
                <small>/100</small>
              </div>
              {quests.map(([q, p]) => (
                <p key={q as string}>
                  <span>□ {q}</span>
                  <b>+{p}</b>
                </p>
              ))}
              <div className="chests">
                {[20, 40, 60, 80, 100].map((n) => (
                  <button className={game.dailyPoints >= n ? "ready" : ""} key={n}>
                    🎁<small>{n}</small>
                  </button>
                ))}
              </div>
            </aside>
          </div>
          <div className="dungeon-cards">
            <article>
              <b>Solo Dungeon</b>
              <span>3/3 attempts • resets daily</span>
              <button onClick={() => startBattle(false)}>Challenge</button>
            </article>
            <article>
              <b>Multiplayer Vault</b>
              <span>2/2 attempts • party finder</span>
              <button>Find Party</button>
            </article>
            <article>
              <b>Endless Labyrinth</b>
              <span>Floor 14 • resets weekly</span>
              <button onClick={() => startBattle(true)}>Continue</button>
            </article>
            <article>
              <b>Battlefield</b>
              <span>Opens 18:00 • 15v15</span>
              <button>Schedule</button>
            </article>
          </div>
          <div className="leaderboard">
            <h3>CELESTIAL RANKINGS</h3>
            {[
              "Celestia 124,820",
              "Thorgrim 110,540",
              `${game.name} ${game.power.toLocaleString()}`,
              "Nyx 17,880",
            ].map((x, i) => (
              <p key={x}>
                <b>#{i + 1}</b>
                <span>{x}</span>
                <em>{i === 2 ? "YOU" : i === 0 ? "♛" : ""}</em>
              </p>
            ))}
          </div>
        </>
      ) : (
        <RealmActivities game={game} update={update} reward={reward} startBattle={startBattle} />
      )}
    </div>
  );
}

function RealmActivities({ game, update, reward, startBattle }: any) {
  const [mode, setMode] = useState("Farm");
  const plant = (i: number, type: string) => {
    if (game.gold < 500) return;
    const plots = [...game.farmPlots];
    plots[i] = type;
    update({ gold: game.gold - 500, farmPlots: plots });
  };
  const harvest = (i: number) => {
    const type = game.farmPlots[i];
    if (!type) return;
    const plots = [...game.farmPlots];
    plots[i] = "";
    if (type === "Gold") update({ farmPlots: plots, gold: game.gold + 6000 });
    else if (type === "Kyanite") update({ farmPlots: plots, kyanite: game.kyanite + 1200 });
    else reward(0, 4000, "Experience crop harvested.");
  };
  const modes = ["Farm", "Bounties", "Arena", "Catacombs", "Spire", "Wilds", "Guardians", "Cards"];
  return (
    <div className="realm-suite">
      <nav>
        {modes.map((x) => (
          <button className={mode === x ? "active" : ""} onClick={() => setMode(x)} key={x}>
            {x}
          </button>
        ))}
      </nav>
      {mode === "Farm" ? (
        <section className="farm-system">
          <div className="ancient-tree">
            <i className="farm-icon farm-icon-0" aria-hidden="true" />
            <b>Tree of Wisdom Lv.{game.farmLevel}</b>
            <span>Energy 7/{9 + game.farmLevel}</span>
            <button onClick={() => update({ kyanite: game.kyanite + 500 })}>Energize</button>
          </div>
          <div className="farm-plots">
            {game.farmPlots.map((x: string, i: number) => (
              <article className={x ? "growing" : ""} key={i}>
                {x ? (
                  <i
                    className={`farm-icon farm-icon-${x === "Gold" ? 1 : x === "XP" ? 2 : 3}`}
                    aria-hidden="true"
                  />
                ) : (
                  <i className="farm-empty">＋</i>
                )}
                <b>{x || "Empty Plot"}</b>
                {x ? (
                  <button onClick={() => harvest(i)}>Harvest</button>
                ) : (
                  <div>
                    <button onClick={() => plant(i, "Gold")}>Gold</button>
                    <button onClick={() => plant(i, "XP")}>XP</button>
                    <button onClick={() => plant(i, "Kyanite")}>Kyanite</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      ) : mode === "Bounties" ? (
        <ActivityBoard
          title="Bounty Board"
          icon="📜"
          stat={`${game.bountyCount}/5 completed`}
          items={[
            "Defeat a Wilds Marauder",
            "Clear three campaign stages",
            "Harvest the Tree of Wisdom",
            "Win an Arena duel",
          ]}
          action={(i: number) => {
            reward(1200, 80, "Bounty completed.");
            update({ bountyCount: Math.min(5, game.bountyCount + 1) });
          }}
        />
      ) : mode === "Arena" ? (
        <ActivityBoard
          title="Celestial Arena"
          icon="⚔"
          stat={`${game.arenaTokens} insignia • Rank #142`}
          items={[
            "Duel Lyra • BR 17,220",
            "Duel Brann • BR 18,950",
            "Duel Nyx • BR 22,400",
            "Challenge ranking rival",
          ]}
          action={() => {
            startBattle(false);
            update({ arenaTokens: game.arenaTokens + 15 });
          }}
        />
      ) : mode === "Catacombs" ? (
        <ProgressActivity
          title="Forgotten Catacombs"
          icon="🕯"
          floor={game.catacombFloor}
          max={100}
          desc="Solo descent with crypt tokens, gems and milestone bosses."
          action={() => {
            startBattle(true);
            update({ catacombFloor: game.catacombFloor + 1 });
          }}
        />
      ) : mode === "Spire" ? (
        <ProgressActivity
          title="The Ascendant Spire"
          icon="🗼"
          floor={game.spireFloor}
          max={24}
          desc="Multiplayer survival through uninterrupted boss waves."
          action={() => {
            startBattle(true);
            update({ spireFloor: Math.min(24, game.spireFloor + 1) });
          }}
        />
      ) : mode === "Wilds" ? (
        <ActivityBoard
          title="Wilds Expedition"
          icon="🗺"
          stat="3 bosses active • 2 treasure maps"
          items={["Stormhorn Behemoth", "Ashen Drake", "Golden Goblin Caravan", "Amethyst Mine Convoy"]}
          action={() => startBattle(true)}
        />
      ) : mode === "Guardians" ? (
        <ProgressActivity
          title="Guardian Domain"
          icon="🦁"
          floor={game.eudaemonLevel}
          max={12}
          desc={`Blood essence ${game.eudaemonBlood}. Upgrade guardian inheritance, skills, emblem and resistances.`}
          action={() => {
            if (game.eudaemonBlood >= 10)
              update({
                eudaemonBlood: game.eudaemonBlood - 10,
                eudaemonLevel: game.eudaemonLevel + 1,
                power: game.power + 260,
              });
          }}
        />
      ) : (
        <ProgressActivity
          title="Chronicle Card Collection"
          icon="🃏"
          floor={game.cardLevel}
          max={10}
          desc="Collect themed card sets from Arena, Spire, Catacombs, Wilds and multiplayer dungeons."
          action={() => update({ cardLevel: game.cardLevel + 1, power: game.power + 180 })}
        />
      )}
    </div>
  );
}
function ActivityBoard({ title, icon, stat, items, action }: any) {
  return (
    <section className="activity-board">
      <header>
        <i>{icon}</i>
        <div>
          <h2>{title}</h2>
          <span>{stat}</span>
        </div>
      </header>
      {items.map((x: string, i: number) => (
        <article key={x}>
          <b>{x}</b>
          <span>Recommended BR {(16000 + i * 3200).toLocaleString()}</span>
          <button onClick={() => action(i)}>Challenge</button>
        </article>
      ))}
    </section>
  );
}
function ProgressActivity({ title, icon, floor, max, desc, action }: any) {
  return (
    <section className="progress-activity">
      <i>{icon}</i>
      <h2>{title}</h2>
      <p>{desc}</p>
      <div>
        <span style={{ width: `${Math.min(100, (floor / max) * 100)}%` }} />
      </div>
      <b>
        Stage {floor} / {max}
      </b>
      <button className="red-button" onClick={action}>
        Enter Challenge
      </button>
    </section>
  );
}
