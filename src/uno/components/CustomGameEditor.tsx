import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Play,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import { DEFAULT_CUSTOM_RULES } from '../modes';
import { getBgThemeClass } from '../cosmetics';
import {
  decodeShareCode,
  encodeShareCode,
  loadCustomModes,
  saveCustomModes,
} from '../storage';
import { CustomModePreset, PlayerProfile, RuleSet } from '../types';

interface CustomGameEditorProps {
  profile: PlayerProfile;
  onBack: () => void;
  onPlayCustom: (rules: RuleSet) => void;
  onCreateCustomLobby: (rules: RuleSet) => void;
}

export const CustomGameEditor: React.FC<CustomGameEditorProps> = ({
  profile,
  onBack,
  onPlayCustom,
  onCreateCustomLobby,
}) => {
  const [rules, setRules] = useState<RuleSet>({ ...DEFAULT_CUSTOM_RULES });
  const [presets, setPresets] = useState<CustomModePreset[]>(() => loadCustomModes());
  const [importCode, setImportCode] = useState('');
  const [shareCopied, setShareCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const updateDeck = <K extends keyof RuleSet['deckConfig']>(
    key: K,
    value: RuleSet['deckConfig'][K]
  ) => {
    setRules((r) => ({ ...r, deckConfig: { ...r.deckConfig, [key]: value } }));
  };

  const handleSavePreset = () => {
    const preset: CustomModePreset = {
      id: `custom_${Date.now()}`,
      name: rules.name || 'Custom UNO',
      createdAt: Date.now(),
      rules: { ...rules },
      shareCode: encodeShareCode(rules),
    };
    const next = [preset, ...presets];
    setPresets(next);
    saveCustomModes(next);
    setStatusMsg(`"${preset.name}" gespeichert!`);
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleDeletePreset = (id: string) => {
    const next = presets.filter((p) => p.id !== id);
    setPresets(next);
    saveCustomModes(next);
  };

  const handleCopyShareCode = () => {
    const code = encodeShareCode(rules);
    navigator.clipboard?.writeText(code).catch(() => {});
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleImport = () => {
    const decoded = decodeShareCode(importCode);
    if (!decoded) {
      setStatusMsg('Ungültiger Share-Code.');
      return;
    }
    setRules(decoded);
    setImportCode('');
    setStatusMsg(`"${decoded.name}" erfolgreich importiert!`);
    setTimeout(() => setStatusMsg(''), 2500);
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white p-4 sm:p-6 overflow-y-auto`}
    >
      <div className="max-w-6xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">Custom Game Editor</h1>
              <p className="text-xs sm:text-sm text-white/60">
                Baue deine eigene UNO-Variante, speichere sie und teile den Code mit Freunden.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleSavePreset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Speichern
            </button>
            <button
              onClick={() => onCreateCustomLobby(rules)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Lobby
            </button>
            <button
              onClick={() => onPlayCustom(rules)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Jetzt spielen
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-bold">
            {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Core Settings */}
          <div className="lg:col-span-2 space-y-5">
            <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 space-y-4">
              <h2 className="font-black text-lg">Basis-Einstellungen</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/60 mb-1">Modus-Name</label>
                  <input
                    type="text"
                    value={rules.name}
                    onChange={(e) => setRules({ ...rules, name: e.target.value })}
                    className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/60 mb-1">Gewinnbedingung</label>
                  <select
                    value={rules.winCondition}
                    onChange={(e) => setRules({ ...rules, winCondition: e.target.value as RuleSet['winCondition'] })}
                    className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm font-bold"
                  >
                    <option value="first_empty">Erster ohne Karten gewinnt</option>
                    <option value="last_standing">Letzter Überlebender gewinnt</option>
                    <option value="points_500">Punktewertung (500 Ziel)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <NumberField
                  label="Startkarten"
                  value={rules.startingCards}
                  min={2}
                  max={15}
                  onChange={(v) => setRules({ ...rules, startingCards: v })}
                />
                <NumberField
                  label="Max. Spieler"
                  value={rules.maxPlayers}
                  min={2}
                  max={6}
                  onChange={(v) => setRules({ ...rules, maxPlayers: v })}
                />
                <NumberField
                  label="Timer (Sek., 0=Aus)"
                  value={rules.turnTimerSeconds}
                  min={0}
                  max={60}
                  onChange={(v) => setRules({ ...rules, turnTimerSeconds: v })}
                />
                <NumberField
                  label="Eliminierung ab"
                  value={rules.eliminationLimit}
                  min={0}
                  max={40}
                  onChange={(v) => setRules({ ...rules, eliminationLimit: v })}
                />
              </div>
            </div>

            {/* Rule Toggles */}
            <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10">
              <h2 className="font-black text-lg mb-3">Sonderregeln</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Toggle label="Strafkarten stapeln (+2/+4)" checked={rules.stacking} onChange={(v) => setRules({ ...rules, stacking: v })} />
                <Toggle label="Alle Strafen beliebig stapeln" checked={rules.stackAnyPenalty} onChange={(v) => setRules({ ...rules, stackAnyPenalty: v })} />
                <Toggle label="+4 auf +2 erlauben" checked={rules.allowDraw4OnDraw2} onChange={(v) => setRules({ ...rules, allowDraw4OnDraw2: v })} />
                <Toggle label="7-0-Regel (Tausch/Rotation)" checked={rules.sevenZeroRule} onChange={(v) => setRules({ ...rules, sevenZeroRule: v })} />
                <Toggle label="Jump-In (dazwischenwerfen)" checked={rules.jumpIn} onChange={(v) => setRules({ ...rules, jumpIn: v })} />
                <Toggle label="Ziehen bis passend" checked={rules.drawUntilMatch} onChange={(v) => setRules({ ...rules, drawUntilMatch: v })} />
                <Toggle label="UNO Flip (Dunkle Seite)" checked={rules.flipEnabled} onChange={(v) => setRules({ ...rules, flipEnabled: v })} />
                <Toggle label="All-Wild Deck" checked={rules.allWildDeck} onChange={(v) => setRules({ ...rules, allWildDeck: v })} />
                <Toggle label="Team-Modus (A vs B)" checked={rules.teamsEnabled} onChange={(v) => setRules({ ...rules, teamsEnabled: v })} />
                <Toggle label="Zufällige Chaos-Ereignisse" checked={rules.chaosEvents} onChange={(v) => setRules({ ...rules, chaosEvents: v })} />
                <Toggle label="Challenge-Missionen" checked={rules.challengeMode} onChange={(v) => setRules({ ...rules, challengeMode: v })} />
                <Toggle label="Reverse kontert Strafen" checked={rules.reverseHeavy} onChange={(v) => setRules({ ...rules, reverseHeavy: v })} />
              </div>
            </div>

            {/* Deck Configuration */}
            <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10">
              <h2 className="font-black text-lg mb-3">Kartendeck anpassen</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <NumberField label="Skip / Farbe" value={rules.deckConfig.skipCount} min={0} max={6} onChange={(v) => updateDeck('skipCount', v)} />
                <NumberField label="Reverse / Farbe" value={rules.deckConfig.reverseCount} min={0} max={6} onChange={(v) => updateDeck('reverseCount', v)} />
                <NumberField label="+2 / Farbe" value={rules.deckConfig.draw2Count} min={0} max={6} onChange={(v) => updateDeck('draw2Count', v)} />
                <NumberField label="Flip / Farbe" value={rules.deckConfig.flipCount} min={0} max={4} onChange={(v) => updateDeck('flipCount', v)} />
                <NumberField label="Wild" value={rules.deckConfig.wildCount} min={0} max={16} onChange={(v) => updateDeck('wildCount', v)} />
                <NumberField label="Wild +4" value={rules.deckConfig.wild4Count} min={0} max={12} onChange={(v) => updateDeck('wild4Count', v)} />
                <NumberField label="Wild +6" value={rules.deckConfig.draw6Count} min={0} max={8} onChange={(v) => updateDeck('draw6Count', v)} />
                <NumberField label="Wild +10" value={rules.deckConfig.draw10Count} min={0} max={6} onChange={(v) => updateDeck('draw10Count', v)} />
                <NumberField label="Alles ab / Farbe" value={rules.deckConfig.discardAllCount} min={0} max={4} onChange={(v) => updateDeck('discardAllCount', v)} />
                <NumberField label="Handtausch" value={rules.deckConfig.swapHandsCount} min={0} max={8} onChange={(v) => updateDeck('swapHandsCount', v)} />
                <NumberField label="Wild Roulette" value={rules.deckConfig.wildRouletteCount} min={0} max={6} onChange={(v) => updateDeck('wildRouletteCount', v)} />
                <NumberField label="Chaos-Karten" value={rules.deckConfig.chaosEventCount} min={0} max={10} onChange={(v) => updateDeck('chaosEventCount', v)} />
              </div>
            </div>
          </div>

          {/* Right Col: Share & Saved Presets */}
          <div className="space-y-5">
            <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 space-y-3">
              <h2 className="font-black text-lg">Teilen & Importieren</h2>
              <button
                onClick={handleCopyShareCode}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400/40 text-violet-200 font-bold text-sm cursor-pointer"
              >
                {shareCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {shareCopied ? 'Code kopiert!' : 'Share-Code kopieren'}
              </button>
              <div className="pt-2 border-t border-white/10">
                <label className="block text-xs text-white/60 mb-1">Share-Code importieren</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={importCode}
                    onChange={(e) => setImportCode(e.target.value)}
                    placeholder="UNO-..."
                    className="flex-1 bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs"
                  />
                  <button
                    onClick={handleImport}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10">
              <h2 className="font-black text-lg mb-3">Gespeicherte Modi ({presets.length})</h2>
              {presets.length === 0 ? (
                <p className="text-xs text-white/50">Noch keine eigenen Modi gespeichert.</p>
              ) : (
                <div className="space-y-2">
                  {presets.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white/5 border border-white/10"
                    >
                      <button
                        onClick={() => setRules({ ...p.rules })}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="font-bold text-sm truncate">{p.name}</div>
                        <div className="text-[11px] text-white/55">
                          {p.rules.startingCards} Karten • Max {p.rules.maxPlayers}P
                        </div>
                      </button>
                      <button
                        onClick={() => handleDeletePreset(p.id)}
                        className="p-1.5 text-white/40 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] text-white/60 mb-1 truncate">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))}
        className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm font-bold"
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer transition ${
        checked
          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
          : 'bg-white/5 border-white/10 text-white/65 hover:bg-white/10'
      }`}
    >
      <span>{label}</span>
      <span
        className={`w-8 h-4.5 rounded-full p-0.5 transition flex items-center ${
          checked ? 'bg-emerald-400 justify-end' : 'bg-white/20 justify-start'
        }`}
      >
        <span className="w-3.5 h-3.5 rounded-full bg-slate-950 shadow" />
      </span>
    </button>
  );
}
