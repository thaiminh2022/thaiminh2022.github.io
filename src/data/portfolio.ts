export const ITCH_URL = "https://thaiminh2022.itch.io";
export const GITHUB_URL = "https://github.com/thaiminh2022";
export const STEAM_PROFILE_URL =
  "https://steamcommunity.com/profiles/76561198840684745/";
export const STEAM_WISHLIST_URL =
  "https://store.steampowered.com/wishlist/profiles/76561198840684745/";
export const LINKEDIN_URL = "https://www.linkedin.com/in/thaiminh2022/";
export const SCHOOL_EMAIL = "24521594@gm.uit.edu.vn";
export const MAIN_EMAIL = "hoquocthai.hungbien+blog@gmail.com";
export const DISCORD_HANDLE = "thaiminh2022";

export interface GameItem {
  title: string;
  status: string;
  genre: string;
  engine: string;
  summary: string;
  href: string;
  ctaLabel: string;
  external: boolean;
  featured?: boolean;
  tags: string[];
}

export const games: GameItem[] = [
  {
    title: "Cauldron Master",
    status: "In Development",
    genre: "3D Horde-Survival",
    engine: "Godot 4.8",
    summary:
      "Spawn at a cauldron, venture across a procedurally generated 3D arena gathering materials while monsters chase you, and sprint back to craft stronger weapons.",
    href: "/blog/cauldron-master-devlog-1",
    ctaLabel: "Read Devlog #1",
    external: false,
    featured: true,
    tags: ["Godot 4.8", "3D", "Procedural Gen", "Shaders"],
  },
  {
    title: "Golden Sickle",
    status: "Play in Browser",
    genre: "Strategy · Jame Gam Christmas Edition",
    engine: "Web / itch.io",
    summary:
      "Collect enough mistletoe before the crack of dawn. Built for the Jame Gam Christmas Edition game jam.",
    href: "https://thaiminh2022.itch.io/golden-sickle",
    ctaLabel: "Play on itch.io",
    external: true,
    tags: ["Game Jam", "Strategy", "Web"],
  },
  {
    title: "The Lost Records of Foxy",
    status: "Play in Browser",
    genre: "3D First-Person Puzzle",
    engine: "HTML5 / Web",
    summary:
      "Record 10 seconds of your own movement, then team up with your recorded clone to solve first-person 3D puzzles.",
    href: "https://thaiminh2022.itch.io/nhom1-the-lost-records-of-foxy",
    ctaLabel: "Play on itch.io",
    external: true,
    tags: ["3D", "First-Person", "Time-Loop Puzzle", "Web"],
  },
];

export interface CodeProject {
  name: string;
  stack: string;
  summary: string;
  href: string;
}

export const codeProjects: CodeProject[] = [
  {
    name: "se102-mario",
    stack: "C++ / DirectX",
    summary:
      "A Mario clone built from scratch using DirectX for SE102 at VNUHCM-UIT.",
    href: "https://github.com/thaiminh2022/se102-mario",
  },
  {
    name: "bevy_health_system",
    stack: "Rust / Bevy",
    summary: "Modular ECS health system built in Rust for the Bevy game engine.",
    href: "https://github.com/thaiminh2022/bevy_health_system",
  },
  {
    name: "KitchenChaos2D",
    stack: "Godot · GDScript & C#",
    summary:
      "2D kitchen action game project exploring Godot with GDScript and C#.",
    href: "https://github.com/thaiminh2022/KitchenChaos2D",
  },
  {
    name: "se104-survey-system",
    stack: "TypeScript / PLpgSQL",
    summary:
      "Full-stack survey system built for UIT SE104 software engineering coursework.",
    href: "https://github.com/thaiminh2022/se104-survey-system",
  },
];

export interface TechGroup {
  category: string;
  items: string[];
}

export const techStack: TechGroup[] = [
  {
    category: "Game Dev & Graphics",
    items: ["Godot / GDScript", "Rust / Bevy", "C++ / DirectX", "C# / Unity", "GLSL / HLSL"],
  },
  {
    category: "Web, Mobile & Backend",
    items: [
      "TypeScript",
      "Astro",
      "Tailwind CSS",
      "Svelte",
      "React",
      "Flutter / Dart",
      "Go",
      "PostgreSQL / PLpgSQL",
      "PocketBase",
    ],
  },
  {
    category: "Tools & Workflow",
    items: ["Neovim / Lua", "Git & GitHub"],
  },
];
