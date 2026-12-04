import type { ComponentType } from 'react';
import type { Scene } from '../spec';
import { Card } from './Card';
import { Outro } from './Outro';
import { Title } from './Title';

/**
 * Scene library. To add a kind of scene: a component here, its fields in spec.ts,
 * a sample in samples/, and run the catalog (tools/video/README.md).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SCENES: Partial<Record<Scene['type'], ComponentType<{ scene: any }>>> = {
    card: Card,
    title: Title,
    outro: Outro,
};
