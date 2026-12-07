import React from 'react';
import {
  AuditEntry,
  BadgeVerificationResult,
  DlpIncident,
  EventSeverity,
  LoopPhase,
  MemoryFrame,
  ModuleId,
  ModuleState,
  RuntimeSnapshot,
  SAMPLE_SIGNAL_QUEUE,
  SIMULATION_DISCLAIMER,
} from '../runtime/ai23nRuntime';

const LOOP_PHASES: ReadonlyArray<{ phase: LoopPhase; step: string; module: string; desc: string }> = [
  { phase: 'PERCEPTION', step: '01', module: 'INPUT_GATE', desc: 'Validation syntaxique & blocage scripts' },
  { phase: 'MEMORY', step: '02', module: 'MEMORY_TRACE', desc: 'Inscription trame locale bornée' },
  { phase: 'REASONING', step: '03', module: 'REASONING_LOOP', desc: 'Évaluation déterministe par règles' },
  { phase: 'ACTION', step: '04', module: 'DLP_GUARD', desc: 'Filtrage flux & zéro exfiltration' },
  { phase: 'FEEDBACK', step: '05', module: 'CORE_ENGINE · AUDIT_LOG', desc: 'Clôture & journalisation chaînée' },
];

export function severityColorClass(severity: EventSeverity | string): string {
  switch (severity) {
    case 'PASS':
    case 'ACTIVE':
    case 'RUNNING':
    case 'ALLOW':
    case 'SIMULATION_VALIDE':
      return 'text-emerald-400';
    case 'WARN':
    case 'REDACTED':
    case 'EXPIRE':
      return 'text-amber-400';
    case 'BLOCK':
    case 'BLOCKED':
    case 'ERROR':
    case 'ALERT':
    case 'HALTED':
    case 'QUARANTINE':
    case 'INVALIDE':
    case 'REVOQUE':
      return 'text-rose-400';
    default:
      return 'text-slate-300';
  }
}

export function LoopPipelineCard({ snapshot }: { snapshot: RuntimeSnapshot }) {
  return (
    <section className="rounded-lg border border-slate-800 bg-[#111A2E] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-100">Boucle d’exécution traçable</h2>
        <span className="font-mono text-xs text-slate-400 tabular-nums">
          Phase active : <strong className="text-sky-400">{snapshot.currentPhase}</strong>
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-5">
        {LOOP_PHASES.map((item) => {
          const active = snapshot.currentPhase === item.phase;
          return (
            <div
              key={item.phase}
              className={`rounded-md border p-3 transition-colors duration-150 ${
                active
                  ? 'border-sky-500/80 bg-sky-950/35'
                  : 'border-slate-800 bg-[#0B1120]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">{item.step}</span>
                <span className="font-mono text-[11px] text-slate-400 truncate">{item.module}</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-100">{item.phase}</div>
              <div className="mt-1 text-xs text-slate-400">{item.desc}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ModulesGrid({ modules }: { modules: Record<ModuleId, ModuleState> }) {
  const ordered = Object.values(modules);
  return (
    <section className="rounded-lg border border-slate-800 bg-[#111A2E] p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-100">État des modules</h2>
        <span className="font-mono text-xs text-slate-400 tabular-nums">
          {ordered.length} / {ordered.length} scellés localement
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ordered.map((mod) => (
          <div
            key={mod.id}
            className="flex flex-col justify-between rounded-md border border-slate-800 bg-[#0B1120] p-3.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-slate-100">{mod.label}</span>
                <span className={`font-mono text-[11px] font-semibold ${severityColorClass(mod.health)}`}>
                  {mod.health}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{mod.role}</p>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2 font-mono text-[11px] text-slate-400 tabular-nums">
              <span>Ops : {mod.operations}</span>
              <span className="truncate text-right text-slate-500" title={mod.lastNote}>
                {mod.lastNote}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function InputGateWorkbench({
  onSubmitPayload,
  onSimulateTamper,
  onRestoreSeal,
  onRunSample,
  tamperDetected,
}: {
  onSubmitPayload: (payload: string) => void;
  onSimulateTamper: () => void;
  onRestoreSeal: () => void;
  onRunSample: () => void;
  tamperDetected: boolean;
}) {
  const [payload, setPayload] = React.useState(SAMPLE_SIGNAL_QUEUE[0].payload);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitPayload(payload);
  };

  return (
    <section className="rounded-lg border border-slate-800 bg-[#111A2E] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-100">Contrôle des entrées (INPUT_GATE)</h2>
        <div className="flex items-center gap-2">
          {tamperDetected ? (
            <button
              type="button"
              onClick={onRestoreSeal}
              className="rounded-md border border-emerald-500/60 bg-emerald-950/60 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors hover:bg-emerald-900/70 whitespace-nowrap shrink-0"
            >
              Restaurer scellement
            </button>
          ) : (
            <button
              type="button"
              onClick={onSimulateTamper}
              className="rounded-md border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-amber-500/60 hover:text-amber-200 whitespace-nowrap shrink-0"
            >
              Tester détection altération
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          rows={3}
          maxLength={600}
          aria-label="Signal d'entrée pour INPUT_GATE"
          placeholder="Saisir un signal local à soumettre à la boucle PERCEPTION → FEEDBACK..."
          className="w-full rounded-md border border-slate-700 bg-[#0B1120] p-3 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="rounded-md border border-sky-500/70 bg-sky-950/70 px-4 py-2 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-900/80 whitespace-nowrap shrink-0"
          >
            Soumettre à INPUT_GATE
          </button>
          <button
            type="button"
            onClick={onRunSample}
            className="rounded-md border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
          >
            Exécuter 1 cycle automatique
          </button>
        </div>
      </form>

      <div className="mt-4 border-t border-slate-800 pt-3">
        <div className="mb-2 text-xs text-slate-400">Scénarios de test de sécurité locale :</div>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_SIGNAL_QUEUE.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setPayload(item.payload);
                onSubmitPayload(item.payload);
              }}
              className="rounded border border-slate-800 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BadgeVerifyPanel({
  presets,
  lastResult,
  onVerify,
}: {
  presets: Array<{ id: string; label: string }>;
  lastResult: BadgeVerificationResult | null;
  onVerify: (badgeId: string) => void;
}) {
  const [badgeId, setBadgeId] = React.useState('Z9-CERT-2026-ALPHA-01');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onVerify(badgeId);
  };

  return (
    <section className="rounded-lg border border-slate-800 bg-[#111A2E] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-100">Vérification de badge (BADGE_VERIFY)</h2>
        <span className="font-mono text-xs text-amber-400">SIMULATION LOCALE</span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={badgeId}
          onChange={(e) => setBadgeId(e.target.value)}
          aria-label="Identifiant du badge à vérifier"
          placeholder="Z9-CERT-2026-ALPHA-01"
          className="min-w-0 flex-1 rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md border border-sky-500/70 bg-sky-950/70 px-4 py-2 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-900/80 whitespace-nowrap shrink-0"
        >
          Vérifier
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setBadgeId(p.id);
              onVerify(p.id);
            }}
            className="rounded border border-slate-800 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100 whitespace-nowrap shrink-0"
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setBadgeId('BADGE-INCONNU-99');
            onVerify('BADGE-INCONNU-99');
          }}
          className="rounded border border-slate-800 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100 whitespace-nowrap shrink-0"
        >
          Badge inconnu
        </button>
      </div>

      <div className="mt-4 rounded-md border border-slate-800 bg-[#0B1120] p-3.5 text-xs">
        {!lastResult ? (
          <p className="text-slate-400">
            Aucune vérification exécutée. Sélectionnez un identifiant de test ou saisissez un format <span className="font-mono text-slate-300">Z9-CERT-AAAA-CODE-NN</span>.
          </p>
        ) : (
          <dl className="divide-y divide-slate-800/80 font-mono">
            <div className="flex justify-between gap-4 py-1.5">
              <dt className="text-slate-400">Identifiant</dt>
              <dd className="text-slate-100">{lastResult.badgeId}</dd>
            </div>
            <div className="flex justify-between gap-4 py-1.5">
              <dt className="text-slate-400">Verdict simulé</dt>
              <dd className={`font-semibold ${severityColorClass(lastResult.overallStatus)}`}>
                {lastResult.overallStatus}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-1.5">
              <dt className="text-slate-400">Syntaxe / Expiration</dt>
              <dd className="text-slate-200">
                {lastResult.validSyntax ? 'Conforme' : 'Non conforme'} · {lastResult.expiresAt}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-1.5">
              <dt className="text-slate-400">Espace / Rôle</dt>
              <dd className="text-slate-200 text-right">
                {lastResult.issuerNamespace} · {lastResult.roleClaim}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-1.5">
              <dt className="text-slate-400">Empreinte SHA-256</dt>
              <dd className="text-slate-300 truncate max-w-[240px]" title={lastResult.computedDigest}>
                {lastResult.computedDigest}
              </dd>
            </div>
            <div className="pt-2 text-[11px] font-sans text-amber-300/90">
              {SIMULATION_DISCLAIMER}
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}

export function AuditConsoleTable({
  entries,
  memoryFrames,
  limit,
}: {
  entries: AuditEntry[];
  memoryFrames?: MemoryFrame[];
  limit?: number;
}) {
  const [severityFilter, setSeverityFilter] = React.useState<'ALL' | EventSeverity>('ALL');
  const [search, setSearch] = React.useState('');

  const filtered = entries
    .filter((entry) => severityFilter === 'ALL' || entry.severity === severityFilter)
    .filter((entry) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        entry.message.toLowerCase().includes(q) ||
        entry.module.toLowerCase().includes(q) ||
        entry.phase.toLowerCase().includes(q)
      );
    });

  const displayed = limit ? filtered.slice(0, limit) : filtered;

  return (
    <section className="rounded-lg border border-slate-800 bg-[#111A2E] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Console d’événements (AUDIT_LOG)</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Traçabilité horodatée chaînée par empreinte SHA-256 locale ({entries.length} événement{entries.length > 1 ? 's' : ''})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer module ou message..."
            aria-label="Filtrer les événements"
            className="w-48 rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | EventSeverity)}
            aria-label="Filtrer par sévérité"
            className="rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="ALL">Toutes sévérités</option>
            <option value="PASS">PASS</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="BLOCK">BLOCK</option>
            <option value="ERROR">ERROR</option>
          </select>
        </div>
      </div>

      <div className="max-h-80 overflow-auto rounded-md border border-slate-800 bg-[#0B1120]">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 bg-[#16223B] text-slate-300">
            <tr>
              <th className="px-3 py-2 font-medium whitespace-nowrap">#</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Horodatage ISO</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap text-right">Cycle</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Phase</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Module</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Niveau</th>
              <th className="px-3 py-2 font-medium">Événement</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Hachage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 font-mono">
            {displayed.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-6 text-center font-sans text-slate-400">
                  Aucun événement ne correspond aux filtres sélectionnés.
                </td>
              </tr>
            ) : (
              displayed.map((entry) => (
                <tr key={entry.seq} className="hover:bg-slate-800/40">
                  <td className="px-3 py-2 text-slate-400 tabular-nums whitespace-nowrap">#{entry.seq}</td>
                  <td className="px-3 py-2 text-slate-400 tabular-nums whitespace-nowrap">
                    {entry.timestamp.replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-300 tabular-nums">{entry.cycle}</td>
                  <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{entry.phase}</td>
                  <td className="px-3 py-2 text-slate-200 whitespace-nowrap">{entry.module}</td>
                  <td className={`px-3 py-2 font-semibold whitespace-nowrap ${severityColorClass(entry.severity)}`}>
                    {entry.severity}
                  </td>
                  <td className="px-3 py-2 font-sans text-slate-200">{entry.message}</td>
                  <td className="px-3 py-2 text-slate-500 whitespace-nowrap" title={entry.entryHash}>
                    {entry.entryHash.slice(0, 10)}…
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {memoryFrames && memoryFrames.length > 0 && (
        <div className="mt-4 border-t border-slate-800 pt-4">
          <h3 className="mb-2 text-xs font-semibold text-slate-300">
            Trames mémoire récentes (MEMORY_TRACE · {memoryFrames.length})
          </h3>
          <div className="max-h-48 overflow-auto rounded-md border border-slate-800 bg-[#0B1120]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-[#16223B] text-slate-300">
                <tr>
                  <th className="px-3 py-2 font-medium text-right">Cycle</th>
                  <th className="px-3 py-2 font-medium">Intention</th>
                  <th className="px-3 py-2 font-medium">Sortie action</th>
                  <th className="px-3 py-2 font-medium">Empreinte trame</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {memoryFrames.slice(0, 10).map((f) => (
                  <tr key={`${f.cycle}-${f.integrityHash}`} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2 text-right text-slate-300 tabular-nums">#{f.cycle}</td>
                    <td className="px-3 py-2 text-sky-300 whitespace-nowrap">{f.intent}</td>
                    <td className="px-3 py-2 font-sans text-slate-200">{f.actionOutcome}</td>
                    <td className="px-3 py-2 text-slate-500">{f.integrityHash.slice(0, 12)}…</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export function DlpVerdictStatsCard({
  incidents,
  activeVerdict,
  onSelectVerdict,
}: {
  incidents: DlpIncident[];
  activeVerdict?: 'ALL' | 'ALLOW' | 'REDACTED' | 'BLOCKED';
  onSelectVerdict?: (verdict: 'ALL' | 'ALLOW' | 'REDACTED' | 'BLOCKED') => void;
}) {
  const [hoveredKey, setHoveredKey] = React.useState<'ALLOW' | 'MASK' | 'BLOCK' | null>(null);

  const allowCount = incidents.filter((i) => i.verdict === 'ALLOW').length;
  const maskCount = incidents.filter((i) => i.verdict === 'REDACTED').length;
  const blockCount = incidents.filter((i) => i.verdict === 'BLOCKED').length;
  const total = incidents.length;

  const segments: ReadonlyArray<{
    key: 'ALLOW' | 'MASK' | 'BLOCK';
    verdictValue: 'ALLOW' | 'REDACTED' | 'BLOCKED';
    label: string;
    count: number;
    color: string;
    textClass: string;
  }> = [
    {
      key: 'ALLOW',
      verdictValue: 'ALLOW',
      label: 'ALLOW',
      count: allowCount,
      color: '#10B981',
      textClass: 'text-emerald-400',
    },
    {
      key: 'MASK',
      verdictValue: 'REDACTED',
      label: 'MASK',
      count: maskCount,
      color: '#F59E0B',
      textClass: 'text-amber-400',
    },
    {
      key: 'BLOCK',
      verdictValue: 'BLOCKED',
      label: 'BLOCK',
      count: blockCount,
      color: '#EF4444',
      textClass: 'text-rose-400',
    },
  ];

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <section
      aria-label="Statistiques des verdicts DLP de la session"
      className="rounded-lg border border-slate-800 bg-[#111A2E] p-4 max-w-xl"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Répartition des verdicts (session)</h2>
          <p className="text-xs text-slate-400">Synthèse locale DLP_GUARD</p>
        </div>
        <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
          {total} inspection{total > 1 ? 's' : ''}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="relative h-24 w-24 shrink-0">
          <svg
            viewBox="0 0 96 96"
            className="h-24 w-24 -rotate-90"
            role="img"
            aria-label={`Donut des verdicts DLP : ${allowCount} ALLOW, ${maskCount} MASK, ${blockCount} BLOCK`}
          >
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="#1E293B"
              strokeWidth="12"
            />
            {total > 0 &&
              segments.map((seg) => {
                if (seg.count === 0) return null;
                const fraction = seg.count / total;
                const arcLength = fraction * circumference;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += arcLength;
                const isDimmed = hoveredKey !== null && hoveredKey !== seg.key;

                return (
                  <circle
                    key={seg.key}
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="12"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    style={{
                      opacity: isDimmed ? 0.3 : 1,
                      transition: 'opacity 150ms ease',
                    }}
                  />
                );
              })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-base font-bold text-slate-100 tabular-nums leading-none">
              {total}
            </span>
            <span className="mt-0.5 text-[10px] text-slate-400">total</span>
          </div>
        </div>

        <div className="flex-1 min-w-0 divide-y divide-slate-800/80 rounded-md border border-slate-800 bg-[#0B1120]">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
            const isSelected = activeVerdict === seg.verdictValue;
            return (
              <button
                key={seg.key}
                type="button"
                onMouseEnter={() => setHoveredKey(seg.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(seg.key)}
                onBlur={() => setHoveredKey(null)}
                onClick={() => {
                  if (!onSelectVerdict) return;
                  onSelectVerdict(isSelected ? 'ALL' : seg.verdictValue);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors ${
                  isSelected ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
                } ${onSelectVerdict ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span className="flex items-center gap-2 font-mono font-semibold">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className={seg.textClass}>{seg.label}</span>
                </span>
                <span className="font-mono text-slate-300 tabular-nums whitespace-nowrap">
                  {seg.count} <span className="text-slate-500">({pct}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function DlpJournalTable({
  incidents,
  limit,
  verdictFilter: controlledVerdict,
  onVerdictFilterChange,
}: {
  incidents: DlpIncident[];
  limit?: number;
  verdictFilter?: 'ALL' | 'ALLOW' | 'REDACTED' | 'BLOCKED';
  onVerdictFilterChange?: (verdict: 'ALL' | 'ALLOW' | 'REDACTED' | 'BLOCKED') => void;
}) {
  const [internalVerdict, setInternalVerdict] = React.useState<'ALL' | 'ALLOW' | 'REDACTED' | 'BLOCKED'>('ALL');
  const verdictFilter = controlledVerdict ?? internalVerdict;
  const setVerdictFilter = onVerdictFilterChange ?? setInternalVerdict;

  const filtered = incidents.filter((i) => verdictFilter === 'ALL' || i.verdict === verdictFilter);
  const displayed = limit ? filtered.slice(0, limit) : filtered;

  return (
    <section className="rounded-lg border border-slate-800 bg-[#111A2E] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Journal DLP (DLP_GUARD)</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Contrôle des flux de données et prévention d’exfiltration ({incidents.length} inspection{incidents.length > 1 ? 's' : ''})
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#0B1120] p-1">
          {(['ALL', 'BLOCKED', 'REDACTED', 'ALLOW'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setVerdictFilter(v)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                verdictFilter === v
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {v === 'ALL' ? 'Tous' : v === 'REDACTED' ? 'MASK' : v === 'BLOCKED' ? 'BLOCK' : v}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-72 overflow-auto rounded-md border border-slate-800 bg-[#0B1120]">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 bg-[#16223B] text-slate-300">
            <tr>
              <th className="px-3 py-2 font-medium whitespace-nowrap">#</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Horodatage</th>
              <th className="px-3 py-2 font-medium text-right whitespace-nowrap">Cycle</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Règle</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Verdict</th>
              <th className="px-3 py-2 font-medium whitespace-nowrap">Sévérité</th>
              <th className="px-3 py-2 font-medium">Aperçu assaini</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 font-mono">
            {displayed.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center font-sans text-slate-400">
                  Aucune inspection DLP enregistrée. Démarrez le runtime ou soumettez un signal via INPUT_GATE.
                </td>
              </tr>
            ) : (
              displayed.map((inc) => (
                <tr key={inc.id} className="hover:bg-slate-800/40">
                  <td className="px-3 py-2 text-slate-400 tabular-nums whitespace-nowrap">#{inc.seq}</td>
                  <td className="px-3 py-2 text-slate-400 tabular-nums whitespace-nowrap">
                    {inc.timestamp.replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-300 tabular-nums">{inc.cycle}</td>
                  <td className="px-3 py-2 text-slate-200 whitespace-nowrap">{inc.ruleId}</td>
                  <td className={`px-3 py-2 font-semibold whitespace-nowrap ${severityColorClass(inc.verdict)}`}>
                    {inc.verdict === 'REDACTED' ? 'MASK' : inc.verdict === 'BLOCKED' ? 'BLOCK' : inc.verdict}
                  </td>
                  <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{inc.severity}</td>
                  <td className="px-3 py-2 text-slate-300">{inc.preview}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
