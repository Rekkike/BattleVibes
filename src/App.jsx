import React, { useState, useRef, useEffect, useReducer } from "react";
import { W, H, COL, PALETTE, UNIT_TYPES, unitPos } from "./model/scenario.js";
import { fullscreenMapLayout, FULLSCREEN_CONTROLS_HEIGHT } from "./fullscreen.js";
import { appendRosterUnitToScenario, appendUnitToScenario } from "./model/placement.js";
import { ALL_UNIT_TYPES, GENERIC_CARDS, unitTypeFor } from "./model/genericCards.js";
import { DOCTRINES } from "./doctrines/registry.js";
import { exportDoctrineScenario, replaceScenarioWithDoctrine } from "./doctrines/loading.js";
import { mapTtoF, fToT, buildFrameList } from "./model/timeline.js";
import { makeHammerAnvil, makeDoubleEnvelopment, makeBlank } from "./model/presets.js";
import { drawScene, atlasPatternFor } from "./draw.js";
import { encodeGifFrames, buildNearestLut, rgbaToIndices } from "./gif/index.js";
import { getMapsForGame } from "./maps/registry.js";
import { initialMapSelection, mapIdForGame, mapSelectionReducer } from "./maps/selection.js";
import { initialArmySelection, armySelectionReducer, getLoadedRoster } from "./armies/selection.js";
import { CUSTOM_MAP_ID, TERRAIN_TYPES, createCustomMap, defaultTerrainShape, addTerrainShape, moveTerrainShape, resizeTerrainShape, restyleTerrainShape, deleteTerrainShape } from "./model/customMap.js";
import { serializeScenario, parseScenario } from "./model/scenarioJson.js";

// ---------------------------------------------------------------------------
// Legend swatches
// ---------------------------------------------------------------------------

function Swatch(props) {
  const own = props.side === "own";
  const fill = own ? "#2563eb" : "#dc2626";
  const dark = own ? "#1e40af" : "#b91c1c";
  const light = own ? "#dbeafe" : "#fee2e2";
  const pattern = atlasPatternFor(props.type);
  const extra = [];
  if (pattern === "cross-hatch" || pattern === "diagonal") {
    for (let i = -16; i < 46; i += 8) {
      extra.push(React.createElement("line", {
        key: "a" + i, x1: i, y1: 16, x2: i + 16, y2: 0,
        stroke: light, strokeWidth: pattern === "cross-hatch" ? 0.8 : 1.2,
      }));
      if (pattern === "cross-hatch") {
        extra.push(React.createElement("line", {
          key: "b" + i, x1: i, y1: 0, x2: i + 16, y2: 16,
          stroke: light, strokeWidth: 0.8,
        }));
      }
    }
  } else if (pattern === "stipple") {
    for (let y = 4; y < 16; y += 6) {
      for (let x = 4; x < 30; x += 7) {
        extra.push(React.createElement("circle", { key: x + "-" + y, cx: x, cy: y, r: 1, fill: light }));
      }
    }
  } else if (props.type === "general") {
    extra.push(React.createElement("polygon", {
      key: "star",
      points: "15,2 16.4,6.1 20.7,6.2 17.3,8.7 18.5,12.9 15,10.4 11.5,12.9 12.7,8.7 9.3,6.2 13.6,6.1",
      fill: light,
    }));
  }
  return React.createElement(
    "svg",
    { width: 30, height: 16, viewBox: "0 0 30 16", className: "shrink-0 rounded-sm" },
    React.createElement("rect", { x: 0.5, y: 0.5, width: 29, height: 15, fill: fill, stroke: dark, strokeWidth: 1 }),
    extra
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const btn = "px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition";
const btnPrimary = "px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition";
const card = "bg-white rounded-2xl shadow-sm border border-slate-200 p-3";
const inputCls = "px-2 py-1 text-xs border border-slate-300 rounded-md bg-white";

const PANEL_TABS = [
  { id: "scenario", label: "Scenario" },
  { id: "forces", label: "Forces" },
  { id: "doctrines", label: "Doctrines" },
];

export const initialInterfaceState = { activePanel: "scenario", fullscreen: false };

export const SINGLE_GAME = Object.freeze({ id: "custom-battle", name: "Custom battle" });

export function presetFactory(key) {
  if (key === "hammer") return makeHammerAnvil;
  if (key === "double") return makeDoubleEnvelopment;
  if (key === "blank") return makeBlank;
  const entry = DOCTRINES.find(function (doctrine) { return doctrine.id === key; });
  return entry ? entry.make : null;
}

export function interfaceReducer(state, action) {
  if (action.type === "select-panel" && PANEL_TABS.some(function (tab) { return tab.id === action.panelId; })) {
    return { ...state, activePanel: action.panelId };
  }
  if (action.type === "toggle-fullscreen") {
    return { ...state, fullscreen: !state.fullscreen };
  }
  if (action.type === "enter-author-mode") {
    return { ...state, fullscreen: false };
  }
  return state;
}

export function FullscreenButton({ fullscreen, disabled, onToggle }) {
  return (
    <button
      data-fullscreen-toggle
      aria-pressed={fullscreen}
      onClick={onToggle}
      disabled={disabled}
      className={fullscreen ? btnPrimary : btn}
    >
      {fullscreen ? "Exit fullscreen" : "Fullscreen"}
    </button>
  );
}

export function FullscreenControls({ playing, f, nPh, speed, loopOn, onPlay, onScrub, onSpeedChange, onLoopChange, onExit }) {
  return (
    <div
      data-fullscreen-controls
      className="flex flex-wrap items-center gap-2 px-3 py-2 border-t border-slate-300"
      style={{ backgroundColor: COL.bg, minHeight: FULLSCREEN_CONTROLS_HEIGHT }}
    >
      <button onClick={onPlay} className={btnPrimary + " w-20"}>{playing ? "Pause" : "Play"}</button>
      <input
        type="range"
        aria-label="Playback position"
        min={0}
        max={Math.max(0, nPh - 1)}
        step={0.005}
        value={f}
        onChange={function (e) { onScrub(parseFloat(e.target.value)); }}
        className="flex-1 min-w-[140px]"
      />
      <span className="text-xs font-medium text-slate-600 tabular-nums w-14 text-center">
        {nPh > 1 ? (Math.floor(f) + 1) + " / " + nPh : "1 / 1"}
      </span>
      <select value={speed} onChange={function (e) { onSpeedChange(parseFloat(e.target.value)); }} className={inputCls}>
        <option value={0.5}>0.5x</option>
        <option value={1}>1x</option>
        <option value={2}>2x</option>
      </select>
      <label className="flex items-center gap-1 text-xs text-slate-600">
        <input type="checkbox" checked={loopOn} onChange={function (e) { onLoopChange(e.target.checked); }} />
        Loop
      </label>
      <button data-fullscreen-exit onClick={onExit} className={btn}>Exit fullscreen</button>
    </div>
  );
}

export function FullscreenMap({
  scenario,
  f,
  playing,
  nPh,
  speed,
  loopOn,
  gameId,
  mapId,
  onPlay,
  onScrub,
  onSpeedChange,
  onLoopChange,
  onExit,
}) {
  const [viewport, setViewport] = useState(function () {
    if (typeof window === "undefined") return { width: W, height: H + FULLSCREEN_CONTROLS_HEIGHT };
    return { width: window.innerWidth, height: window.innerHeight };
  });
  const canvasRef = useRef(null);

  useEffect(function () {
    if (typeof window === "undefined") return undefined;
    const update = function () {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    update();
    window.addEventListener("resize", update);
    return function () {
      window.removeEventListener("resize", update);
    };
  }, []);

  const layout = fullscreenMapLayout(viewport.width, viewport.height);

  useEffect(function () {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    drawScene(ctx, scenario, f, { editor: false, gameId: gameId, mapId: mapId });
  }, [scenario, f, gameId, mapId, layout.width, layout.height]);

  return (
    <div data-fullscreen-overlay className="fixed inset-0 z-50 flex flex-col" style={{ backgroundColor: COL.bg }}>
      <div className="flex-1 flex items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          data-fullscreen-canvas
          width={W}
          height={H}
          className="select-none"
          style={{ width: layout.width, height: layout.height }}
        />
      </div>
      <FullscreenControls
        playing={playing}
        f={f}
        nPh={nPh}
        speed={speed}
        loopOn={loopOn}
        onPlay={onPlay}
        onScrub={onScrub}
        onSpeedChange={onSpeedChange}
        onLoopChange={onLoopChange}
        onExit={onExit}
      />
    </div>
  );
}

export function ArmyPanel({ game, selection, onLoad, onAddUnit, side = "own", onSideChange = function () {} }) {
  const roster = getLoadedRoster(game.id, selection);
  return (
    <section data-army-panel className={card + " flex flex-col gap-2"}>
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Army</label>
      {roster.length === 0 && (
        <button onClick={function () { onLoad(game.id); }} className={btnPrimary}>Load army</button>
      )}
      {roster.length > 0 && (
        <div className="flex flex-col gap-1 border-t border-slate-200 pt-2">
          <div className="flex items-center gap-1.5">
            <label htmlFor="army-side" className="text-xs text-slate-600">Side</label>
            <select id="army-side" value={side} onChange={function (e) { onSideChange(e.target.value); }} className={inputCls}>
              <option value="own">Own (blue)</option>
              <option value="enemy">Enemy (red)</option>
            </select>
          </div>
          <span className="text-xs font-medium text-slate-600">Custom battle roster</span>
          {roster.map(function (entry) {
            return (
              <div key={entry.id} className="flex items-center gap-2 text-xs">
                <span className="font-medium flex-1 truncate">{entry.name}</span>
                <span className="text-slate-400">{UNIT_TYPES[entry.type].label}</span>
                <button data-army-unit={entry.id} onClick={function () { onAddUnit(entry); }} className={btn}>+ Add</button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function GenericCardPanel({ side = "own", onSideChange = function () {}, onAddUnit }) {
  return (
    <section data-generic-cards className={card + " flex flex-col gap-2"}>
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Generic cards</label>
      <div className="flex items-center gap-1.5">
        <label htmlFor="generic-side" className="text-xs text-slate-600">Side</label>
        <select
          id="generic-side"
          value={side}
          onChange={function (e) { onSideChange(e.target.value); }}
          className={inputCls}
        >
          <option value="own">Own (blue)</option>
          <option value="enemy">Enemy (red)</option>
        </select>
      </div>
      <div className="flex flex-col gap-1 border-t border-slate-200 pt-2">
        {GENERIC_CARDS.map(function (entry) {
          return (
            <div key={entry.id} className="flex items-center gap-2 text-xs">
              <Swatch type={entry.type} side={side} />
              <span className="font-medium flex-1 truncate">{entry.name}</span>
              <span className="text-slate-400">{ALL_UNIT_TYPES[entry.type].label}</span>
              <button
                data-generic-card={entry.id}
                onClick={function () { onAddUnit(entry); }}
                className={btn}
              >
                + Add
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function DoctrineLibrary({ onLoad, onExport, exporting = false }) {
  const doctrines = DOCTRINES;
  return (
    <section data-doctrine-library className={card + " flex flex-col gap-2"}>
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Doctrine library</label>
      <p className="text-[11px] leading-snug text-slate-500">Load an animated example or export it directly. Each doctrine presents its versions.</p>
      <div className="flex flex-col gap-2">
        {doctrines.map(function (entry) {
          return (
            <div key={entry.id} className="flex flex-col gap-1 border border-slate-200 rounded-md p-2">
              <span className="text-xs font-medium">{entry.name}</span>
              <span className="text-[11px] leading-snug text-slate-500">{entry.description}</span>
              {entry.versions.map(function (version) {
                return (
                  <div
                    key={version.id}
                    data-doctrine-version={version.id}
                    data-legacy={version.legacy ? "true" : "false"}
                    className="flex flex-col gap-1 border-t border-slate-100 pt-1"
                  >
                    <span className="text-[11px] font-medium text-slate-600">{version.label}: {version.name}</span>
                    <span className="text-[11px] leading-snug text-slate-500">{version.description}</span>
                    {version.legacy && (
                      <span data-legacy-marking className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                        Legacy version. This scenario is unchanged.
                      </span>
                    )}
                    <div className="flex gap-1.5">
                      <button
                        data-doctrine-load={version.id}
                        onClick={function () { onLoad(version); }}
                        className={btn}
                      >
                        Load doctrine
                      </button>
                      <button
                        data-doctrine-export={version.id}
                        onClick={function () { onExport(version); }}
                        disabled={exporting}
                        className={btnPrimary}
                      >
                        Export GIF
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function MapSelectionOptions({ game, customMapAvailable }) {
  return (
    <>
      {getMapsForGame(game.id).map(function (map) {
        return <option key={map.id} value={map.id}>{map.name}</option>;
      })}
      {customMapAvailable && <option value={CUSTOM_MAP_ID}>Custom map</option>}
    </>
  );
}

function TerrainNumberInput({ id, label, value, onChange }) {
  return (
    <label htmlFor={id} className="flex items-center gap-1 text-xs text-slate-600">
      {label}
      <input
        id={id}
        type="number"
        value={value}
        onChange={onChange}
        className={inputCls + " w-20"}
      />
    </label>
  );
}

export function MapAuthoringPanel({
  customMap,
  selectedShapeId,
  shapeKind,
  onShapeKindChange,
  onCreateMap,
  onAddShape,
  onSelectShape,
  onMoveShape,
  onResizeShape,
  onRestyleShape,
  onDeleteShape,
}) {
  const selectedShape = customMap
    ? customMap.shapes.find(function (shape) { return shape.id === selectedShapeId; }) || null
    : null;
  return (
    <section data-map-authoring className={card + " flex flex-col gap-2"}>
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Map authoring</label>
      <p className="text-[11px] leading-snug text-slate-500">
        Terrain is cosmetic and is saved with this scenario. Unit placement and playback are paused in this mode.
      </p>
      {!customMap && (
        <button onClick={onCreateMap} className={btnPrimary}>Create custom map</button>
      )}
      {customMap && (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <label htmlFor="terrain-kind" className="text-xs text-slate-600">New terrain</label>
            <select
              id="terrain-kind"
              value={shapeKind}
              onChange={function (e) { onShapeKindChange(e.target.value); }}
              className={inputCls}
            >
              {Object.keys(TERRAIN_TYPES).map(function (kind) {
                return <option key={kind} value={kind}>{TERRAIN_TYPES[kind].label}</option>;
              })}
            </select>
            <button onClick={onAddShape} className={btnPrimary}>+ Add terrain</button>
          </div>
          {customMap.shapes.length === 0 && (
            <p className="text-xs text-slate-400">No terrain shapes have been added.</p>
          )}
          <div className="flex flex-col gap-1">
            {customMap.shapes.map(function (shape, index) {
              return (
                <button
                  key={shape.id}
                  data-terrain-shape={shape.id}
                  onClick={function () { onSelectShape(shape.id); }}
                  className={
                    "rounded-md border px-2 py-1 text-left text-xs " +
                    (shape.id === selectedShapeId ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50")
                  }
                >
                  {index + 1}. {TERRAIN_TYPES[shape.kind].label}
                </button>
              );
            })}
          </div>
          {selectedShape && (
            <div data-selected-terrain className="flex flex-col gap-2 border-t border-slate-200 pt-2">
              <label htmlFor="terrain-style" className="text-xs font-medium text-slate-600">Selected terrain style</label>
              <select
                id="terrain-style"
                value={selectedShape.kind}
                onChange={function (e) { onRestyleShape(selectedShape.id, e.target.value); }}
                className={inputCls}
              >
                {Object.keys(TERRAIN_TYPES).map(function (kind) {
                  return <option key={kind} value={kind}>{TERRAIN_TYPES[kind].label}</option>;
                })}
              </select>
              <div className="flex flex-wrap gap-2">
                <TerrainNumberInput
                  id="terrain-x"
                  label="X"
                  value={selectedShape.x}
                  onChange={function (e) { onMoveShape(selectedShape.id, Number(e.target.value), selectedShape.y); }}
                />
                <TerrainNumberInput
                  id="terrain-y"
                  label="Y"
                  value={selectedShape.y}
                  onChange={function (e) { onMoveShape(selectedShape.id, selectedShape.x, Number(e.target.value)); }}
                />
                <TerrainNumberInput
                  id="terrain-width"
                  label="Width"
                  value={selectedShape.width}
                  onChange={function (e) { onResizeShape(selectedShape.id, Number(e.target.value), selectedShape.height); }}
                />
                <TerrainNumberInput
                  id="terrain-height"
                  label="Height"
                  value={selectedShape.height}
                  onChange={function (e) { onResizeShape(selectedShape.id, selectedShape.width, Number(e.target.value)); }}
                />
              </div>
              <button onClick={function () { onDeleteShape(selectedShape.id); }} className={btn + " self-start"}>
                Delete terrain
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function Animator({ game }) {
  const [scenario, setScenario] = useState(makeHammerAnvil);
  const [preset, setPreset] = useState("hammer");
  const [curPhase, setCurPhase] = useState(0);
  const [selected, setSelected] = useState(null);
  const [tool, setTool] = useState("select");
  const [arrowStyle, setArrowStyle] = useState("maneuver");
  const [playing, setPlaying] = useState(false);
  const [f, setF] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loopOn, setLoopOn] = useState(true);
  const [holdS, setHoldS] = useState(0.8);
  const [moveS, setMoveS] = useState(1.2);
  const [fps, setFps] = useState(12);
  const [gif, setGif] = useState(null);
  const [arrowDrag, setArrowDrag] = useState(null);
  const [newUnit, setNewUnit] = useState({ name: "", type: "infantry", side: "own" });
  const [mapSelection, dispatchMapSelection] = useReducer(mapSelectionReducer, initialMapSelection);
  const [armySelection, dispatchArmySelection] = useReducer(armySelectionReducer, initialArmySelection);
  const [armySide, setArmySide] = useState("own");
  const [genericSide, setGenericSide] = useState("own");
  const [mode, setMode] = useState("animate");
  const [terrainKind, setTerrainKind] = useState("water");
  const [selectedTerrainId, setSelectedTerrainId] = useState(null);
  const [interfaceState, dispatchInterface] = useReducer(interfaceReducer, initialInterfaceState);

  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const tRef = useRef(0);
  const fileRef = useRef(null);
  const idRef = useRef(1);

  const customMapAvailable = !!scenario.customMap;
  const mapId = mapIdForGame(mapSelection, game.id, customMapAvailable);
  const nPh = scenario.phases.length;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    drawScene(ctx, scenario, f, {
      editor: !playing && mode === "animate",
      selectedId: selected,
      preview: arrowDrag,
      curPhase: curPhase,
      gameId: game.id,
      mapId: mapId,
    });
  }, [scenario, f, playing, selected, arrowDrag, curPhase, game.id, mapId, mode]);

  useEffect(() => {
    if (!playing) return;
    const total = nPh * holdS + (nPh - 1) * moveS;
    let raf = 0;
    let last = performance.now();
    const tick = function (now) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let t = tRef.current + dt * speed;
      if (t >= total) {
        if (loopOn) {
          t = t % total;
        } else {
          tRef.current = total;
          setF(nPh - 1);
          setPlaying(false);
          return;
        }
      }
      tRef.current = t;
      setF(mapTtoF(t, nPh, holdS, moveS));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return function () {
      cancelAnimationFrame(raf);
    };
  }, [playing, nPh, holdS, moveS, speed, loopOn]);

  const toCanvas = function (e) {
    const cv = canvasRef.current;
    const r = cv.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (W / r.width),
      y: (e.clientY - r.top) * (H / r.height),
    };
  };

  const hitUnit = function (x, y) {
    for (let i = scenario.units.length - 1; i >= 0; i--) {
      const u = scenario.units[i];
      const t = unitTypeFor(u.type);
      const p = unitPos(scenario, u.id, f);
      if (Math.abs(x - p.x) <= t.w / 2 + 4 && Math.abs(y - p.y) <= t.h / 2 + 4) return u;
    }
    return null;
  };

  const setUnitPos = function (unitId, phaseIdx, x, y) {
    const cx = Math.max(28, Math.min(W - 28, Math.round(x)));
    const cy = Math.max(26, Math.min(H - 26, Math.round(y)));
    setScenario(function (prev) {
      return {
        ...prev,
        phases: prev.phases.map(function (p, i) {
          if (i !== phaseIdx) return p;
          return { ...p, units: { ...p.units, [unitId]: { x: cx, y: cy } } };
        }),
      };
    });
  };

  const onPointerDown = function (e) {
    if (mode === "author") return;
    const pos = toCanvas(e);
    setPlaying(false);
    if (tool === "arrow") {
      setArrowDrag({ x1: pos.x, y1: pos.y, x2: pos.x, y2: pos.y });
      return;
    }
    const u = hitUnit(pos.x, pos.y);
    if (u) {
      const p = unitPos(scenario, u.id, f);
      setSelected(u.id);
      dragRef.current = { id: u.id, dx: pos.x - p.x, dy: pos.y - p.y };
    } else {
      setSelected(null);
    }
  };

  const onPointerMove = function (e) {
    if (mode === "author") return;
    if (arrowDrag) {
      const pos = toCanvas(e);
      setArrowDrag({ x1: arrowDrag.x1, y1: arrowDrag.y1, x2: pos.x, y2: pos.y });
      return;
    }
    if (dragRef.current) {
      const pos = toCanvas(e);
      setUnitPos(dragRef.current.id, curPhase, pos.x - dragRef.current.dx, pos.y - dragRef.current.dy);
    }
  };

  const onPointerUp = function (e) {
    if (mode === "author") return;
    if (arrowDrag) {
      const dx = arrowDrag.x2 - arrowDrag.x1;
      const dy = arrowDrag.y2 - arrowDrag.y1;
      if (dx * dx + dy * dy > 64) {
        const id = "xa" + idRef.current++;
        setScenario(function (prev) {
          return {
            ...prev,
            phases: prev.phases.map(function (p, i) {
              if (i !== curPhase) return p;
              return {
                ...p,
                arrows: [
                  ...p.arrows,
                  {
                    id: id,
                    x1: Math.round(arrowDrag.x1),
                    y1: Math.round(arrowDrag.y1),
                    x2: Math.round(arrowDrag.x2),
                    y2: Math.round(arrowDrag.y2),
                    style: arrowStyle,
                    bend: 0,
                    label: "",
                    fromUnit: null,
                    toUnit: null,
                  },
                ],
              };
            }),
          };
        });
      }
      setArrowDrag(null);
      return;
    }
    dragRef.current = null;
  };

  const updateArrow = function (arrowId, patch) {
    setScenario(function (prev) {
      return {
        ...prev,
        phases: prev.phases.map(function (p, i) {
          if (i !== curPhase) return p;
          return { ...p, arrows: p.arrows.map(function (a) {
            return a.id === arrowId ? { ...a, ...patch } : a;
          }) };
        }),
      };
    });
  };

  const deleteArrow = function (arrowId) {
    setScenario(function (prev) {
      return {
        ...prev,
        phases: prev.phases.map(function (p, i) {
          if (i !== curPhase) return p;
          return { ...p, arrows: p.arrows.filter(function (a) { return a.id !== arrowId; }) };
        }),
      };
    });
  };

  const appendUnit = function (name, type, side) {
    const id = "xu" + idRef.current++;
    setScenario(function (prev) {
      return appendUnitToScenario(prev, { id: id, name: name, type: type, side: side });
    });
  };

  const addUnit = function () {
    const type = newUnit.type;
    const t = UNIT_TYPES[type];
    const name = newUnit.name.trim() || t.label;
    const side = newUnit.side;
    appendUnit(name, type, side);
    setNewUnit({ name: "", type: type, side: side });
  };

  const addRosterUnit = function (entry, side) {
    const id = "xu" + idRef.current++;
    setScenario(function (prev) {
      return appendRosterUnitToScenario(prev, entry, id, side);
    });
    return id;
  };

  const addArmyUnit = function (entry) {
    addRosterUnit(entry, armySide);
  };

  const addGenericUnit = function (entry) {
    addRosterUnit(entry, genericSide);
  };

  const loadArmy = function (gameId) {
    dispatchArmySelection({ type: "load-army", gameId: gameId });
  };

  const selectCustomMap = function () {
    dispatchMapSelection({
      type: "load-map",
      gameId: game.id,
      mapId: CUSTOM_MAP_ID,
      customMapAvailable: true,
    });
  };

  const enterAuthorMode = function () {
    setPlaying(false);
    dispatchInterface({ type: "enter-author-mode" });
    setArrowDrag(null);
    dragRef.current = null;
    if (scenario.customMap) selectCustomMap();
    setMode("author");
  };

  const createMap = function () {
    setScenario(function (prev) { return createCustomMap(prev); });
    setSelectedTerrainId(null);
    selectCustomMap();
  };

  const addTerrain = function () {
    let id = "xt" + idRef.current++;
    while (scenario.customMap && scenario.customMap.shapes.some(function (shape) { return shape.id === id; })) {
      id = "xt" + idRef.current++;
    }
    setScenario(function (prev) {
      const withMap = createCustomMap(prev);
      const shape = defaultTerrainShape(id, terrainKind, withMap.customMap.shapes.length);
      return shape ? addTerrainShape(withMap, shape) : prev;
    });
    setSelectedTerrainId(id);
    selectCustomMap();
  };

  const moveTerrain = function (id, x, y) {
    setScenario(function (prev) { return moveTerrainShape(prev, id, x, y); });
  };

  const resizeTerrain = function (id, width, height) {
    setScenario(function (prev) { return resizeTerrainShape(prev, id, width, height); });
  };

  const restyleTerrain = function (id, kind) {
    setScenario(function (prev) { return restyleTerrainShape(prev, id, kind); });
  };

  const deleteTerrain = function (id) {
    setScenario(function (prev) { return deleteTerrainShape(prev, id); });
    if (selectedTerrainId === id) setSelectedTerrainId(null);
  };

  const deleteUnit = function (id) {
    setScenario(function (prev) {
      return {
        ...prev,
        units: prev.units.filter(function (u) { return u.id !== id; }),
        phases: prev.phases.map(function (p) {
          const units = {};
          Object.keys(p.units).forEach(function (k) {
            if (k !== id) units[k] = p.units[k];
          });
          return {
            ...p,
            units: units,
            arrows: p.arrows.map(function (a) {
              return {
                ...a,
                fromUnit: a.fromUnit === id ? null : a.fromUnit,
                toUnit: a.toUnit === id ? null : a.toUnit,
              };
            }),
          };
        }),
      };
    });
    if (selected === id) setSelected(null);
  };

  const addPhase = function () {
    setScenario(function (prev) {
      return { ...prev, phases: [...prev.phases, { name: "Phase " + (prev.phases.length + 1), units: {}, arrows: [] }] };
    });
  };

  const deletePhase = function (i) {
    if (nPh <= 1) return;
    setScenario(function (prev) {
      return { ...prev, phases: prev.phases.filter(function (p, j) { return j !== i; }) };
    });
    const ni = Math.min(curPhase, nPh - 2);
    setCurPhase(ni);
    setF(ni);
    setPlaying(false);
  };

  const renamePhase = function (i, name) {
    setScenario(function (prev) {
      return { ...prev, phases: prev.phases.map(function (p, j) { return j === i ? { ...p, name: name } : p; }) };
    });
  };

  const selectPhase = function (i) {
    setCurPhase(i);
    setPlaying(false);
    setF(i);
    tRef.current = fToT(i, nPh, holdS, moveS);
  };

  const applyPreset = function (key) {
    const make = presetFactory(key);
    if (!make) return;
    const sc = make();
    setScenario(sc);
    setSelectedTerrainId(null);
    setPreset(key);
    setCurPhase(0);
    setSelected(null);
    setF(0);
    setPlaying(false);
    tRef.current = 0;
  };

  const loadDoctrine = function (entry) {
    setScenario(function (prev) {
      return replaceScenarioWithDoctrine(prev, entry);
    });
    setSelectedTerrainId(null);
    setPreset("custom");
    setCurPhase(0);
    setSelected(null);
    setF(0);
    setPlaying(false);
    tRef.current = 0;
  };

  const scrub = function (v) {
    setPlaying(false);
    setF(v);
    tRef.current = fToT(v, nPh, holdS, moveS);
  };

  const onPlay = function () {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (f >= nPh - 1) {
      tRef.current = 0;
      setF(0);
    }
    setPlaying(true);
  };

  const exportGif = async function (sc) {
    if (gif) return;
    setPlaying(false);
    const exportMapId = mapIdForGame(mapSelection, game.id, !!sc.customMap);
    const framesF = buildFrameList(sc.phases.length, holdS, moveS, fps);
    const total = framesF.length;
    if (total < 1) return;
    if (total > 1200) {
      alert("Animation is too long for GIF export. Reduce the hold or move seconds, or the frame rate.");
      return;
    }
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const octx = off.getContext("2d", { willReadFrequently: true });
    const lut = buildNearestLut(PALETTE);
    const idxFrames = [];
    for (let i = 0; i < total; i++) {
      drawScene(octx, sc, framesF[i], { editor: false, gameId: game.id, mapId: exportMapId });
      const img = octx.getImageData(0, 0, W, H);
      idxFrames.push(rgbaToIndices(img.data, lut));
      setGif({ stage: "render", done: i + 1, total: total });
      if (i % 4 === 3) await new Promise(function (r) { setTimeout(r, 0); });
    }
    setGif({ stage: "encode", done: total, total: total });
    await new Promise(function (r) { setTimeout(r, 0); });
    const delayMs = Math.round(1000 / fps);
    const bytes = encodeGifFrames({
      width: W,
      height: H,
      palette: PALETTE,
      delaysMs: framesF.map(function () { return delayMs; }),
      frameIndices: idxFrames,
      loop: 0,
    });
    const blob = new Blob([bytes], { type: "image/gif" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (sc.title || "tactic").replace(/[^a-z0-9\-_]+/gi, "_") + ".gif";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    setGif(null);
  };

  const exportDoctrine = function (entry) {
    return exportDoctrineScenario(entry, exportGif);
  };

  const exportPng = function () {
    setPlaying(false);
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const octx = off.getContext("2d");
    drawScene(octx, scenario, f, { editor: false, gameId: game.id, mapId: mapId });
    const a = document.createElement("a");
    a.href = off.toDataURL("image/png");
    a.download = (scenario.title || "tactic").replace(/[^a-z0-9\-_]+/gi, "_") + ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const saveJson = function () {
    const blob = new Blob([serializeScenario(scenario)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (scenario.title || "scenario").replace(/[^a-z0-9\-_]+/gi, "_") + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  };

  const loadJsonFile = async function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const sc = parseScenario(await file.text());
      setScenario(sc);
      setSelectedTerrainId(null);
      setPreset("custom");
      setCurPhase(0);
      setSelected(null);
      setF(0);
      setPlaying(false);
      tRef.current = 0;
      if (sc.customMap) {
        selectCustomMap();
      } else if (mapId === CUSTOM_MAP_ID) {
        dispatchMapSelection({ type: "load-map", gameId: game.id, mapId: "parchment" });
      }
    } catch (err) {
      alert("Could not load the file: not a valid tactic scenario JSON.");
    }
    e.target.value = "";
  };

  const phase = scenario.phases[curPhase] || scenario.phases[0];
  const unitOptions = scenario.units.map(function (u) {
    return React.createElement("option", { key: u.id, value: u.id }, u.name);
  });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight">Tactic Animator</h1>
        <span className="text-xs text-slate-500 hidden sm:inline">Battle maneuvers as animated, exportable diagrams</span>
        <div className="flex items-center gap-1.5">
          <label htmlFor="battle-map" className="text-xs font-medium text-slate-600">Map</label>
          <select
            id="battle-map"
            value={mapId}
            onChange={function (e) {
              dispatchMapSelection({
                type: "load-map",
                gameId: game.id,
                mapId: e.target.value,
                customMapAvailable: customMapAvailable,
              });
            }}
            className={inputCls}
          >
            <MapSelectionOptions game={game} customMapAvailable={customMapAvailable} />
          </select>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select data-preset-selector value={preset} onChange={function (e) { applyPreset(e.target.value); }} className={inputCls}>
            <option value="hammer">Preset: Hammer and Anvil</option>
            <option value="double">Preset: Double Envelopment</option>
            <option value="blank">Preset: Blank canvas</option>
            {DOCTRINES.slice(2).map(function (entry) {
              return <option key={entry.id} value={entry.id}>Preset: {entry.name}</option>;
            })}
            {preset === "custom" && <option value="custom">Custom scenario</option>}
          </select>
          <button onClick={function () { exportGif(scenario); }} disabled={!!gif} className={btnPrimary}>Export GIF</button>
          <button onClick={exportPng} className={btn}>Export PNG</button>
          <button onClick={saveJson} className={btn}>Save JSON</button>
          <button onClick={function () { if (fileRef.current) fileRef.current.click(); }} className={btn}>Load JSON</button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={loadJsonFile} />
        </div>
      </header>

      {gif && (
        <div className="flex items-center gap-3 text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-lg px-3 py-2">
          <span className="font-medium">
            {gif.stage === "render" ? "Rendering frame " + gif.done + " / " + gif.total : "Encoding GIF..."}
          </span>
          <div className="flex-1 h-2 bg-blue-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 transition-all" style={{ width: Math.round((gif.done / gif.total) * 100) + "%" }} />
          </div>
        </div>
      )}

      <div
        data-map-workspace
        data-fullscreen-active={interfaceState.fullscreen ? "true" : "false"}
        className="flex flex-col lg:flex-row gap-4 items-start"
      >
        <div data-map-dominant className={card + " w-full lg:flex-1 min-w-0 flex flex-col gap-3"}>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="w-full rounded-lg border border-slate-300 touch-none select-none"
            style={{ cursor: mode === "animate" && tool === "arrow" ? "crosshair" : "default" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              data-mode="animate"
              onClick={function () { setMode("animate"); }}
              className={mode === "animate" ? btnPrimary : btn}
            >
              Animate
            </button>
            <button
              data-mode="author"
              onClick={enterAuthorMode}
              className={mode === "author" ? btnPrimary : btn}
            >
              Author map
            </button>
            <FullscreenButton
              fullscreen={interfaceState.fullscreen}
              disabled={mode === "author"}
              onToggle={function () { dispatchInterface({ type: "toggle-fullscreen" }); }}
            />
            <button onClick={onPlay} disabled={mode === "author"} className={btnPrimary + " w-20"}>{playing ? "Pause" : "Play"}</button>
            <input
              type="range"
              aria-label="Playback position"
              min={0}
              max={Math.max(0, nPh - 1)}
              step={0.005}
              value={f}
              onChange={function (e) { scrub(parseFloat(e.target.value)); }}
              disabled={mode === "author"}
              className="flex-1 min-w-[140px]"
            />
            <span className="text-xs font-medium text-slate-600 tabular-nums w-14 text-center">
              {nPh > 1 ? (Math.floor(f) + 1) + " / " + nPh : "1 / 1"}
            </span>
            <select value={speed} disabled={mode === "author"} onChange={function (e) { setSpeed(parseFloat(e.target.value)); }} className={inputCls}>
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
            </select>
            <label className="flex items-center gap-1 text-xs text-slate-600">
              <input type="checkbox" checked={loopOn} disabled={mode === "author"} onChange={function (e) { setLoopOn(e.target.checked); }} />
              Loop
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
            <label className="flex items-center gap-1">Hold s
              <input type="number" min={0.2} max={5} step={0.1} value={holdS}
                disabled={mode === "author"}
                onChange={function (e) { setHoldS(Math.max(0.2, parseFloat(e.target.value) || 0.8)); }}
                className={inputCls + " w-16"} />
            </label>
            <label className="flex items-center gap-1">Move s
              <input type="number" min={0.2} max={5} step={0.1} value={moveS}
                disabled={mode === "author"}
                onChange={function (e) { setMoveS(Math.max(0.2, parseFloat(e.target.value) || 1.2)); }}
                className={inputCls + " w-16"} />
            </label>
            <label className="flex items-center gap-1">GIF fps
              <input type="number" min={2} max={24} step={1} value={fps}
                disabled={mode === "author"}
                onChange={function (e) { setFps(Math.max(2, Math.min(24, parseInt(e.target.value) || 12))); }}
                className={inputCls + " w-16"} />
            </label>
            <div className="flex items-center gap-1 ml-auto">
              <button onClick={function () { setTool("select"); }} disabled={mode === "author"} className={tool === "select" ? btnPrimary : btn}>Select / move</button>
              <button onClick={function () { setTool("arrow"); }} disabled={mode === "author"} className={tool === "arrow" ? btnPrimary : btn}>Draw arrow</button>
              {mode === "animate" && tool === "arrow" && (
                <select value={arrowStyle} onChange={function (e) { setArrowStyle(e.target.value); }} className={inputCls}>
                  <option value="maneuver">Maneuver (dashed)</option>
                  <option value="charge">Charge (solid)</option>
                  <option value="enemy">Enemy move (red)</option>
                </select>
              )}
            </div>
          </div>

          {mode === "author" ? (
            <p data-authoring-help className="text-[11px] leading-snug text-slate-500">
              Use the Map authoring panel to create and edit terrain. The scenario, current phase, and playback position are preserved.
            </p>
          ) : (
            <p className="text-[11px] leading-snug text-slate-500">
              Drag a unit to set its position in the selected phase. Arrows drawn with the arrow tool belong to the
              selected phase and grow during the transition into it. Dots mark keyframes of the selected phase.
            </p>
          )}
        </div>

        <div className="w-full lg:w-72 xl:w-80 shrink-0 flex flex-col gap-4">
          {mode === "author" ? (
            <MapAuthoringPanel
              customMap={scenario.customMap || null}
              selectedShapeId={selectedTerrainId}
              shapeKind={terrainKind}
              onShapeKindChange={setTerrainKind}
              onCreateMap={createMap}
              onAddShape={addTerrain}
              onSelectShape={setSelectedTerrainId}
              onMoveShape={moveTerrain}
              onResizeShape={resizeTerrain}
              onRestyleShape={restyleTerrain}
              onDeleteShape={deleteTerrain}
            />
          ) : (
            <>
              <div data-panel-tabs role="tablist" aria-label="Animator panels" className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-white p-1">
                {PANEL_TABS.map(function (tab) {
                  const active = interfaceState.activePanel === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={"tab-" + tab.id}
                      type="button"
                      role="tab"
                      data-panel-tab={tab.id}
                      aria-selected={active}
                      aria-controls={"panel-" + tab.id}
                      onClick={function () { dispatchInterface({ type: "select-panel", panelId: tab.id }); }}
                      className={active ? btnPrimary : btn}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                id="panel-doctrines"
                data-panel="doctrines"
                role="tabpanel"
                aria-labelledby="tab-doctrines"
                hidden={interfaceState.activePanel !== "doctrines"}
                className={interfaceState.activePanel === "doctrines" ? "flex flex-col gap-4" : "hidden"}
              >
                <DoctrineLibrary
                  onLoad={loadDoctrine}
                  onExport={exportDoctrine}
                  exporting={!!gif}
                />
              </div>

              <div
                id="panel-forces"
                data-panel="forces"
                role="tabpanel"
                aria-labelledby="tab-forces"
                hidden={interfaceState.activePanel !== "forces"}
                className={interfaceState.activePanel === "forces" ? "flex flex-col gap-4" : "hidden"}
              >
                <ArmyPanel
                  game={game}
                  selection={armySelection}
                  onLoad={loadArmy}
                  onAddUnit={addArmyUnit}
                  side={armySide}
                  onSideChange={setArmySide}
                />

                <GenericCardPanel
                  side={genericSide}
                  onSideChange={setGenericSide}
                  onAddUnit={addGenericUnit}
                />
              </div>

              <div
                id="panel-scenario"
                data-panel="scenario"
                role="tabpanel"
                aria-labelledby="tab-scenario"
                hidden={interfaceState.activePanel !== "scenario"}
                className={interfaceState.activePanel === "scenario" ? "flex flex-col gap-4" : "hidden"}
              >
                <div className={card + " flex flex-col gap-2"}>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</label>
                  <input
                    value={scenario.title}
                    onChange={function (e) { setScenario(function (prev) { return { ...prev, title: e.target.value }; }); }}
                    className={inputCls}
                  />
                </div>

                <div className={card + " flex flex-col gap-2"}>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Phases</label>
                    <div className="flex gap-1">
                      <button onClick={addPhase} className={btn}>+ Phase</button>
                      <button onClick={function () { deletePhase(curPhase); }} disabled={nPh <= 1} className={btn}>Delete</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scenario.phases.map(function (p, i) {
                return (
                  <button
                    key={i}
                    onClick={function () { selectPhase(i); }}
                    className={
                      "px-2.5 py-1.5 text-xs rounded-lg border transition text-left " +
                      (i === curPhase
                        ? "bg-blue-600 text-white border-blue-600 font-semibold"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50")
                    }
                  >
                    {i + 1}. {p.name}
                  </button>
                );
              })}
            </div>
            <input
              value={phase.name}
              onChange={function (e) { renamePhase(curPhase, e.target.value); }}
              className={inputCls}
            />
          </div>

          <div className={card + " flex flex-col gap-2"}>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Units</label>
            <div className="flex flex-col gap-1">
              {scenario.units.map(function (u) {
                return (
                  <div
                    key={u.id}
                    className={
                      "flex items-center gap-2 px-2 py-1 rounded-md border text-xs cursor-pointer " +
                      (selected === u.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50")
                    }
                    onClick={function () { setSelected(u.id); setTool("select"); }}
                  >
                    <Swatch type={u.type} side={u.side} />
                    <span className="font-medium flex-1 truncate">{u.name}</span>
                    <span className="text-slate-400">{unitTypeFor(u.type).label}</span>
                    <button
                      onClick={function (e) { e.stopPropagation(); deleteUnit(u.id); }}
                      className="text-slate-400 hover:text-red-600 font-bold px-1"
                    >
                      x
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1.5 items-center border-t border-slate-200 pt-2">
              <input
                placeholder="Name"
                value={newUnit.name}
                onChange={function (e) { setNewUnit({ ...newUnit, name: e.target.value }); }}
                className={inputCls + " w-20"}
              />
              <select value={newUnit.type} onChange={function (e) { setNewUnit({ ...newUnit, type: e.target.value }); }} className={inputCls}>
                {Object.keys(UNIT_TYPES).map(function (k) {
                  return React.createElement("option", { key: k, value: k }, UNIT_TYPES[k].label);
                })}
              </select>
              <select value={newUnit.side} onChange={function (e) { setNewUnit({ ...newUnit, side: e.target.value }); }} className={inputCls}>
                <option value="own">Own (blue)</option>
                <option value="enemy">Enemy (red)</option>
              </select>
              <button onClick={addUnit} className={btnPrimary}>+ Add unit</button>
            </div>
          </div>

          <div className={card + " flex flex-col gap-2"}>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Arrows in phase {curPhase + 1}
            </label>
            {phase.arrows.length === 0 && (
              <p className="text-xs text-slate-400">No arrows in this phase. Use the Draw arrow tool on the canvas.</p>
            )}
            <div className="flex flex-col gap-2">
              {phase.arrows.map(function (a) {
                return (
                  <div key={a.id} className="flex flex-col gap-1 border border-slate-200 rounded-md p-2">
                    <div className="flex items-center gap-1.5">
                      <select value={a.style} onChange={function (e) { updateArrow(a.id, { style: e.target.value }); }} className={inputCls + " flex-1"}>
                        <option value="maneuver">Maneuver (dashed)</option>
                        <option value="charge">Charge (solid)</option>
                        <option value="enemy">Enemy move (red)</option>
                      </select>
                      <input
                        placeholder="#"
                        maxLength={2}
                        value={a.label}
                        onChange={function (e) { updateArrow(a.id, { label: e.target.value }); }}
                        className={inputCls + " w-10 text-center"}
                      />
                      <button onClick={function () { deleteArrow(a.id); }} className="text-slate-400 hover:text-red-600 font-bold px-1">x</button>
                    </div>
                    <label className="flex items-center gap-2 text-[11px] text-slate-500">
                      Bend
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={a.bend || 0}
                        onChange={function (e) { updateArrow(a.id, { bend: parseFloat(e.target.value) }); }}
                        className="flex-1"
                      />
                      <span className="w-8 text-right tabular-nums">{Math.round((a.bend || 0) * 100)}%</span>
                    </label>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <select
                        value={a.fromUnit || ""}
                        onChange={function (e) { updateArrow(a.id, { fromUnit: e.target.value || null }); }}
                        className={inputCls + " flex-1"}
                      >
                        <option value="">Start: fixed point</option>
                        {unitOptions}
                      </select>
                      <select
                        value={a.toUnit || ""}
                        onChange={function (e) { updateArrow(a.id, { toUnit: e.target.value || null }); }}
                        className={inputCls + " flex-1"}
                      >
                        <option value="">End: fixed point</option>
                        {unitOptions}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={card + " flex flex-col gap-2"}>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Legend</label>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-slate-600">
              {Object.keys(UNIT_TYPES).map(function (k) {
                return (
                  <div key={k} className="flex items-center gap-2">
                    <Swatch type={k} side="own" />
                    <Swatch type={k} side="enemy" />
                    <span>{UNIT_TYPES[k].label}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-col gap-1 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <svg width="30" height="10"><line x1="1" y1="5" x2="29" y2="5" stroke="#1e40af" strokeWidth="3.5" /></svg>
                <span>Charge</span>
                <svg width="30" height="10"><line x1="1" y1="5" x2="29" y2="5" stroke="#2563eb" strokeWidth="3" strokeDasharray="6 4" /></svg>
                <span>Maneuver</span>
                <svg width="30" height="10"><line x1="1" y1="5" x2="29" y2="5" stroke="#b91c1c" strokeWidth="3" strokeDasharray="6 4" /></svg>
                <span>Enemy</span>
              </div>
            </div>
          </div>
              </div>
            </>
          )}
        </div>
      </div>
      {interfaceState.fullscreen && (
        <FullscreenMap
          scenario={scenario}
          f={f}
          playing={playing}
          nPh={nPh}
          speed={speed}
          loopOn={loopOn}
          gameId={game.id}
          mapId={mapId}
          onPlay={onPlay}
          onScrub={scrub}
          onSpeedChange={setSpeed}
          onLoopChange={setLoopOn}
          onExit={function () { dispatchInterface({ type: "toggle-fullscreen" }); }}
        />
      )}
    </div>
  );
}

export default function App() {
  return <Animator game={SINGLE_GAME} />;
}
