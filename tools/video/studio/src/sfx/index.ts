import item from './item.wav';
import right from './right.wav';
import scene from './scene.wav';
import tap from './tap.wav';
import wrong from './wrong.wav';
import type { SfxKind } from '../timing';

/** Kenney "Interface Sounds" (CC0, LICENSE-kenney.txt). Swap a file to change a sound. */
export const SFX: Record<SfxKind, { src: string; volume: number }> = {
    scene: { src: scene, volume: 0.18 },
    item: { src: item, volume: 0.35 },
    tap: { src: tap, volume: 0.45 },
    right: { src: right, volume: 0.3 },
    wrong: { src: wrong, volume: 0.25 },
};
