import React, { useEffect, useRef, useState } from 'react';
import { Trophy, CheckCircle2, Lightbulb, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { CelestialBody } from '@/types/physics';
import { CHALLENGES } from '@/game/challenges';
import { sfx, setMuted } from '@/lib/sound';

const KEY = 'gravitylab-done';

export const ChallengePanel: React.FC<{ bodies: CelestialBody[] }> = ({ bodies }) => {
  const [done, setDone] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } });
  const [progress, setProgress] = useState(0);
  const [mute, setMute] = useState(false);
  const merges = useRef(0);
  const prevCount = useRef(0);
  const prevMass = useRef(0);
  const holdStart = useRef<number | null>(null);

  const active = CHALLENGES.find((c) => !done.includes(c.id));

  useEffect(() => {
    const mass = bodies.reduce((s, b) => s + b.mass, 0);
    // a merge keeps total mass but reduces count
    if (bodies.length < prevCount.current && Math.abs(mass - prevMass.current) < 1) { merges.current++; sfx.merge(); }
    prevCount.current = bodies.length; prevMass.current = mass;
    if (bodies.length === 0) merges.current = 0;

    if (!active) return;
    const ok = active.check(bodies, { merges: merges.current });
    const now = performance.now();
    if (!ok) { holdStart.current = null; if (progress !== 0) setProgress(0); return; }
    if (holdStart.current === null) holdStart.current = now;
    const p = active.hold === 0 ? 1 : Math.min(1, (now - holdStart.current) / 1000 / active.hold);
    if (Math.abs(p - progress) > 0.02 || p === 1) setProgress(p);
    if (p >= 1) {
      const next = [...done, active.id];
      setDone(next); localStorage.setItem(KEY, JSON.stringify(next));
      holdStart.current = null; setProgress(0); merges.current = 0; sfx.win();
      toast.success(`🏆 ${active.title} klart!`, { description: active.fact, duration: 7000 });
    }
  }, [bodies]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-orbitron font-semibold text-cosmic-orange flex items-center gap-2">
          <Trophy className="w-5 h-5" /> UPPDRAG
        </h2>
        <button aria-label="Ljud" onClick={() => { setMuted(!mute); setMute(!mute); }} className="text-muted-foreground hover:text-foreground">
          {mute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
      <div className="flex gap-1">
        {CHALLENGES.map((c) => (
          <div key={c.id} className={`h-2 flex-1 rounded-full ${done.includes(c.id) ? 'bg-cosmic-orange' : c === active ? 'bg-primary/50' : 'bg-muted'}`} />
        ))}
      </div>
      {active ? (
        <div className="space-y-3">
          <div>
            <p className="font-orbitron text-primary">{active.title}</p>
            <p className="text-sm">{active.goal}</p>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-cosmic-green transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="text-xs text-muted-foreground flex gap-2"><Lightbulb className="w-4 h-4 shrink-0 text-cosmic-orange" />{active.hint}</p>
        </div>
      ) : (
        <div className="text-center space-y-2">
          <p className="font-orbitron text-cosmic-orange">ALLA UPPDRAG KLARA! 🚀</p>
          <p className="text-xs text-muted-foreground">Du är en riktig astrofysiker.</p>
          <button className="text-xs underline text-primary" onClick={() => { setDone([]); localStorage.removeItem(KEY); }}>Börja om</button>
        </div>
      )}
      <ul className="space-y-1 pt-2 border-t border-border/30">
        {CHALLENGES.map((c) => (
          <li key={c.id} className={`text-xs flex items-center gap-2 ${done.includes(c.id) ? 'text-cosmic-green' : 'text-muted-foreground'}`}>
            <CheckCircle2 className={`w-3 h-3 ${done.includes(c.id) ? '' : 'opacity-30'}`} />{c.title}
          </li>
        ))}
      </ul>
    </div>
  );
};
