const MODULE_ID = "cinui";
const DEFAULTS_VERSION = "1.0.0";

const UI_ELEMENTS = [
  { key: "controls", label: "Werkzeugleiste (Links)", default: "bm" },
  { key: "navigation", label: "Szenen-Navigation (Oben)", default: "bm" },
  { key: "sidebar", label: "Seitenleiste & Chat (Rechts)", default: "bm" },
  { key: "hotbar", label: "Makro-Hotbar (Unten)", default: "bm" },
  { key: "players", label: "Spielerliste (Unten Links)", default: "bm" }
];

const MODE_CHOICES = {
  "visible": "Immer sichtbar",
  "bm": "Ausblenden (nur auf [BM] & im Kampf zeigen)",
  "always-hide": "Immer auf 0 ausblenden"
};

Hooks.once("init", () => {
  console.log("CinUI v1.0.0 | Initialisiere Einstellungen...");

  game.settings.register(MODULE_ID, "enableTagCheck", {
    name: "Szenen-Tag-Erkennung aktivieren",
    hint: "Wenn aktiv, wird das UI auf Szenen eingeblendet, die den unten festgelegten Tag im Namen tragen.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => applyUISettings()
  });

  game.settings.register(MODULE_ID, "bmTag", {
    name: "Battlemap-Tag im Szenennamen",
    hint: "Text im Szenen- oder Navigationsnamen, der eine Battlemap markiert (z. B. [BM]).",
    scope: "world",
    config: true,
    type: String,
    default: "[BM]",
    onChange: () => applyUISettings()
  });

  game.settings.register(MODULE_ID, "enableCombatCheck", {
    name: "Automatische Kampf-Erkennung aktivieren",
    hint: "Blendet das UI automatisch ein, sobald ein Kampf (Combat Encounter) auf der Szene aktiv ist.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => applyUISettings()
  });

  game.settings.register(MODULE_ID, "enableAutoHide", {
    name: "UI-Ausblendung aktivieren",
    hint: "Deaktiviere dies (z. B. als GM), um dein Interface immer normal sichtbar zu lassen.",
    scope: "client",
    config: true,
    type: Boolean,
    default: !game.user?.isGM,
    onChange: () => applyUISettings()
  });

  game.settings.register(MODULE_ID, "fadeDuration", {
    name: "Fade-out-Transition-Zeit (Sekunden)",
    hint: "Dauer des Ein- und Ausblendens in Sekunden (z. B. 0.3 oder 1.0).",
    scope: "client",
    config: true,
    type: Number,
    range: { min: 0, max: 3, step: 0.05 },
    default: 0.3,
    onChange: () => applyUISettings()
  });

  game.settings.register(MODULE_ID, "revealOnHover", {
    name: "Beim Drüberfahren (Hover) einblenden",
    hint: "Blendet ausgeblendete UI-Elemente wieder ein, sobald der Mauszeiger darüber schwebt.",
    scope: "client",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => applyUISettings()
  });

  for (const el of UI_ELEMENTS) {
    game.settings.register(MODULE_ID, `mode_${el.key}`, {
      name: el.label,
      scope: "client",
      config: true,
      type: String,
      choices: MODE_CHOICES,
      default: el.default,
      onChange: () => applyUISettings()
    });
  }
});

function shouldShowBattlemapUI(scene) {
  const activeScene = scene || canvas?.scene;
  if (!activeScene) return false;

  if (game.settings.get(MODULE_ID, "enableCombatCheck")) {
    const hasActiveCombat = game.combats?.some(c => !c.scene || c.scene.id === activeScene.id);
    if (hasActiveCombat) return true;
  }

  if (game.settings.get(MODULE_ID, "enableTagCheck")) {
    const tag = (game.settings.get(MODULE_ID, "bmTag") || "").trim();
    if (tag.length > 0) {
      const name = activeScene.name || "";
      const navName = activeScene.navName || "";
      if (name.includes(tag) || navName.includes(tag)) {
        return true;
      }
    }
  }

  return false;
}

function applyUISettings(scene) {
  const body = document.body;
  if (!body) return;

  const enabled = game.settings.get(MODULE_ID, "enableAutoHide");
  const showBM = shouldShowBattlemapUI(scene);
  const hoverReveal = game.settings.get(MODULE_ID, "revealOnHover");
  const duration = Number(game.settings.get(MODULE_ID, "fadeDuration")) ?? 0.3;

  body.style.setProperty("--cinui-duration", `${duration}s`);
  body.classList.toggle("cinui-active", enabled);
  body.classList.toggle("cinui-show-bm", showBM);
  body.classList.toggle("cinui-hover-reveal", hoverReveal);

  for (const el of UI_ELEMENTS) {
    const mode = game.settings.get(MODULE_ID, `mode_${el.key}`);
    body.dataset[`cinui${el.key.charAt(0).toUpperCase() + el.key.slice(1)}`] = mode;
  }
}

Hooks.on("ready", async () => {
  const storage = game.settings.storage.get("client");
  if (storage.getItem(`${MODULE_ID}.version`) !== DEFAULTS_VERSION) {
    await game.settings.set(MODULE_ID, "enableAutoHide", !game.user.isGM);
    for (const el of UI_ELEMENTS) {
      await game.settings.set(MODULE_ID, `mode_${el.key}`, el.default);
    }
    storage.setItem(`${MODULE_ID}.version`, DEFAULTS_VERSION);
  }
  applyUISettings();
});

Hooks.on("canvasReady", (c) => applyUISettings(c.scene));
Hooks.on("updateScene", (scene) => {
  if (scene.active) applyUISettings(scene);
});

Hooks.on("createCombat", () => applyUISettings());
Hooks.on("combatStart", () => applyUISettings());
Hooks.on("updateCombat", () => applyUISettings());
Hooks.on("deleteCombat", () => applyUISettings());