import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BitRig, REST} from '../bit/BitRig';

// Prueba: cómo se lee Bit sobre el fondo oscuro. A = sin nada, B = halo de luz detrás (solo degradado),
// C = contorno claro (drop-shadow CSS en el contenedor HTML, no filtro SVG).
const FONDO = '#0E0F13';
const S = 0.34;

const Variante: React.FC<{x: number; titulo: string; modo: 'nada' | 'halo' | 'contorno'}> = ({x, titulo, modo}) => (
	<>
		{modo === 'halo' && (
			<div style={{position: 'absolute', left: x - 230, top: 1180, width: 460, height: 520, borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 55%, rgba(242,96,46,0.30) 0%, rgba(232,232,238,0.10) 40%, rgba(14,15,19,0) 70%)'}} />
		)}
		<div
			style={{
				position: 'absolute', left: 0, top: 0, width: 1080, height: 1920,
				filter: modo === 'contorno' ? 'drop-shadow(2px 0 0 #E8E8EE) drop-shadow(-2px 0 0 #E8E8EE) drop-shadow(0 2px 0 #E8E8EE) drop-shadow(0 -2px 0 #E8E8EE) drop-shadow(0 0 14px rgba(242,96,46,0.45))' : undefined,
			}}
		>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<g transform={`translate(${x} 1650) scale(${S})`}>
					<BitRig pose={REST} />
				</g>
			</svg>
		</div>
		<div style={{position: 'absolute', left: x - 160, width: 320, top: 1720, textAlign: 'center', color: '#fff', fontFamily: 'Arial', fontSize: 40, fontWeight: 'bold'}}>{titulo}</div>
	</>
);

export const BitOscuro: React.FC = () => (
	<AbsoluteFill style={{background: FONDO}}>
		<Variante x={200} titulo="A · nada" modo="nada" />
		<Variante x={540} titulo="B · halo" modo="halo" />
		<Variante x={880} titulo="C · contorno" modo="contorno" />
	</AbsoluteFill>
);

// Prueba en movimiento del contorno (C): Bit saluda y salta 2 s; se renderiza con --gl=swangle y key={frame}.
import {useCurrentFrame} from 'remotion';
export const BitOscuroMov: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const jump = Math.max(0, Math.sin(t * Math.PI * 1.5)) * 120;
	const pose = {...REST, bodyY: Math.sin(t * 6) * 8 - jump, handR: {x: REST.handR.x + 40, y: REST.handR.y - 160 + Math.sin(t * 14) * 60 - jump}, handL: {x: REST.handL.x, y: REST.handL.y - jump}, antenna: Math.sin(t * 9) * 14};
	return (
		<AbsoluteFill style={{background: FONDO}}>
			<AbsoluteFill key={frame}>
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, filter: 'drop-shadow(2px 0 0 #E8E8EE) drop-shadow(-2px 0 0 #E8E8EE) drop-shadow(0 2px 0 #E8E8EE) drop-shadow(0 -2px 0 #E8E8EE) drop-shadow(0 0 14px rgba(242,96,46,0.45))'}}>
					<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
						<g transform={`translate(${300 + t * 200} 1650) scale(${S})`}>
							<BitRig pose={pose} />
						</g>
					</svg>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
