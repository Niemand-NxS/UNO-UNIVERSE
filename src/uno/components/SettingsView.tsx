import React from 'react';
import { ArrowLeft, RotateCcw, Volume2 } from 'lucide-react';
import { getBgThemeClass } from '../cosmetics';
import { AnimationSpeed, GameSettings, PlayerProfile } from '../types';
import { sound } from '../audio';

interface SettingsViewProps {
  profile: PlayerProfile;
  settings: GameSettings;
  onBack: () => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  settings,
  onBack,
  onUpdateSettings,
  onResetData,
}) => {
  const update = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-br ${getBgThemeClass(profile.equipped.bgTheme)} text-white p-4 sm:p-6 overflow-y-auto`}
    >
      <div className="max-w-2xl mx-auto pb-12">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black">Einstellungen</h1>
            <p className="text-xs sm:text-sm text-white/60">Audio, Animationen und Spielhilfen anpassen.</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Audio */}
          <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-lg flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-amber-400" />
                Audio
              </h2>
              <button
                onClick={() => update('sfxEnabled', !settings.sfxEnabled)}
                className={`px-3 py-1 rounded-full text-xs font-black cursor-pointer ${
                  settings.sfxEnabled ? 'bg-emerald-400 text-slate-950' : 'bg-white/10 text-white/60'
                }`}
              >
                {settings.sfxEnabled ? 'Sound An' : 'Sound Aus'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs text-white/70 mb-1">
                <span>Gesamtlautstärke</span>
                <span>{Math.round(settings.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.masterVolume}
                onChange={(e) => update('masterVolume', Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-white/70 mb-1">
                <span>Effekte (SFX)</span>
                <span>{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) => update('sfxVolume', Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <button
              onClick={() => sound.uno()}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              Test-Sound abspielen
            </button>
          </div>

          {/* Gameplay & Animation */}
          <div className="p-5 rounded-3xl bg-slate-900/75 border border-white/10 space-y-3">
            <h2 className="font-black text-lg mb-2">Spiel & Animationen</h2>

            <div>
              <div className="text-xs text-white/70 mb-2">Animations- & Bot-Geschwindigkeit</div>
              <div className="grid grid-cols-3 gap-2">
                {(['fast', 'normal', 'dramatic'] as AnimationSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    onClick={() => update('animationSpeed', spd)}
                    className={`py-2 rounded-xl text-xs font-black capitalize cursor-pointer transition ${
                      settings.animationSpeed === spd
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    {spd === 'fast' ? 'Schnell' : spd === 'normal' ? 'Normal' : 'Dramatisch'}
                  </button>
                ))}
              </div>
            </div>

            <SettingToggle
              label="Spielbare Karten hervorheben"
              checked={settings.showPlayableHints}
              onChange={(v) => update('showPlayableHints', v)}
            />
            <SettingToggle
              label="Eigene Hand automatisch sortieren"
              checked={settings.autoSortHand}
              onChange={(v) => update('autoSortHand', v)}
            />
            <SettingToggle
              label="Bestätigung beim Verlassen einer Partie"
              checked={settings.confirmLeave}
              onChange={(v) => update('confirmLeave', v)}
            />
            <SettingToggle
              label="Reduzierte Bewegungen"
              checked={settings.reduceMotion}
              onChange={(v) => update('reduceMotion', v)}
            />
          </div>

          {/* Danger Zone */}
          <div className="p-5 rounded-3xl bg-rose-950/30 border border-rose-500/25 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-rose-200 text-sm">Fortschritt zurücksetzen</div>
              <div className="text-xs text-white/60">Löscht Statistiken, Coins, Sammlung und gespeicherte Modi.</div>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Wirklich alle gespeicherten UNO UNIVERSE Daten löschen?')) {
                  onResetData();
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function SettingToggle({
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
      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold cursor-pointer"
    >
      <span>{label}</span>
      <span
        className={`w-9 h-5 rounded-full p-0.5 transition flex items-center ${
          checked ? 'bg-emerald-400 justify-end' : 'bg-white/20 justify-start'
        }`}
      >
        <span className="w-4 h-4 rounded-full bg-slate-950" />
      </span>
    </button>
  );
}
