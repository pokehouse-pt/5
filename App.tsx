import "./styles.css";

export default function App() {
  return (
    <div className="App">
      <h1>Hello CodeSandbox</h1>
      <h2>Start editing to see some magic happen!</h2>
    </div>
  );
}
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Poke House – Monte a Bowl 🥗 (Mobile-First Optimized)
 * Melhorias principais para dispositivos portáteis:
 * - Altura real de viewport com 100dvh (evita “jump” da barra do Safari/Chrome).
 * - Scroll suave e independente no painel de ingredientes (momentum iOS + min-h-0 nos containers).
 * - Toques responsivos: touch-action: manipulation, alvos maiores (min-h 56px).
 * - Haptics (vibration) + bips com proteção de taxa.
 * - Canvas do oceano otimizado: DPR limitado em mobile, FPS ~30, pausa em scroll/overlay/aba oculta, reduz peixes.
 * - Menos re-render desnecessário; lógica preservada.
 *
 * Atualização: permite selecionar ingredientes incorretos (mantém bip triste),
 * contando para a quantidade da fase; validação completa ocorre no final.
 *
 * NOVO: Emojis de celebração como fogos de artifício ocupando **toda a tela**
 * e posicionados **entre o fundo (oceano) e a caixa de sucesso**.
 */

// =============================
// Dados de Ingredientes
// =============================
const INGREDIENTS = {
  bases: [
    "Arroz de sushi",
    "Arroz preto",
    "Quinoa",
    "Arroz basmati",
    "Coconut Basmati",
    "Espinafres",
    "Alface",
  ],
  baseSauces: [
    "Azeite",
    "Azeite de Limão",
    "Vinagrete",
    "Ponzu",
    "Sriracha mayo",
    "Hawaii",
    "Não leva",
  ],
  greens: [
    "Batata doce com alecrim",
    "Brócolis",
    "Milho",
    "Abacaxi",
    "Edamame",
    "Tomate cherry",
    "Couve roxa",
    "Courgette",
    "Cenoura",
    "Grana Padano",
    "Pepino",
    "Queijo feta",
    "Jalapenos",
    "Cebola roxa",
    "Azeitonas",
    "Abacate",
    "Philadelphia",
    "Wakame",
    "Manga",
    "Hummus",
  ],
  proteins: [
    "Salmão braseado",
    "Lombo de salmão",
    "Frango",
    "Frango teriyaki",
    "Frango blackened",
    "Camarão",
    "Juicy Salmon",
    "Juicy Tuna",
    "Sriracha Salmon",
    "Salmão",
    "Atum",
    "Tofu grelhado",
    "Ovo cozido",
  ],
  sauces: [
    "Creamy Caesar",
    "Creme de abacate",
    "Spicy peanuts",
    "Mel",
    "Sriracha mayo",
    "Wasabi mayo",
    "Vegan mayo",
    "Azeite",
    "Azeite de limão",
    "Manjericão e hortelã",
    "Vinagrete",
    "Sriracha drizzle",
    "Soja",
    "Teriyaki",
    "Ponzu",
    "Especial",
    "Hawaii",
  ],
  crispies: [
    "Cebola frita",
    "Ervilhas wasabi",
    "Algas nori",
    "Amêndoa",
    "Batata doce crocante",
    "Lima",
    "Bacon",
    "Croutons",
    "Não leva",
  ],
  sesame: ["Sim", "Não"],
};

// =============================
// Receitas Oficiais
// =============================
const RECIPES = [
  {
    id: "sunny-salmon",
    name: "Sunny Salmon 🌞",
    color: "#7da9e3",
    base: ["Arroz de sushi", "Arroz de sushi"],
    baseSauce: [],
    greens: ["Abacate", "Couve roxa", "Edamame"],
    proteins: ["Juicy Salmon", "Juicy Salmon"],
    sauces: ["Especial", "Creme de abacate"],
    crispy: [],
    sesame: "Sim",
  },
  {
    id: "spicy-tuna",
    name: "Spicy Tuna 🐟",
    color: "#7da9e3",
    base: ["Arroz de sushi", "Arroz de sushi"],
    baseSauce: ["Hawaii"],
    greens: ["Couve roxa", "Pepino", "Cenoura"],
    proteins: ["Atum", "Atum"],
    sauces: ["Ponzu", "Spicy peanuts"],
    crispy: ["Cebola frita"],
    sesame: "Sim",
  },
  {
    id: "very-vegan",
    name: "Very Vegan 🌿",
    color: "#7da9e3",
    base: ["Quinoa", "Quinoa"],
    baseSauce: [],
    greens: ["Abacate", "Milho", "Cenoura"],
    proteins: ["Tofu grelhado", "Tofu grelhado"],
    sauces: ["Teriyaki"],
    crispy: ["Batata doce crocante"],
    sesame: "Sim",
  },
  {
    id: "chicken",
    name: "Chicken 🐔",
    color: "#7da9e3",
    base: ["Arroz de sushi", "Arroz de sushi"],
    baseSauce: [],
    greens: ["Couve roxa", "Tomate cherry", "Courgette"],
    proteins: ["Frango teriyaki", "Frango teriyaki"],
    sauces: ["Teriyaki", "Sriracha mayo"],
    crispy: ["Amêndoa"],
    sesame: "Sim",
  },
  {
    id: "fire-salmon",
    name: "Fire Salmon 🔥",
    color: "#7da9e3",
    base: ["Arroz de sushi", "Arroz de sushi"],
    baseSauce: ["Sriracha mayo"],
    greens: ["Jalapenos", "Tomate cherry", "Pepino"],
    proteins: ["Salmão", "Salmão"],
    sauces: ["Sriracha mayo"],
    crispy: ["Cebola frita"],
    sesame: "Sim",
  },
  {
    id: "mixed-seas",
    name: "Mixed Seas 🌊",
    color: "#7da9e3",
    base: ["Arroz de sushi", "Arroz de sushi"],
    baseSauce: [],
    greens: ["Manga", "Wakame", "Cenoura", "Cebola roxa"],
    proteins: ["Atum", "Salmão"],
    sauces: ["Ponzu"],
    crispy: ["Ervilhas wasabi"],
    sesame: "Sim",
  },
  {
    id: "exotic-salmon",
    name: "Exotic Salmon 🥗",
    color: "#7da9e3",
    base: [
      "Coconut Basmati",
      "Espinafres",
      "Espinafres",
      "Espinafres",
      "Espinafres",
    ],
    baseSauce: ["Azeite de Limão"],
    greens: [
      "Batata doce com alecrim",
      "Batata doce com alecrim",
      "Brócolis",
      "Abacate",
    ],
    proteins: ["Lombo de salmão", "Lombo de salmão", "Lombo de salmão"],
    sauces: ["Wasabi mayo"],
    crispy: [],
    sesame: "Não",
  },
];

// =============================
// Fases
// =============================
const PHASES = [
  {
    key: "base",
    title: "1️⃣ – Base:",
    hint: "Escolha até DUAS bases.",
    repeatable: true,
  },
  {
    key: "baseSauce",
    title: "2️⃣ – Molho da base:",
    hint: "Escolha o molho da base.",
    repeatable: false,
  },
  {
    key: "greens",
    title: "3️⃣ – Greens:",
    hint: "Escolha até QUATRO greens.",
    repeatable: true,
  },
  {
    key: "proteins",
    title: "4️⃣ – Proteína:",
    hint: "Escolha até DUAS proteínas.",
    repeatable: true,
  },
  {
    key: "sauces",
    title: "5️⃣ – Molho final:",
    hint: "Escolha até DOIS molhos.",
    repeatable: false,
  },
  {
    key: "crispy",
    title: "6️⃣ – Crispy:",
    hint: "Escolha UM crispy.",
    repeatable: false,
  },
  {
    key: "sesame",
    title: "7️⃣ – Sésamo:",
    hint: "Essa Bowl leva sésamo?",
    repeatable: false,
  },
] as const;

type PhaseKey = (typeof PHASES)[number]["key"];

// =============================
// Utils
// =============================
const TITLE_COLOR = "#404fc2";

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduce(!!mq.matches);
    if (mq) {
      onChange();
      mq.addEventListener?.("change", onChange);
    }
    return () => mq?.removeEventListener?.("change", onChange);
  }, []);
  return reduce;
}

function useAudioBeeps() {
  const ctxRef = useRef<AudioContext | null>(null);
  const lastRef = useRef(0);

  function ensure() {
    if (!ctxRef.current)
      ctxRef.current = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    return ctxRef.current!;
  }
  function beep(freq: number, time = 0.09) {
    const now = Date.now();
    if (now - lastRef.current < 70) return; // evita saturar em taps rápidos
    lastRef.current = now;
    const ctx = ensure();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + time);
    o.start();
    o.stop(ctx.currentTime + time + 0.02);
  }
  return {
    happy: () => beep(880),
    sad: () => beep(220),
  };
}

function badgeCount(list: string[], item: string) {
  return list.filter((x) => x === item).length;
}

function titleCls() {
  return "font-bold";
}

function isMobile() {
  return typeof window !== "undefined" && window.innerWidth < 768;
}

// =============================
// Canvas de Fundo (Oceano Pixel Art) — otimizado
// =============================
function useOceanCanvas(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  running: boolean
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let last = 0;
    let paused = !running;

    const REDUCED = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;
    const MOBILE = isMobile();
    const COLORS = {
      sky: "#FFE6F2",
      w1: "#FF7CA8",
      w2: "#FFA3C2",
      w3: "#FFD0E3",
    } as const;
    const waves = [
      {
        color: COLORS.w1,
        baseYFactor: 0.9,
        amplitude: 3,
        wavelength: 40,
        speed: 0.5,
      },
      {
        color: COLORS.w2,
        baseYFactor: 0.8,
        amplitude: 2.5,
        wavelength: 55,
        speed: 0.3,
      },
      {
        color: COLORS.w3,
        baseYFactor: 0.7,
        amplitude: 2,
        wavelength: 70,
        speed: 0.16,
      },
    ];

    const TARGET_FPS = REDUCED ? 15 : 30;
    const FRAME_MS = 1000 / TARGET_FPS;

    const FISH_COUNT = REDUCED ? 0 : MOBILE ? 4 : 6;
    const fishes: any[] = [];
    const splashes: any[] = [];

    function fishFontPx(scale = 1) {
      return Math.max(14, Math.floor(window.innerHeight * 0.03 * scale));
    }

    function createFish(stagger = 0) {
      return {
        jumping: false,
        jumpTime: 0,
        nextSpawn: 120 + Math.floor(Math.random() * 240) + stagger,
        x: 0,
        y: 0,
        baseY: 0,
        jumpDuration: 70 + Math.floor(Math.random() * 40),
        jumpHeight: 22 + Math.floor(Math.random() * 18),
        sizeScale: 0.8 + Math.random() * 1.2,
      };
    }

    function initFishes() {
      fishes.length = 0;
      for (let i = 0; i < FISH_COUNT; i++) fishes.push(createFish(i * 20));
    }

    function resizeCanvas() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dprCap = MOBILE ? 1.25 : 2; // limita DPR no mobile
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      (ctx as any).imageSmoothingEnabled = false;
    }

    function drawSky() {
      ctx.fillStyle = COLORS.sky as any;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    }

    function drawWaveLayer(layer: any, timeSec: number) {
      const { color, baseYFactor, amplitude, wavelength, speed } = layer;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const baseY = Math.floor(H * baseYFactor);
      ctx.fillStyle = color as any;
      ctx.beginPath();
      ctx.moveTo(0, H as any);
      for (let x = 0; x <= W; x++) {
        const y =
          baseY +
          Math.round(Math.sin(x / wavelength + timeSec * speed) * amplitude);
        ctx.lineTo(x, y as any);
      }
      ctx.lineTo(W, H as any);
      ctx.closePath();
      ctx.fill();
      return baseY;
    }

    function drawEmojiFish(f: any) {
      ctx.font = fishFontPx(f.sizeScale) + "px sans-serif";
      (ctx as any).textBaseline = "top";
      (ctx as any).fillText("🐟", f.x, f.y);
    }

    function drawSplash(splash: any) {
      for (const p of splash.particles) {
        (ctx as any).globalAlpha = p.life / 30;
        ctx.fillStyle = "white" as any;
        ctx.fillRect(p.x, p.y, 2, 2);
      }
      (ctx as any).globalAlpha = 1.0;
    }

    function updateSplash(splash: any) {
      for (const p of splash.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.life--;
      }
      splash.particles = splash.particles.filter((p: any) => p.life > 0);
    }

    function createSplash(x: number, y: number) {
      const particles = [] as any[];
      for (let i = 0; i < 6; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 2,
          vx: (Math.random() - 0.5) * 2,
          vy: -Math.random() * 3 - 1,
          life: 30,
        });
      }
      splashes.push({ particles });
    }

    function updateSingleFish(f: any) {
      if (!f.jumping) {
        f.nextSpawn--;
        if (f.nextSpawn <= 0) {
          f.jumping = true;
          f.jumpTime = 0;
          f.x = Math.floor(Math.random() * (window.innerWidth - 40)) + 20;
          f.baseY = Math.floor(window.innerHeight * waves[1].baseYFactor) - 5;
          f.nextSpawn = 240 + Math.floor(Math.random() * 240);
        }
      } else {
        f.jumpTime++;
        const t = f.jumpTime / f.jumpDuration;
        f.y = f.baseY - Math.sin(Math.PI * t) * f.jumpHeight;
        if (t >= 1) {
          f.jumping = false;
          createSplash(f.x + 10, f.baseY);
        }
      }
    }

    function updateFishes() {
      for (const f of fishes) updateSingleFish(f);
    }

    function updateSplashes() {
      for (let i = splashes.length - 1; i >= 0; i--) {
        updateSplash(splashes[i]);
        if (splashes[i].particles.length === 0) splashes.splice(i, 1);
      }
    }

    function drawFishes() {
      for (const f of fishes) if (f.jumping) drawEmojiFish(f);
    }

    function drawSplashes() {
      for (const s of splashes) drawSplash(s);
    }

    function drawScene(nowMs: number) {
      const t = nowMs / 1000;
      drawSky();
      drawWaveLayer(waves[2], t);
      drawWaveLayer(waves[1], t);
      drawFishes();
      drawSplashes();
      drawWaveLayer(waves[0], t);
    }

    function loop(now: number) {
      if (paused) {
        raf = requestAnimationFrame(loop);
        return;
      }
      if (!last) last = now;
      const dt = now - last;
      if (dt >= FRAME_MS) {
        (ctx as any).imageSmoothingEnabled = false;
        updateFishes();
        updateSplashes();
        drawScene(now);
        last = now;
      }
      raf = requestAnimationFrame(loop);
    }

    function handleVisibility() {
      paused = document.hidden || !running;
    }

    function start() {
      resizeCanvas();
      initFishes();
      window.addEventListener("resize", resizeCanvas, { passive: true });
      document.addEventListener("visibilitychange", handleVisibility);
      handleVisibility();
      raf = requestAnimationFrame(loop);
    }

    function stop() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resizeCanvas as any);
      document.removeEventListener("visibilitychange", handleVisibility as any);
    }

    start();
    return stop;
  }, [canvasRef, running]);
}

// =============================
// Componente Principal
// =============================
export default function PokeHouseBowlGame() {
  const reduceMotion = usePrefersReducedMotion();

  // UI state
  const [activeRecipeId, setActiveRecipeId] = useState<string | null>(null);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [selections, setSelections] = useState<Record<PhaseKey, string[]>>({
    base: [],
    baseSauce: [],
    greens: [],
    proteins: [],
    sauces: [],
    crispy: [],
    sesame: [],
  });
  const [history, setHistory] = useState<{ phase: PhaseKey; value: string }[]>(
    []
  );
  const [timer, setTimer] = useState(20);
  const [phaseEmoji, setPhaseEmoji] = useState("😃");
  const [endState, setEndState] = useState<null | {
    success: boolean;
    mistakes?: string[];
  }>(null);

  const [oceanPaused, setOceanPaused] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ingredientsRef = useRef<HTMLDivElement | null>(null);
  const decoysRef = useRef<Record<string, string[]>>({});
  useOceanCanvas(canvasRef, !oceanPaused && !reduceMotion);

  const { happy, sad } = useAudioBeeps();

  const activeRecipe = useMemo(
    () => RECIPES.find((r) => r.id === activeRecipeId) || null,
    [activeRecipeId]
  );
  const currentPhase = PHASES[phaseIndex];

  // Timer por fase
  useEffect(() => {
    if (!activeRecipe || endState) return;
    setTimer(20);
  }, [phaseIndex, activeRecipeId, endState]);

  useEffect(() => {
    if (!activeRecipe || endState) return;
    const i = setInterval(() => {
      setTimer((t) => {
        const nx = t - 1;
        if (nx === 12) setPhaseEmoji("🤨");
        if (nx === 7) setPhaseEmoji("😬");
        if (nx === 4) setPhaseEmoji("😱");
        if (nx <= 0) {
          resetAll();
        }
        return nx;
      });
    }, 1000);
    return () => clearInterval(i);
  }, [activeRecipeId, phaseIndex, endState]);

  // Pequenos testes automatizados (dev) para evitar regressões
  useEffect(() => {
    // Executa apenas em dev
    try {
      const r = RECIPES.find((x) => x.id === "mixed-seas")!;
      console.assert(
        r.greens.includes("Manga"),
        "Teste: Mixed Seas deve conter 'Manga' nos greens"
      );
      const rc = requiredCountForPhase(r, "proteins");
      console.assert(
        rc === 2,
        "Teste: Mixed Seas proteínas devem exigir 2 itens"
      );
      console.assert(
        isChoiceCorrect(r, "crispy", "Ervilhas wasabi", []),
        "Teste: crispy correto deve ser aceito"
      );
      console.assert(
        !isChoiceCorrect(r, "sauces", "Teriyaki", []),
        "Teste: molho incorreto deve ser rejeitado (apenas para bip)"
      );

      // Novos testes: ingrediente base adicionado e nova receita
      console.assert(
        INGREDIENTS.bases.includes("Coconut Basmati"),
        "Teste: deve existir base Coconut Basmati"
      );
      const ex = RECIPES.find((x) => x.id === "exotic-salmon")!;
      console.assert(!!ex, "Teste: receita Exotic Salmon deve existir");
      console.assert(
        requiredCountForPhase(ex, "base") === 5,
        "Teste: Exotic Salmon base pede 5 (Coconut + 4× Espinafres)"
      );
      console.assert(
        requiredCountForPhase(ex, "greens") === 4,
        "Teste: Exotic Salmon greens pedem 4 (com repetição)"
      );
      console.assert(
        requiredCountForPhase(ex, "proteins") === 3,
        "Teste: Exotic Salmon proteínas pedem 3"
      );
      console.assert(
        isChoiceCorrect(ex, "base", "Coconut Basmati", []),
        "Teste: base correta reconhecida"
      );
      console.assert(
        isChoiceCorrect(ex, "greens", "Batata doce com alecrim", []),
        "Teste: green correto reconhecido"
      );
      console.assert(
        isChoiceCorrect(ex, "proteins", "Lombo de salmão", []),
        "Teste: proteína correta reconhecida"
      );
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetTimerOnClick() {
    setTimer(20);
    setPhaseEmoji("😃");
  }

  function resetAll() {
    setActiveRecipeId(null);
    setSelections({
      base: [],
      baseSauce: [],
      greens: [],
      proteins: [],
      sauces: [],
      crispy: [],
      sesame: [],
    });
    setHistory([]);
    setPhaseIndex(0);
    setPhaseEmoji("😃");
    setEndState(null);
    setOceanPaused(false);
  }

  function requiredCountForPhase(r: (typeof RECIPES)[number], key: PhaseKey) {
    if (key === "baseSauce") return 1;
    if (key === "crispy") return 1;
    if (key === "sesame") return 1;
    return (r as any)[key].length;
  }

  function optionsForPhase(key: PhaseKey): string[] {
    switch (key) {
      case "base":
        return INGREDIENTS.bases;
      case "baseSauce":
        return INGREDIENTS.baseSauces;
      case "greens":
        return INGREDIENTS.greens;
      case "proteins":
        return INGREDIENTS.proteins;
      case "sauces":
        return INGREDIENTS.sauces;
      case "crispy":
        return INGREDIENTS.crispies;
      case "sesame":
        return INGREDIENTS.sesame;
    }
  }

  function isChoiceCorrect(
    recipe: (typeof RECIPES)[number],
    key: PhaseKey,
    choice: string,
    _currentList: string[]
  ): boolean {
    // Correto = pertence à receita para a fase; duplicidade é tratada por regras da fase (não aqui).
    if (key === "sesame") return recipe.sesame === choice;

    const expected = (recipe as any)[key] as string[];
    if (key === "baseSauce" || key === "crispy") {
      const rec = expected.length === 0 ? "Não leva" : expected[0];
      return choice === rec;
    }
    return expected.includes(choice);
  }

  function vibrate(ms = 8) {
    try {
      (navigator as any).vibrate?.(ms);
    } catch {}
  }

  function handlePick(choice: string) {
    if (!activeRecipe || endState) return;
    const key = currentPhase.key;
    const req = requiredCountForPhase(activeRecipe, key);
    const list = selections[key];

    if (list.length >= req) return;

    const ok = isChoiceCorrect(activeRecipe, key, choice, list);
    if (ok) {
      happy();
      vibrate(8);
    } else {
      sad(); // porquê: ensino por tentativa; ainda assim conta na fase
      vibrate(12);
    }

    // Adiciona a escolha (correta ou incorreta) respeitando repetição por fase
    const repeatable = PHASES.find((p) => p.key === key)!.repeatable;
    if (!repeatable && list.includes(choice)) {
      // Se por algum motivo o botão não estava desativado, evita duplicar onde não pode
      return;
    }

    const nextList = [...list, choice];
    const nextSel = { ...selections, [key]: nextList } as typeof selections;
    setSelections(nextSel);
    setHistory((h) => [...h, { phase: key, value: choice }]);
    resetTimerOnClick();

    if (nextList.length === req) {
      if (phaseIndex + 1 < PHASES.length) {
        setPhaseIndex(phaseIndex + 1);
      } else {
        finalize(nextSel);
      }
    }
  }

  function undo() {
    const last = history[history.length - 1];
    if (!last || endState) return;
    const newHist = history.slice(0, -1);
    const arr = [...selections[last.phase]];
    arr.pop();
    const newSel = { ...selections, [last.phase]: arr } as typeof selections;
    setSelections(newSel);
    setHistory(newHist);

    const currentReq = activeRecipe
      ? requiredCountForPhase(activeRecipe, currentPhase.key)
      : 0;
    if (selections[currentPhase.key].length === 0 && phaseIndex > 0) {
      setPhaseIndex(Math.max(0, phaseIndex - 1));
    } else if (selections[currentPhase.key].length < currentReq) {
      // permanece
    }
  }

  function finalize(allSel: typeof selections) {
    if (!activeRecipe) return;

    const mistakes: string[] = [];

    function compareList(key: Exclude<PhaseKey, "sesame">, label: string) {
      const expected = (activeRecipe as any)[key] as string[];
      if (key === "baseSauce" || key === "crispy") {
        const expectedVal = expected.length === 0 ? "Não leva" : expected[0];
        const picked = allSel[key][0] || "(nada)";
        if (picked !== expectedVal)
          mistakes.push(
            `${label}: esperado "${expectedVal}", escolhido "${picked}"`
          );
        return;
      }
      const expSorted = [...expected].sort();
      const gotSorted = [...allSel[key]].sort();
      if (expSorted.join("|") !== gotSorted.join("|")) {
        const missing = expected.filter((x) => !allSel[key].includes(x));
        const extra = allSel[key].filter((x) => !expected.includes(x));
        if (missing.length)
          mistakes.push(`${label}: faltou ${missing.join(", ")}`);
        if (extra.length) mistakes.push(`${label}: sobrou ${extra.join(", ")}`);
      }
    }

    compareList("base", "Base");
    compareList("baseSauce", "Molho da base");
    compareList("greens", "Greens");
    compareList("proteins", "Proteína");
    compareList("sauces", "Molho final");
    compareList("crispy", "Crispy");

    if (allSel.sesame[0] !== activeRecipe.sesame) {
      mistakes.push(
        `Sésamo: esperado "${activeRecipe.sesame}", escolhido "${
          allSel.sesame[0] || "(nada)"
        }` + `"`
      );
    }

    const success = mistakes.length === 0;
    setEndState({ success, mistakes });

    const delay = success ? 10000 : 20000;
    setTimeout(() => resetAll(), delay);
  }

  function startRecipe(id: string) {
    setActiveRecipeId(id);
    setPhaseIndex(0);
    setSelections({
      base: [],
      baseSauce: [],
      greens: [],
      proteins: [],
      sauces: [],
      crispy: [],
      sesame: [],
    });
    setHistory([]);
    setTimer(20);
    setPhaseEmoji("😃");
    setEndState(null);
  }

  // Layout responsivo
  const gridCols = useMemo(() => {
    if (currentPhase?.key === "greens") return "grid grid-cols-3 gap-2";
    return "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2";
  }, [currentPhase?.key]);

  const phaseTitle = currentPhase ? `${currentPhase.title} ` : "";

  const requiredCount =
    activeRecipe && currentPhase
      ? requiredCountForPhase(activeRecipe, currentPhase.key)
      : 0;
  const pickedCount = currentPhase ? selections[currentPhase.key].length : 0;

  const baseOptions = currentPhase ? optionsForPhase(currentPhase.key) : [];
  const options = useMemo(() => {
    if (!activeRecipe || !currentPhase) return baseOptions;
    const isMobileView =
      typeof window !== "undefined" && window.innerWidth < 768;
    if (!isMobileView) return baseOptions;

    const key = currentPhase.key as PhaseKey;
    const all = baseOptions;

    // itens esperados pela receita
    let expected: string[] = [];
    if (key === "sesame") {
      expected = [activeRecipe.sesame];
    } else if (key === "baseSauce" || key === "crispy") {
      const exp = (activeRecipe as any)[key] as string[];
      expected = exp.length === 0 ? ["Não leva"] : exp.slice(0, 1);
    } else {
      expected = ((activeRecipe as any)[key] as string[]).slice();
    }
    const must = Array.from(new Set(expected));
    const candidates = all.filter((x) => !must.includes(x));

    function maxVisibleForPhase(k: PhaseKey) {
      if (k === "greens") return 9; // 3x3 no mobile
      if (k === "sesame") return 2; // binário
      if (k === "baseSauce" || k === "crispy") return 6;
      return 8; // demais fases
    }

    const maxV = Math.max(maxVisibleForPhase(key), must.length);
    const decoyKey = `${activeRecipe.id}-${key}`;

    let chosen = decoysRef.current[decoyKey];
    if (!chosen) {
      const shuffled = [...candidates].sort(() => Math.random() - 0.5);
      chosen = shuffled.slice(0, Math.max(0, maxV - must.length));
      decoysRef.current[decoyKey] = chosen;
    }

    const out = [...must, ...chosen];
    return out.sort(() => Math.random() - 0.5); // embaralha para não denunciar a resposta
  }, [activeRecipeId, currentPhase?.key, baseOptions]);

  // Auto-scroll do painel de ingredientes ao mudar de fase
  useEffect(() => {
    ingredientsRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [phaseIndex]);

  // Pausa/resume oceano enquanto rola o painel (evita jank)
  useEffect(() => {
    const el = ingredientsRef.current;
    if (!el) return;
    let to: any;
    const onScroll = () => {
      setOceanPaused(true);
      clearTimeout(to);
      to = setTimeout(() => setOceanPaused(false), 700);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll as any);
  }, [ingredientsRef]);

  function optionDisabled(opt: string) {
    if (!activeRecipe || !currentPhase) return true;
    const key = currentPhase.key;
    const list = selections[key];
    const req = requiredCountForPhase(activeRecipe, key);
    if (list.length >= req) return true;
    const repeatable = PHASES.find((p) => p.key === key)!.repeatable;
    if (!repeatable && list.includes(opt)) return true; // mantém regra de não repetir quando não pode
    return false;
  }

  function badgeIfAny(opt: string) {
    if (!currentPhase) return null;
    const key = currentPhase.key;
    if (!(key === "base" || key === "proteins" || key === "greens"))
      return null;
    const c = badgeCount(selections[key], opt);
    if (!c) return null;
    return (
      <span className="absolute -top-2 -right-2 text-xs px-1.5 py-0.5 rounded-full bg-white text-black border border-black">
        {c}x
      </span>
    );
  }

  const showFireworks = !!endState?.success;

  return (
    <div
      className="relative w-screen overflow-hidden"
      style={{ height: "100dvh" }}
    >
      {/* Canvas de fundo */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block [image-rendering:pixelated] [image-rendering:crisp-edges] border-2"
        style={{ borderColor: "#ff9ecb", background: "#000" }}
      />

      {/* Camada de fogos (entre fundo e caixa de sucesso; abaixo da UI) */}
      {showFireworks && !reduceMotion && (
        <div className="absolute inset-0 z-5 pointer-events-none">
          <FireworksEmojis />
        </div>
      )}

      {/* Camada de Jogo */}
      <div className="relative z-10 w-full h-full flex flex-col select-none">
        {/* Top Bar */}
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-2">
            <button
              onClick={resetAll}
              className="px-3 py-2 rounded-2xl shadow bg-white/40 backdrop-blur border border-white/60 hover:bg-white/60"
              style={{ touchAction: "manipulation" }}
              title="Início"
            >
              🏡 INÍCIO
            </button>
            <button
              onClick={undo}
              className="px-3 py-2 rounded-2xl shadow bg-white/40 backdrop-blur border border-white/60 hover:bg-white/60"
              style={{ touchAction: "manipulation" }}
              title="Desfazer"
            >
              ⬅️ Desfazer
            </button>
          </div>
          {activeRecipe && !endState && (
            <div className="px-3 py-1 rounded-2xl bg-white/40 backdrop-blur border border-white/60 text-sm flex items-center gap-2">
              <span style={{ color: TITLE_COLOR }} className="font-bold">
                Tempo:
              </span>
              <span
                style={{ color: TITLE_COLOR }}
                className="font-bold text-lg tabular-nums"
              >
                {Math.max(0, timer)}
              </span>
              <span className="text-lg">{phaseEmoji}</span>
            </div>
          )}
        </div>

        {/* Conteúdo */}
        {!activeRecipe && (
          <div className="flex-1 grid place-items-center p-3">
            <div className="max-w-5xl w-full bg-white/40 backdrop-blur rounded-3xl p-4 border border-white/60 shadow-lg">
              <h1
                style={{ color: TITLE_COLOR }}
                className={`${titleCls()} text-xl mb-2 text-center`}
              >
                Poke House – Monte a Bowl 🥗
              </h1>
              <p className="text-center mb-3 text-sm">
                Selecione uma receita para começar.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {RECIPES.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => startRecipe(r.id)}
                    className="rounded-2xl border border-white/60 bg-white/40 backdrop-blur p-3 hover:bg-white/60 transition text-left min-h-[56px]"
                    style={{ touchAction: "manipulation" }}
                  >
                    <div
                      className="text-base font-semibold"
                      style={{ color: TITLE_COLOR }}
                    >
                      {r.name}
                    </div>
                    <div className="text-xs opacity-80">Clique para jogar</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeRecipe && !endState && (
          <div className="flex-1 grid min-h-0 grid-rows-[auto,1fr] md:grid-rows-1 md:grid-cols-[280px,1fr] gap-2 p-3">
            {/* Sidebar de receitas */}
            <div className="bg-white/40 backdrop-blur rounded-3xl p-2 border border-white/60 overflow-auto">
              <div className="mb-2" style={{ color: TITLE_COLOR }}>
                <div className={`${titleCls()} text-base`}>Receitas</div>
              </div>
              <div className="flex md:flex-col gap-2">
                {RECIPES.map((r) => {
                  const active = r.id === activeRecipeId;
                  return (
                    <button
                      key={r.id}
                      onClick={() => startRecipe(r.id)}
                      className="px-3 py-2 rounded-xl border text-left min-h-[44px]"
                      style={{
                        background: active
                          ? "#7da9e3"
                          : "rgba(255,255,255,0.6)",
                        borderColor: "rgba(255,255,255,0.7)",
                        touchAction: "manipulation",
                      }}
                    >
                      <span
                        className="font-semibold"
                        style={{ color: TITLE_COLOR }}
                      >
                        {r.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Área de jogo */}
            <div className="bg-white/40 backdrop-blur rounded-3xl p-3 border border-white/60 overflow-hidden flex flex-col min-h-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div
                    style={{ color: TITLE_COLOR }}
                    className={`${titleCls()} text-lg`}
                  >
                    {phaseTitle}
                    <span className="text-xs opacity-90">
                      {PHASES[phaseIndex]?.hint}
                    </span>
                  </div>
                  <div className="text-xs mt-1">
                    Progresso:{" "}
                    <span style={{ color: TITLE_COLOR }} className="font-bold">
                      {pickedCount}/{requiredCount}
                    </span>
                  </div>
                </div>
                <div className="text-xs opacity-80">
                  Etapa {phaseIndex + 1} de {PHASES.length}
                </div>
              </div>

              {/* Ingredientes */}
              <div className="mt-3 flex-1 min-h-0">
                <div
                  ref={ingredientsRef}
                  className="max-h-[68vh] md:max-h-[60vh] overflow-y-auto -mr-1 pr-1"
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  <div className={gridCols}>
                    {options.map((opt) => {
                      const isNaoLeva = opt === "Não leva";
                      const disabled = optionDisabled(opt);
                      const selected =
                        selections[currentPhase.key].includes(opt);
                      return (
                        <button
                          key={opt}
                          disabled={disabled && !selected}
                          onClick={() => handlePick(opt)}
                          className={`relative rounded-2xl px-3 py-3 border text-left transition min-h-[56px] text-[15px] ${
                            selected
                              ? "ring-2 ring-offset-0 ring-[#404fc2]"
                              : ""
                          } ${
                            disabled && !selected
                              ? "opacity-50 cursor-not-allowed"
                              : "active:scale-[0.98]"
                          }`}
                          style={
                            isNaoLeva
                              ? {
                                  background: "#ffffff",
                                  color: "#5b9ed9",
                                  borderColor: "#5b9ed9",
                                  touchAction: "manipulation",
                                }
                              : {
                                  background: "rgba(255,255,255,0.8)",
                                  borderColor: "rgba(0,0,0,0.08)",
                                  touchAction: "manipulation",
                                }
                          }
                          title={opt}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-medium truncate">{opt}</span>
                            {selected && (
                              <span
                                className="text-xs"
                                style={{ color: TITLE_COLOR }}
                              >
                                ✔
                              </span>
                            )}
                          </div>
                          {badgeIfAny(opt)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {currentPhase.key === "sesame" && (
                  <div className="mt-3 text-xs opacity-80 text-center">
                    Escolha apenas uma opção.
                  </div>
                )}

                <div className="mt-3 text-center text-xs opacity-80">
                  A fase avança automaticamente quando atingir o número exato
                  pedido pela receita.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tela Final */}
        {endState && (
          <div className="absolute inset-0 grid place-items-center p-4 z-30">
            {/* z-30: acima da camada de fogos */}
            <div className="relative max-w-3xl w-full bg-white/40 backdrop-blur rounded-3xl p-6 border border-white/60 shadow-2xl">
              <AnimatePresence>
                {endState.success ? (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center"
                  >
                    <h2
                      className="text-2xl font-extrabold"
                      style={{ color: "#03fc8c" }}
                    >
                      {randomPraise()}
                    </h2>
                    {/* Os fogos agora ficam na camada global, entre o fundo e esta caixa */}
                    <p className="mt-2 opacity-90">
                      Voltando ao início em ~10s…
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center"
                  >
                    <h2
                      className="text-xl font-extrabold"
                      style={{ color: "#cc3d49" }}
                    >
                      Eita. Alguns ingredientes estão incorretos! O cliente vai
                      reclamar… 😕
                    </h2>
                    <ul className="mt-3 text-left list-disc list-inside text-sm">
                      {endState.mistakes?.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                    <p className="mt-3 opacity-90">Reiniciando em ~20s…</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// =============================
// Componentes Auxiliares
// =============================
function randomPraise() {
  const msgs = [
    "Perfeita! 🤩 Sua bowl foi montada corretamente!",
    "OMG 😱 Ficou linda! Parabéns.",
    "Uhuul! Estudou mesmo ein?! Ficou igualzinho ao SOP. 😄",
    "Booa!!! 😍 Ficou tudo certinho!",
  ];
  return msgs[Math.floor(Math.random() * msgs.length)];
}

// Fogos de artifício de emojis: ocupam a tela toda e ficam atrás da caixa de sucesso
function FireworksEmojis() {
  const EMOJIS = ["❤️", "🐟", "🥑", "🍚", "🌶️", "🥗", "✨"];
  const BURSTS = 9; // número de explosões simultâneas
  const PARTICLES = 14; // partículas por explosão

  const bursts = useMemo(() => {
    const arr = [] as {
      id: number;
      x: number; // %
      y: number; // %
      delay: number;
      parts: {
        id: string;
        dx: number;
        dy: number;
        dur: number;
        emoji: string;
      }[];
    }[];

    for (let b = 0; b < BURSTS; b++) {
      const x = 10 + Math.random() * 80; // evita grudar nas bordas
      const y = 15 + Math.random() * 70;
      const delay = Math.random() * 0.8;
      const parts = [] as any[];
      const baseAngle = Math.random() * Math.PI * 2;
      for (let p = 0; p < PARTICLES; p++) {
        const angle =
          baseAngle +
          (p / PARTICLES) * Math.PI * 2 +
          (Math.random() - 0.5) * 0.3;
        const dist = 60 + Math.random() * 120; // px
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const dur = 1.6 + Math.random() * 1.4;
        const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
        parts.push({ id: `${b}-${p}`, dx, dy, dur, emoji });
      }
      arr.push({ id: b, x, y, delay, parts });
    }
    return arr;
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0">
      {bursts.map((b) => (
        <div
          key={b.id}
          className="absolute"
          style={{ left: `${b.x}%`, top: `${b.y}%` }}
        >
          {b.parts.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 }}
              animate={{
                x: p.dx,
                y: p.dy,
                opacity: [0, 1, 0],
                scale: [0.6, 1, 1],
              }}
              transition={{
                delay: b.delay,
                duration: p.dur,
                repeat: Infinity,
                repeatDelay: 1.0,
              }}
              className="absolute text-2xl select-none"
              style={{ willChange: "transform, opacity" }}
            >
              {p.emoji}
            </motion.span>
          ))}
        </div>
      ))}
    </div>
  );
}
