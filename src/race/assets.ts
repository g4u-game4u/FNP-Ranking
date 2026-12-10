import animation from '../assets/race/animation.json';

const chickenUrls = import.meta.glob('../assets/race/chickens/*/run-*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const headgearUrls = import.meta.glob('../assets/race/headgear/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const sceneUrls = import.meta.glob('../assets/race/scene/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export const SPRITE_CANVAS = animation.canvas.width; // 256
export const FRAME_DURATION_MS = animation.frames[0]?.durationMs ?? 90;
export const FRAME_OFFSETS = animation.frames.map((f) => f.headgearOffset);
export const FRAME_COUNT = animation.frames.length;

/** Identificadores dos frangos, na ordem definida em animation.json. */
export const CHICKEN_IDS: string[] = animation.chickens;

function baseName(path: string): string {
  const file = path.split('/').pop() ?? '';
  return file.replace(/\.png$/, '');
}

/** Identificadores dos acessórios (nome do arquivo sem extensão), em ordem alfabética. */
export const HEADGEAR_IDS: string[] = Object.keys(headgearUrls).map(baseName).sort();

const chickenFrames: Record<string, string[]> = {};
for (const id of CHICKEN_IDS) {
  chickenFrames[id] = Object.keys(chickenUrls)
    .filter((p) => p.includes(`/chickens/${id}/`))
    .sort()
    .map((p) => chickenUrls[p]);
}

const headgearById: Record<string, string> = {};
for (const [path, url] of Object.entries(headgearUrls)) {
  headgearById[baseName(path)] = url;
}

export function getChickenFrames(chickenId: string): string[] {
  return chickenFrames[chickenId] ?? chickenFrames[CHICKEN_IDS[0]] ?? [];
}

export function getHeadgearUrl(headgearId: string): string | undefined {
  return headgearById[headgearId];
}

function scene(name: string): string {
  const key = Object.keys(sceneUrls).find((p) => baseName(p) === name);
  return key ? sceneUrls[key] : '';
}

export const SCENE = {
  hills: scene('hills'),
  stands: scene('stands'),
  arrows: scene('arrows'),
  foliage: scene('foliage'),
};
