"use client";
import { useState, useEffect } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [jobId, setJobId] = useState(null);
  const [job, setJob] = useState(null);
  const [error, setError] = useState(null);

  async function createJob() {
    setError(null);
    setJob(null);
    setJobId(null);
    try {
      const res = await fetch(`${API_BASE}/api/movies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, options: { scenes: 5 } })
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed');
      setJobId(data.id);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    if (!jobId) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/movies/${jobId}`);
        const data = await res.json();
        if (data.ok) {
          setJob(data.job);
          if (data.job.status === 'completed' || data.job.status === 'failed') {
            clearInterval(interval);
          }
        }
      } catch (e) {}
    }, 1000);
    return () => clearInterval(interval);
  }, [jobId]);

  return (
    <main style={{ maxWidth: 800, margin: '40px auto', padding: 16 }}>
      <h1>ReplaceHolly</h1>
      <p>Enter a prompt to generate a short film pipeline using mock providers.</p>
      <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={5} style={{ width: '100%' }} placeholder="A heist in neon-lit Tokyo..." />
      <div style={{ marginTop: 8 }}>
        <button onClick={createJob} disabled={!prompt}>Create Job</button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {jobId && <p>Job ID: {jobId}</p>}

      {job && (
        <section style={{ marginTop: 16 }}>
          <p>Status: <b>{job.status}</b></p>
          <p>Stages: {job.stages?.map(s => s.name).join(' → ')}</p>
          <ul>
            {job.artifacts?.script && <li>Script: <a href={`${API_BASE}/${job.artifacts.script}`} target="_blank">open</a></li>}
            {job.artifacts?.shots && <li>Shots: <a href={`${API_BASE}/${job.artifacts.shots}`} target="_blank">open</a></li>}
            {job.artifacts?.storyboards && <li>Storyboards: <a href={`${API_BASE}/${job.artifacts.storyboards}`} target="_blank">open</a></li>}
            {job.artifacts?.scenes && <li>Scenes: <a href={`${API_BASE}/${job.artifacts.scenes}`} target="_blank">open</a></li>}
            {job.artifacts?.voices && <li>Voices: <a href={`${API_BASE}/${job.artifacts.voices}`} target="_blank">open</a></li>}
            {job.artifacts?.music && <li>Music: <a href={`${API_BASE}/${job.artifacts.music}`} target="_blank">open</a></li>}
            {job.artifacts?.final && <li>Final: <a href={`${API_BASE}/${job.artifacts.final}`} target="_blank">open</a></li>}
          </ul>
        </section>
      )}
    </main>
  );
}
