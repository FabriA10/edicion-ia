import React from 'react';
import {Composition} from 'remotion';
import {CasaPortada, CasaReel, REEL_FRAMES} from './reel/CasaReel';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="CasaReel" component={CasaReel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="CasaPortada" component={CasaPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
		</>
	);
};
