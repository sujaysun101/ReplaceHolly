// Break a script into shots (mock heuristics)
export async function breakIntoShots(script, options = {}) {
  const lines = script.split('\n').filter(Boolean);
  const scenes = lines.filter(l => l.startsWith('SCENE'));
  const shots = scenes.flatMap((scene, idx) => {
    const shotCount = options.shotsPerScene || 3;
    return Array.from({ length: shotCount }).map((_, j) => ({
      id: `S${idx + 1}-SH${j + 1}`,
      sceneIndex: idx,
      description: `${scene} — Shot ${j + 1}`,
      camera: j % 2 === 0 ? 'wide' : 'closeup',
      durationSec: 4
    }));
  });
  return { shots };
}
