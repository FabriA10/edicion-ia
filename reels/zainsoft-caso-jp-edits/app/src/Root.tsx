import React from 'react';
import {Composition, Still} from 'remotion';
import {JpPortada, JpReel, REEL_FRAMES} from './reel/JpReel';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="JpReel" component={JpReel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} />
			<Still id="JpPortada" component={JpPortada} width={1080} height={1920} />
		</>
	);
};
