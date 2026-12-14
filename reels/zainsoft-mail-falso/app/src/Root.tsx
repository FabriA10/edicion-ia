import React from 'react';
import {Composition} from 'remotion';
import {BitOscuro, BitOscuroMov} from './reel/BitOscuro';
import {MailPortada, MailReel, REEL_FRAMES} from './reel/MailReel';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="MailPortada" component={MailPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
			<Composition id="MailReel" component={MailReel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="BitOscuro" component={BitOscuro} durationInFrames={1} fps={30} width={1080} height={1920} />
			<Composition id="BitOscuroMov" component={BitOscuroMov} durationInFrames={60} fps={30} width={1080} height={1920} />
		</>
	);
};
