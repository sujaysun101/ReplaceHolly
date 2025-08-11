// Script generation service (mock by default)
export async function generateScript(job) {
  const { prompt, options = {} } = job;
  const scenes = options.scenes || 5;
  return `TITLE: Generated Film\nPROMPT: ${prompt}\n\n` +
    Array.from({ length: scenes }).map((_, i) => `SCENE ${i + 1}: A short description for scene ${i + 1}.`).join('\n');
}
