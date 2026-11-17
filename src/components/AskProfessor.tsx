import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { supabase } from '@/integrations/supabase/client';
import { CelestialBody } from '@/types/physics';

const EXAMPLES = ['Min planet snurrar runt stjärnan men åker längre och längre bort', 'Två stjärnor dansar runt varandra', 'Kometen kraschade rakt in i solen'];

export const AskProfessor: React.FC<{ bodies: CelestialBody[] }> = ({ bodies }) => {
  const [text, setText] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    setLoading(true); setError(''); setAnswer('');
    const stars = bodies.filter((b) => b.isStar).length;
    const stats = `${bodies.length} objekt (${stars} stjärnor, ${bodies.length - stars} andra). Hastigheter: ${bodies.slice(0, 8).map((b) => Math.hypot(b.velocity.x, b.velocity.y).toFixed(1)).join(', ') || 'inga'}.`;
    const { data, error: err } = await supabase.functions.invoke('explain-physics', { body: { description: text, stats } });
    setLoading(false);
    if (err || data?.error) {
      let msg = data?.error;
      try { msg = msg || (await (err as any)?.context?.json())?.error; } catch { /* ignore */ }
      setError(msg || 'Något gick fel. Försök igen.');
    } else setAnswer(data.text);
  };

  return (
    <div className="glass-panel p-5 space-y-3">
      <h2 className="text-lg font-orbitron font-semibold text-cosmic-pink flex items-center gap-2"><Sparkles className="w-5 h-5" /> FRÅGA PROFESSOR NOVA</h2>
      <p className="text-xs text-muted-foreground">Beskriv vad som händer i din simulering – få fysiken förklarad och ett nytt experiment!</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={3}
        placeholder="Vad ser du hända?" className="w-full rounded-lg bg-input border border-border p-2 text-sm focus:outline-none focus:border-primary" />
      <div className="flex flex-wrap gap-1">
        {EXAMPLES.map((e) => <button key={e} onClick={() => setText(e)} className="text-[10px] px-2 py-1 rounded-full border border-border/50 text-muted-foreground hover:text-foreground">{e}</button>)}
      </div>
      <button onClick={ask} disabled={loading || text.trim().length < 3} className="cosmic-button w-full text-xs disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Nova tänker…</> : 'Förklara!'}
      </button>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {answer && <div className="text-sm space-y-2 [&_h2]:font-orbitron [&_h2]:text-primary [&_h2]:text-sm [&_h2]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"><ReactMarkdown>{answer}</ReactMarkdown></div>}
    </div>
  );
};
