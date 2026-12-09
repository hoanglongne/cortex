import type { ComponentType } from 'react';
import type { Scene } from '../spec';
import { Card } from './Card';
import { Chat } from './Chat';
import { Clip } from './Clip';
import { Compare } from './Compare';
import { Dialog } from './Dialog';
import { Email } from './Email';
import { Illustration } from './Illustration';
import { List } from './List';
import { NumberScene } from './Number';
import { Outro } from './Outro';
import { Phone } from './Phone';
import { Quiz } from './Quiz';
import { Quote } from './Quote';
import { Chart } from './Chart';
import { Artwork } from './Artwork';
import { Definition } from './Definition';
import { Checklist } from './Checklist';
import { Steps } from './Steps';
import { Title } from './Title';
import { WrongRight } from './WrongRight';

/**
 * Scene library. To add a kind of scene: a component here, its fields in spec.ts,
 * a sample in samples/, and run the catalog (tools/video/README.md).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SCENES: Partial<Record<Scene['type'], ComponentType<{ scene: any }>>> = {
    card: Card,
    title: Title,
    chat: Chat,
    email: Email,
    dialog: Dialog,
    'wrong-right': WrongRight,
    list: List,
    compare: Compare,
    steps: Steps,
    quiz: Quiz,
    number: NumberScene,
    quote: Quote,
    artwork: Artwork,
    definition: Definition,
    checklist: Checklist,
    chart: Chart,
    phone: Phone,
    illustration: Illustration,
    clip: Clip,
    outro: Outro,
};
