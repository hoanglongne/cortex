import { Composition, type CalculateMetadataFunction } from 'remotion';
import sample from '../samples/cau-chem.json';
import { checkSpec, type Spec } from './spec';
import { DIMENSIONS } from './theme';
import { Cover } from './Cover';
import { Video } from './Video';

type Props = { spec: Spec };

const metadata: CalculateMetadataFunction<Props> = ({ props }) => {
    const r = checkSpec(props.spec);
    if (!r.ok) throw new Error(`spec.json sai:\n${r.errors.join('\n')}`);
    const { width, height } = DIMENSIONS[r.spec.size];
    return { props: { spec: r.spec }, fps: r.spec.fps, width, height, durationInFrames: Math.ceil(r.spec.duration * r.spec.fps) };
};

// The cover is one frame with the same spec
const coverMetadata: CalculateMetadataFunction<Props> = async args => ({ ...(await metadata(args)), durationInFrames: 1 });

export function Root() {
    return (
        <>
            <Composition
                id="Video"
                component={Video}
                defaultProps={{ spec: sample as unknown as Spec } satisfies Props}
                fps={30}
                width={1080}
                height={1920}
                durationInFrames={30}
                calculateMetadata={metadata}
            />
            <Composition
                id="Cover"
                component={Cover}
                defaultProps={{ spec: sample as unknown as Spec } satisfies Props}
                fps={30}
                width={1080}
                height={1920}
                durationInFrames={1}
                calculateMetadata={coverMetadata}
            />
        </>
    );
}
