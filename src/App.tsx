/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Activity,
  Download,
  FileCode2,
  KeyRound,
  LayoutDashboard,
  Play,
  ShieldAlert,
  Square,
  Terminal,
} from 'lucide-react';
import {
  runtimeController,
  RuntimeSnapshot,
  SIMULATION_DISCLAIMER,
} from './runtime/ai23nRuntime';
import {
  AuditConsoleTable,
  BadgeVerifyPanel,
  DlpJournalTable,
  DlpVerdictStatsCard,
  InputGateWorkbench,
  LoopPipelineCard,
  ModulesGrid,
  severityColorClass,
} from './components/RuntimePanels';

type ActiveTab = 'overview' | 'console' | 'dlp' | 'badge' | 'standalone';

const NAV_ITEMS: ReadonlyArray<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'console', label: 'Console & Audit', icon: Terminal },
  { id: 'dlp', label: 'Journal DLP', icon: ShieldAlert },
  { id: 'badge', label: 'Vérification badge', icon: KeyRound },
  { id: 'standalone', label: 'Fichier BIN.HTML', icon: FileCode2 },
];

export default function App() {
  const [snapshot, setSnapshot] = React.useState<RuntimeSnapshot>(() => runtimeController.getSnapshot());
  const [activeTab, setActiveTab] = React.useState<ActiveTab>('overview');
  const [dlpVerdictFilter, setDlpVerdictFilter] = React.useState<'ALL' | 'ALLOW' | 'REDACTED' | 'BLOCKED'>('ALL');
  const [binSourcePreview, setBinSourcePreview] = React.useState<string | null>(null);
  const [binLoadError, setBinLoadError] = React.useState<string | null>(null);

  React.useEffect(() => {
    return runtimeController.subscribe(setSnapshot);
  }, []);

  React.useEffect(() => {
    if (snapshot.lifecycle !== 'RUNNING') return;
    const timer = window.setInterval(() => {
      runtimeController.runNextSampleCycle();
    }, 3200);
    return () => window.clearInterval(timer);
  }, [snapshot.lifecycle]);

  const handleExportLog = () => {
    const json = runtimeController.buildExportPayload();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AI23N-RUNTIME-LOG-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadBinHtml = () => {
    const link = document.createElement('a');
    link.href = '/BIN.HTML';
    link.download = 'BIN.HTML';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLoadBinPreview = async () => {
    try {
      setBinLoadError(null);
      const res = await window.fetch('/BIN.HTML', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`Statut HTTP ${res.status}`);
      }
      const text = await res.text();
      setBinSourcePreview(text);
    } catch (err) {
      setBinLoadError(err instanceof Error ? err.message : 'Impossible de lire /BIN.HTML');
    }
  };

  const dlpAlertCount = snapshot.dlpJournal.filter((d) => d.verdict !== 'ALLOW').length;
  const presetBadges = React.useMemo(() => runtimeController.getPresetBadgeIds(), []);

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col lg:flex-row">
      {/* Barre latérale fixe d'espace de travail */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0F172A] flex flex-col justify-between">
        <div>
          <div className="px-5 py-4 border-b border-slate-800">
            <div className="text-sm font-bold tracking-tight text-slate-100 whitespace-nowrap">
              AI23N-RUNTIME
            </div>
            <div className="mt-1 font-mono text-xs text-slate-400">
              Z-PUCE-V9-DLP-CLOCH
            </div>
          </div>

          <nav className="p-3 space-y-1" aria-label="Navigation du cockpit">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block border-t border-slate-800 p-4 text-xs text-slate-400 space-y-1.5 font-mono">
          <div className="flex justify-between">
            <span>MODE</span>
            <span className="text-slate-200">LOCAL / OFFLINE</span>
          </div>
          <div className="flex justify-between">
            <span>RÉSEAU</span>
            <span className="text-emerald-400">ISOLÉ</span>
          </div>
          <div className="flex justify-between">
            <span>INTÉGRITÉ</span>
            <span className={snapshot.integrity.tamperDetected ? 'text-rose-400' : 'text-emerald-400'}>
              {snapshot.integrity.tamperDetected ? 'ALTÉRÉE' : 'CONFORME'}
            </span>
          </div>
        </div>
      </aside>

      {/* Zone principale */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Barre supérieure à contrat strict */}
        <header className="border-b border-slate-800 bg-[#0F172A] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
            <Activity className="h-4 w-4 text-sky-400 shrink-0" />
            <span className="font-medium text-slate-200 truncate">
              AI23N-RUNTIME / Z-PUCE-V9-DLP-CLOCH
            </span>
            <span aria-hidden="true" className="text-slate-600">/</span>
            <span className={`font-mono font-semibold ${severityColorClass(snapshot.lifecycle)}`}>
              {snapshot.lifecycle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => runtimeController.start()}
              disabled={snapshot.lifecycle === 'RUNNING'}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/70 bg-emerald-950/70 px-3.5 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-900/80 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>START</span>
            </button>
            <button
              type="button"
              onClick={() => runtimeController.stop()}
              disabled={snapshot.lifecycle === 'STOPPED'}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/70 bg-rose-950/70 px-3.5 py-2 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-900/80 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Square className="h-3.5 w-3.5" />
              <span>STOP</span>
            </button>
            <button
              type="button"
              onClick={handleExportLog}
              className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/70 bg-sky-950/70 px-3.5 py-2 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-900/80 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>EXPORT LOG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBinHtml}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>Télécharger BIN.HTML</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* Avertissement expérimental permanent */}
          <div
            role="note"
            className="rounded-lg border border-amber-500/40 bg-amber-950/25 px-4 py-3 text-xs text-amber-200"
          >
            <strong className="font-semibold">MODE EXPÉRIMENTAL / LOCAL / OFFLINE :</strong>{' '}
            {SIMULATION_DISCLAIMER}
          </div>

          {/* État du runtime (bandeau de synthèse) */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg border border-slate-800 bg-[#111A2E] p-4">
              <div className="text-xs text-slate-400">État du runtime</div>
              <div className={`mt-1 font-mono text-xl font-bold ${severityColorClass(snapshot.lifecycle)}`}>
                {snapshot.lifecycle}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
                Démarrage : {snapshot.startedAt ? snapshot.startedAt.replace('T', ' ').slice(0, 19) : '--'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#111A2E] p-4">
              <div className="text-xs text-slate-400">Cycles exécutés</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-100 tabular-nums">
                {snapshot.cycleCount}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
                Dernier tick : {snapshot.lastTickAt ? snapshot.lastTickAt.replace('T', ' ').slice(0, 19) : '--'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#111A2E] p-4">
              <div className="text-xs text-slate-400">Vérification d’intégrité</div>
              <div
                className={`mt-1 font-mono text-xl font-bold ${
                  snapshot.integrity.tamperDetected ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {snapshot.integrity.tamperDetected ? 'ALTÉRATION' : 'CONFORME'}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-500 truncate" title={snapshot.integrity.currentDigest}>
                SHA-256 : {snapshot.integrity.currentDigest.slice(0, 18)}…
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#111A2E] p-4">
              <div className="text-xs text-slate-400">Contrôle DLP &amp; Audit</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-100 tabular-nums">
                {dlpAlertCount} blocage / masquage
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
                Audit local : {snapshot.auditLog.length} événement(s)
              </div>
            </div>
          </section>

          {activeTab === 'overview' && (
            <>
              <LoopPipelineCard snapshot={snapshot} />
              <ModulesGrid modules={snapshot.modules} />
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
                <InputGateWorkbench
                  onSubmitPayload={(text) => runtimeController.processInput(text, 'ENTREE_OPERATEUR')}
                  onSimulateTamper={() => runtimeController.simulateTamperTest()}
                  onRestoreSeal={() => runtimeController.restoreIntegritySeal()}
                  onRunSample={() => runtimeController.runNextSampleCycle()}
                  tamperDetected={snapshot.integrity.tamperDetected}
                />
                <BadgeVerifyPanel
                  presets={presetBadges}
                  lastResult={snapshot.lastBadgeResult}
                  onVerify={(id) => runtimeController.verifyBadge(id)}
                />
              </div>
              <AuditConsoleTable entries={snapshot.auditLog} limit={12} />
              <DlpJournalTable incidents={snapshot.dlpJournal} limit={8} />
            </>
          )}

          {activeTab === 'console' && (
            <AuditConsoleTable entries={snapshot.auditLog} memoryFrames={snapshot.memoryTrace} />
          )}

          {activeTab === 'dlp' && (
            <div className="space-y-5">
              <DlpVerdictStatsCard
                incidents={snapshot.dlpJournal}
                activeVerdict={dlpVerdictFilter}
                onSelectVerdict={setDlpVerdictFilter}
              />
              <DlpJournalTable
                incidents={snapshot.dlpJournal}
                verdictFilter={dlpVerdictFilter}
                onVerdictFilterChange={setDlpVerdictFilter}
              />
            </div>
          )}

          {activeTab === 'badge' && (
            <BadgeVerifyPanel
              presets={presetBadges}
              lastResult={snapshot.lastBadgeResult}
              onVerify={(id) => runtimeController.verifyBadge(id)}
            />
          )}

          {activeTab === 'standalone' && (
            <section className="rounded-lg border border-slate-800 bg-[#111A2E] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Livrable autonome mono-fichier : BIN.HTML
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Fichier HTML5 + CSS3 + JavaScript natif autonome, sans dépendance externe, exécutable localement hors ligne (<span className="font-mono text-slate-300">file://</span>).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadBinHtml}
                    className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/70 bg-sky-950/70 px-4 py-2 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-900/80 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Télécharger BIN.HTML</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadBinPreview}
                    className="rounded-md border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
                  >
                    Inspecter le code source
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded-md border border-slate-800 bg-[#0B1120] p-3">
                  <div className="font-semibold text-slate-200">Isolation stricte</div>
                  <p className="mt-1 text-slate-400">
                    CSP intégrée <span className="font-mono text-slate-300">connect-src &apos;none&apos;</span>, aucun appel fetch/XHR, aucune police ou bibliothèque distante.
                  </p>
                </div>
                <div className="rounded-md border border-slate-800 bg-[#0B1120] p-3">
                  <div className="font-semibold text-slate-200">8 modules natifs</div>
                  <p className="mt-1 text-slate-400">
                    CORE_ENGINE, INPUT_GATE, MEMORY_TRACE, REASONING_LOOP, DLP_GUARD, INTEGRITY_CHECK, BADGE_VERIFY et AUDIT_LOG commentés.
                  </p>
                </div>
                <div className="rounded-md border border-slate-800 bg-[#0B1120] p-3">
                  <div className="font-semibold text-slate-200">SHA-256 sans dépendance</div>
                  <p className="mt-1 text-slate-400">
                    Implémentation FIPS 180-4 en JavaScript pur fonctionnant même hors contexte HTTPS.
                  </p>
                </div>
              </div>

              {binLoadError && (
                <div className="rounded-md border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                  Erreur de lecture locale : {binLoadError}
                </div>
              )}

              {binSourcePreview !== null && (
                <pre className="max-h-[460px] overflow-auto rounded-md border border-slate-800 bg-[#0B1120] p-4 font-mono text-[11px] leading-relaxed text-slate-300">
                  {binSourcePreview}
                </pre>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
