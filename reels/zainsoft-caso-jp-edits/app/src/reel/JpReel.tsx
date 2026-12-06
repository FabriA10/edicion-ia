import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import amplitudes from './amplitud.json';
import palabras from './palabras.json';
import {BitRig, BitRigPose} from '../bit/BitRig';
import {blendGestures, blinkAt, mix, mouthFrom, Gesture} from '../bit/bitMotion';

// Reel caso real «Una web que se mira como un video» (JP Edits, hecha por ZainSoft). Fondo OSCURO.
// Capturas reales de https://jp-edits.vercel.app (públicas, 2026-12-04) con los videos con personas desenfocados.
// El panel es una recreación en código con datos de ejemplo (no se entró al panel real).
// Logo ZainSoft: ícono original, «Zain» blanco (regla de fondo oscuro). Subtítulos con volumen. Sin rostros humanos.

const FPS = 30;
const FONDO = '#0E0F13';
const NARANJA = '#F2602E';
const VERDE = '#00FF88';
const AMARILLO = '#FFE600';
const BLANCO = '#F5F5F4';
const GRIS = '#9AA0AC';
const AZUL = '#5B74FF'; // acento de JP Edits
const NAVY = '#0B1022';
const NAVY2 = '#141B35';
const LOGO_TINTA = '#14151A';
const FONT = "HandoBold, 'Segoe UI', Arial, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: ease});
const vis = (t: number, a: number, b: number, fi = 0.25, fo = 0.25) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], cl);
const pop = (t: number, t0: number, damping = 12) => (t < t0 ? 0 : spring({frame: (t - t0) * FPS, fps: FPS, config: {damping, stiffness: 150}}));

// ───────────────────────── Tiempos atados a la voz
type W = {text: string; startMs: number; endMs: number};
const PAL = (palabras as W[]).map((w) => ({t: w.text.trim(), s: w.startMs / 1000, e: w.endMs / 1000}));
const limpia = (w: string) => w.toLowerCase().replace(/[¿?¡!.,:;…]/g, '');
const at = (p: string, desde = 0) => PAL.find((w) => w.s >= desde - 0.01 && limpia(w.t) === limpia(p))?.s ?? desde;
const VOZ_FIN = PAL.length ? PAL[PAL.length - 1].e : 31;

const T = (() => {
	const como = at('como', 1);
	const video = at('video', como);
	const esta = at('esta', video);
	const jota = at('jota', esta);
	const web = at('web', jota);
	const juampi = at('juampi', web);
	const mientras = at('mientras', juampi);
	const tiempo = at('tiempo', mientras);
	const edicion = at('edición', tiempo);
	const muestra = at('muestra', edicion);
	const resultados = at('resultados', muestra);
	const nicho = at('nicho', resultados);
	const paquetes = at('paquetes', nicho);
	const espanol = at('español', paquetes);
	const ingles = at('inglés', espanol);
	const panel = at('panel', ingles);
	const juampi2 = at('juampi', panel);
	const reels = at('reels', juampi2);
	const precios = at('precios', reels);
	const cifras = at('cifras', precios);
	const sin = at('sin', cifras);
	const codigo = at('código', sin);
	const cuando = at('cuando', codigo);
	const aviso = at('aviso', cuando);
	const mail = at('mail', aviso);
	const queres = at('¿querés', mail);
	const marca = at('marca', queres);
	const zainsoft = at('zainsoft', marca);
	const escribinos = at('escribinos', zainsoft);
	return {como, video, esta, jota, web, juampi, mientras, tiempo, edicion, muestra, resultados, nicho, paquetes, espanol, ingles, panel, juampi2, reels, precios, cifras, sin, codigo, cuando, aviso, mail, queres, marca, zainsoft, escribinos};
})();
const END = VOZ_FIN + 1.4;
export const REEL_FRAMES = Math.ceil(END * FPS);

const timecode = (s: number) => {
	const f = Math.floor(s * FPS);
	const p = (n: number) => String(n).padStart(2, '0');
	return `${p(Math.floor(f / (FPS * 3600)))}:${p(Math.floor(f / (FPS * 60)) % 60)}:${p(Math.floor(f / FPS) % 60)}:${p(f % FPS)}`;
};

// ───────────────────────── Escena 1: la web se vuelve un video
const Gancho: React.FC<{t: number}> = ({t}) => {
	const op = 1 - ramp(t, T.esta - 0.35, T.esta);
	if (op <= 0) return null;
	const win = pop(t, 0.05, 12);
	const ed = ramp(t, T.como - 0.1, T.como + 0.5); // de navegador a editor
	const play = pop(t, T.video - 0.05, 9);
	const corre = Math.max(0, t - T.video);
	const head = 0.08 + ((corre * 0.22) % 0.84);
	const W0 = 800;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: op}}>
			<div style={{position: 'absolute', left: 540 - W0 / 2, top: mix(420, 330, ed), width: W0, borderRadius: 28, background: '#15171D', boxShadow: '0 0 0 3px #2c2f38, 0 40px 90px rgba(0,0,0,0.6)', overflow: 'hidden', transform: `scale(${win})`}}>
				<div style={{height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 24px', background: '#1E2028'}}>
					{['#ef4444', '#f59e0b', '#22c55e'].map((c) => (
						<div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />
					))}
					<div style={{marginLeft: 16, flex: 1, height: 38, borderRadius: 19, background: '#0E0F13', color: GRIS, fontFamily: MONO, fontSize: 24, display: 'flex', alignItems: 'center', padding: '0 20px'}}>www.</div>
				</div>
				{/* «página» genérica */}
				<div style={{height: 470, position: 'relative', background: '#0E1020'}}>
					<div style={{position: 'absolute', left: 60, top: 60, width: 420, height: 46, borderRadius: 10, background: '#252a3f', opacity: 1 - ed}} />
					<div style={{position: 'absolute', left: 60, top: 130, width: 560, height: 24, borderRadius: 8, background: '#1d2236', opacity: 1 - ed}} />
					<div style={{position: 'absolute', left: 60, top: 172, width: 480, height: 24, borderRadius: 8, background: '#1d2236', opacity: 1 - ed}} />
					<div style={{position: 'absolute', left: 60, top: 240, width: 200, height: 64, borderRadius: 32, background: AZUL, opacity: 1 - ed}} />
					{/* monitor del editor */}
					<div style={{position: 'absolute', inset: 0, opacity: ed, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20}}>
						<div style={{fontFamily: MONO, fontSize: 70, fontWeight: 'bold', color: BLANCO, letterSpacing: 2}}>{timecode(corre)}</div>
						<div style={{width: 120, height: 120, borderRadius: 60, background: AZUL, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * play})`, boxShadow: `0 0 ${40 * play}px rgba(91,116,255,0.7)`}}>
							<svg width={56} height={56} viewBox="0 0 56 56">
								<path d="M18 10 L46 28 L18 46 Z" fill="#fff" />
							</svg>
						</div>
					</div>
				</div>
				{/* línea de tiempo */}
				<div style={{height: mix(0, 260, ed), overflow: 'hidden', background: '#101219', position: 'relative', borderTop: `3px solid ${ed > 0 ? '#2c2f38' : 'transparent'}`}}>
					{[
						{y: 40, c: AZUL, blocks: [[0.04, 0.3], [0.32, 0.58], [0.6, 0.95]], label: 'V1'},
						{y: 110, c: NARANJA, blocks: [[0.1, 0.26], [0.5, 0.7]], label: 'T1'},
						{y: 180, c: '#22c55e', blocks: [[0.04, 0.95]], label: 'A1'},
					].map((tr) => (
						<React.Fragment key={tr.label}>
							<div style={{position: 'absolute', left: 18, top: tr.y + 10, fontFamily: MONO, fontSize: 22, color: GRIS}}>{tr.label}</div>
							{tr.blocks.map(([a, b], i) => (
								<div key={i} style={{position: 'absolute', left: 70 + a * 700 * 0.98, top: tr.y, width: Math.max(0, (b - a) * 700 * ramp(t, T.como + i * 0.1, T.como + 0.5 + i * 0.1)), height: 50, borderRadius: 8, background: tr.c, opacity: 0.85}}>
									{tr.label === 'A1' && (
										<svg width="100%" height={50} preserveAspectRatio="none" viewBox="0 0 100 50">
											<path d={Array.from({length: 50}, (_, k) => `M${k * 2} ${25 - (6 + 14 * Math.abs(Math.sin(k * 1.7))) } V${25 + 6 + 14 * Math.abs(Math.sin(k * 1.7))}`).join(' ')} stroke="#0b3d1f" strokeWidth={1} />
										</svg>
									)}
								</div>
							))}
						</React.Fragment>
					))}
					<div style={{position: 'absolute', left: 70 + head * 700, top: 10, width: 4, height: 240, background: '#fff', boxShadow: '0 0 10px rgba(255,255,255,0.8)', opacity: play}} />
				</div>
			</div>
		</div>
	);
};

// ───────────────────────── Escena 2: el celular con la web real
const PH_W = 400;
const PH_H = Math.round((PH_W * 932) / 430);
const PH_X = 590 - PH_W / 2;
const PH_Y = 280;
const N_SEQ = 96;
const Telefono: React.FC<{t: number}> = ({t}) => {
	const op = vis(t, T.esta - 0.3, T.muestra + 0.1, 0.3, 0.35);
	if (op <= 0) return null;
	const entra = pop(t, T.esta - 0.3, 13);
	const avance = ramp(t, T.mientras, T.edicion + 0.55);
	const idx = Math.min(N_SEQ - 1, Math.round(avance * (N_SEQ - 1)));
	const src = staticFile(`jp/seq/s${String(idx).padStart(3, '0')}.jpg`);
	const lupa = pop(t, T.tiempo - 0.2, 12);
	const chip = pop(t, T.jota - 0.1, 11);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: op}}>
			<div style={{position: 'absolute', left: PH_X - 14, top: PH_Y - 14, width: PH_W + 28, height: PH_H + 28, borderRadius: 64, background: '#05060A', boxShadow: '0 0 0 3px #2f3442, 0 50px 100px rgba(0,0,0,0.65), 0 0 120px rgba(91,116,255,0.18)', transform: `translateY(${(1 - entra) * 600}px)`}}>
				<div style={{position: 'absolute', left: 14, top: 14, width: PH_W, height: PH_H, borderRadius: 50, overflow: 'hidden', background: NAVY}}>
					<Img src={src} style={{width: PH_W, height: PH_H, display: 'block'}} />
				</div>
			</div>
			{/* chip con el nombre del cliente */}
			<div style={{position: 'absolute', left: 0, right: 0, top: PH_Y + PH_H + 28, display: 'flex', justifyContent: 'center', paddingLeft: 100}}>
				<div style={{transform: `scale(${chip})`, padding: '12px 30px', borderRadius: 40, background: NAVY2, boxShadow: `0 0 0 3px ${AZUL}`, fontFamily: FONT, fontWeight: 'bold', fontSize: 40, color: BLANCO}}>
					<span style={{color: AZUL}}>JP</span> Edits · <span style={{fontFamily: MONO, fontSize: 30, color: GRIS}}>jp-edits.vercel.app</span>
				</div>
			</div>
			{/* lupa sobre el contador de la web */}
			{lupa > 0 && (
				<div style={{position: 'absolute', left: 120, width: 840, top: PH_Y + 60, transform: `scale(${lupa})`, transformOrigin: '50% 0%'}}>
					<div style={{borderRadius: 18, overflow: 'hidden', boxShadow: `0 0 0 5px ${NARANJA}, 0 30px 60px rgba(0,0,0,0.7)`, height: 84, position: 'relative', background: NAVY}}>
						<Img src={src} style={{position: 'absolute', left: -10, top: -6, width: 860, height: Math.round((860 * 932) / 430)}} />
					</div>
					<div style={{marginTop: 16, textAlign: 'center', fontFamily: FONT, fontWeight: 'bold', fontSize: 46, color: BLANCO, textShadow: '0 4px 16px rgba(0,0,0,0.9)'}}>
						⏱ el tiempo <span style={{color: NARANJA}}>corre</span> mientras bajás
					</div>
				</div>
			)}
		</div>
	);
};

// ───────────────────────── Escena 3: resultados, nichos, paquetes · ES ⇄ EN
const CARDS: {k: 'resultados' | 'nicho' | 'paquetes'; src: string; w: number; ratio: number; x: number; y: number; rot: number; label: string}[] = [
	{k: 'resultados', src: 'jp/grafico.png', w: 430, ratio: 1215 / 1075, x: 120, y: 300, rot: -5, label: 'resultados reales'},
	{k: 'nicho', src: 'jp/nichos.png', w: 430, ratio: 1250 / 1075, x: 330, y: 430, rot: 3, label: 'por nicho'},
	{k: 'paquetes', src: 'jp/paquetes.png', w: 400, ratio: 1170 / 950, x: 540, y: 560, rot: -2, label: 'paquetes'},
];
const Contenido: React.FC<{t: number}> = ({t}) => {
	const op = vis(t, T.muestra - 0.1, T.espanol + 0.15, 0.2, 0.3);
	if (op <= 0) return null;
	const t0 = {resultados: T.resultados - 0.25, nicho: T.nicho - 0.35, paquetes: T.paquetes - 0.3};
	return (
		<div style={{position: 'absolute', inset: 0, opacity: op}}>
			{CARDS.map((c) => {
				const p = pop(t, t0[c.k], 12);
				if (p <= 0) return null;
				return (
					<div key={c.k} style={{position: 'absolute', left: c.x, top: c.y, width: c.w, transform: `translateY(${(1 - p) * 260}px) rotate(${c.rot * p}deg) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 2)}}>
						<div style={{borderRadius: 22, overflow: 'hidden', boxShadow: `0 0 0 3px ${AZUL}55, 0 30px 70px rgba(0,0,0,0.7)`}}>
							<Img src={staticFile(c.src)} style={{width: c.w, height: Math.round(c.w * c.ratio), display: 'block'}} />
						</div>
						<div style={{position: 'absolute', left: -6, top: -26, padding: '8px 20px', borderRadius: 26, background: NARANJA, fontFamily: FONT, fontWeight: 'bold', fontSize: 34, color: '#fff', transform: `scale(${pop(t, t0[c.k] + 0.2, 10)})`, transformOrigin: '0% 50%'}}>{c.label}</div>
					</div>
				);
			})}
		</div>
	);
};
const Idiomas: React.FC<{t: number}> = ({t}) => {
	const op = vis(t, T.espanol - 0.25, T.panel + 0.1, 0.25, 0.3);
	if (op <= 0) return null;
	const p = pop(t, T.espanol - 0.25, 12);
	const en = ramp(t, T.ingles - 0.15, T.ingles + 0.2);
	const W1 = 680;
	const H1 = Math.round((W1 * 760) / 860);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: op}}>
			<div style={{position: 'absolute', left: 540 - W1 / 2, top: 330, width: W1, height: H1, borderRadius: 30, overflow: 'hidden', boxShadow: `0 0 0 3px ${AZUL}66, 0 40px 90px rgba(0,0,0,0.7)`, transform: `scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 2)}}>
				<Img src={staticFile('jp/top-es.png')} style={{position: 'absolute', left: 0, top: 0, width: W1, height: Math.round((W1 * 1864) / 860)}} />
				<Img src={staticFile('jp/top-en.png')} style={{position: 'absolute', left: 0, top: 0, width: W1, height: Math.round((W1 * 1864) / 860), opacity: en}} />
			</div>
			{/* interruptor ES / EN */}
			<div style={{position: 'absolute', left: 540 - 170, top: 330 + H1 + 50, width: 340, height: 100, borderRadius: 50, background: NAVY2, boxShadow: `0 0 0 3px #2f3442`, transform: `scale(${pop(t, T.espanol - 0.1, 11)})`}}>
				<div style={{position: 'absolute', top: 8, left: mix(8, 172, en), width: 160, height: 84, borderRadius: 42, background: AZUL, boxShadow: '0 0 30px rgba(91,116,255,0.6)'}} />
				<div style={{position: 'absolute', inset: 0, display: 'flex'}}>
					{['ES', 'EN'].map((l, i) => (
						<div key={l} style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 'bold', fontSize: 44, color: (i === 0 ? 1 - en : en) > 0.5 ? '#fff' : GRIS}}>{l}</div>
					))}
				</div>
			</div>
		</div>
	);
};

// ───────────────────────── Escena 4: el panel (recreación con datos de ejemplo)
const Toggle: React.FC<{on: number}> = ({on}) => (
	<div style={{width: 74, height: 40, borderRadius: 20, background: on > 0.5 ? AZUL : '#2a3150', position: 'relative', flex: 'none'}}>
		<div style={{position: 'absolute', top: 5, left: mix(5, 39, on), width: 30, height: 30, borderRadius: 15, background: '#fff'}} />
	</div>
);
const Campo: React.FC<{label: string; valor: string; t: number; t0: number; activo: boolean}> = ({label, valor, t, t0, activo}) => {
	const n = Math.round(valor.length * ramp(t, t0, t0 + 0.45));
	const escrito = t >= t0 ? valor.slice(0, n) : '';
	const cursor = activo && Math.floor(t * 3) % 2 === 0;
	return (
		<div style={{marginBottom: 22}}>
			<div style={{fontFamily: MONO, fontSize: 22, color: GRIS, marginBottom: 8, letterSpacing: 1}}>{label}</div>
			<div style={{height: 70, borderRadius: 14, background: '#0A0F1F', boxShadow: `0 0 0 ${activo ? 3 : 2}px ${activo ? AZUL : '#2a3150'}`, display: 'flex', alignItems: 'center', padding: '0 22px', fontFamily: FONT, fontWeight: 'bold', fontSize: 36, color: BLANCO}}>
				{escrito}
				{cursor && <span style={{width: 3, height: 38, background: AZUL, marginLeft: 4}} />}
			</div>
		</div>
	);
};
const Panel: React.FC<{t: number}> = ({t}) => {
	const op = vis(t, T.panel - 0.35, T.queres + 0.05, 0.3, 0.3);
	if (op <= 0) return null;
	const p = pop(t, T.panel - 0.35, 13);
	const tReels = T.reels - 0.15;
	const tPrecio = T.precios - 0.1;
	const tCifra = T.cifras - 0.1;
	const guardar = pop(t, T.sin - 0.05, 10);
	const publicado = t >= T.codigo + 0.1;
	const noti = pop(t, T.cuando + 0.15, 12);
	const ding = pop(t, T.aviso - 0.1, 8);
	const items = ['Reels', 'Paquetes', 'Resultados', 'Mensajes'];
	const sel = t < tPrecio ? 0 : t < tCifra ? 1 : 2;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: op}}>
			<div style={{position: 'absolute', left: 130, top: 330, width: 820, height: 880, borderRadius: 30, background: NAVY, boxShadow: '0 0 0 3px #2f3442, 0 50px 100px rgba(0,0,0,0.6)', overflow: 'hidden', transform: `translateY(${(1 - p) * 500}px)`}}>
				<div style={{height: 70, background: NAVY2, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 14}}>
					<div style={{width: 42, height: 42, borderRadius: 10, background: AZUL, color: '#fff', fontFamily: FONT, fontWeight: 'bold', fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>JP</div>
					<div style={{fontFamily: FONT, fontWeight: 'bold', fontSize: 32, color: BLANCO}}>Panel</div>
					<div style={{fontFamily: MONO, fontSize: 22, color: GRIS}}>/admin</div>
					<div style={{marginLeft: 'auto', padding: '6px 16px', borderRadius: 16, background: '#2a2412', color: AMARILLO, fontFamily: MONO, fontSize: 20}}>EJEMPLO</div>
				</div>
				<div style={{display: 'flex', height: 810}}>
					<div style={{width: 220, background: '#0D132A', padding: '26px 16px'}}>
						{items.map((it, i) => (
							<div key={it} style={{padding: '16px 18px', borderRadius: 12, marginBottom: 8, fontFamily: FONT, fontWeight: 'bold', fontSize: 28, color: i === sel || (i === 3 && noti > 0.5) ? '#fff' : GRIS, background: i === sel ? `${AZUL}44` : 'transparent', position: 'relative'}}>
								{it}
								{i === 3 && noti > 0 && <span style={{position: 'absolute', right: 10, top: 14, width: 30, height: 30, borderRadius: 15, background: NARANJA, color: '#fff', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${noti})`}}>1</span>}
							</div>
						))}
					</div>
					<div style={{flex: 1, padding: '30px 30px'}}>
						{/* reels */}
						<div style={{fontFamily: MONO, fontSize: 22, color: GRIS, marginBottom: 10, letterSpacing: 1}}>REELS</div>
						{['Ranking de placas de video', 'Crudo vs. editado', 'Medidor de FPS'].map((r, i) => {
							const on = i < 2 ? 1 : ramp(t, tReels, tReels + 0.25);
							return (
								<div key={r} style={{height: 74, borderRadius: 14, background: NAVY2, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', boxShadow: i === 2 && t >= tReels && t < tPrecio + 0.2 ? `0 0 0 3px ${AZUL}` : 'none'}}>
									<div style={{width: 40, height: 56, borderRadius: 6, background: `linear-gradient(160deg, ${AZUL}, #1d2550)`}} />
									<div style={{flex: 1, fontFamily: FONT, fontWeight: 'bold', fontSize: 28, color: BLANCO, whiteSpace: 'nowrap', overflow: 'hidden'}}>{r}</div>
									<Toggle on={on} />
								</div>
							);
						})}
						<div style={{height: 24}} />
						<Campo label="PLAN MENSUAL · PRECIO" valor="Consultá el precio" t={t} t0={tPrecio} activo={t >= tPrecio && t < tCifra} />
						<Campo label="VISTAS PROMEDIO POR VIDEO" valor="1.462" t={t} t0={tCifra} activo={t >= tCifra && t < T.sin} />
						{/* guardar */}
						<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 10}}>
							<div style={{height: 76, padding: '0 36px', borderRadius: 38, background: publicado ? '#0f5132' : AZUL, display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONT, fontWeight: 'bold', fontSize: 34, color: '#fff', transform: `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, guardar))})`}}>
								{publicado ? (
									<>
										<span style={{color: VERDE}}>✓</span> Publicado
									</>
								) : (
									'Guardar'
								)}
							</div>
							{/* sin código */}
							<div style={{position: 'relative', fontFamily: MONO, fontWeight: 'bold', fontSize: 42, color: GRIS, opacity: ramp(t, T.sin - 0.1, T.sin + 0.15)}}>
								{'</>'}
								<div style={{position: 'absolute', left: -8, right: -8, top: '50%', height: 6, borderRadius: 3, background: VERDE, transform: `rotate(-20deg) scaleX(${ramp(t, T.codigo - 0.1, T.codigo + 0.2)})`}} />
							</div>
						</div>
					</div>
				</div>
			</div>
			{/* notificación de mail */}
			{noti > 0 && (
				<div style={{position: 'absolute', left: 150, right: 150, top: 290, transform: `translateY(${(1 - noti) * -260}px) scale(${1 + 0.05 * Math.sin(Math.PI * Math.min(1, ding))})`, borderRadius: 26, background: '#F7F7F8', boxShadow: '0 30px 70px rgba(0,0,0,0.7)', padding: '24px 28px', display: 'flex', gap: 22, alignItems: 'center'}}>
					<svg width={86} height={86} viewBox="-50 -50 100 100" style={{flex: 'none'}}>
						<rect x={-48} y={-48} width={96} height={96} rx={22} fill={AZUL} />
						<rect x={-30} y={-20} width={60} height={42} rx={6} fill="#fff" />
						<path d="M-26 -16 L0 4 L26 -16" stroke={AZUL} strokeWidth={5} fill="none" strokeLinejoin="round" />
					</svg>
					<div style={{flex: 1}}>
						<div style={{fontFamily: FONT, fontWeight: 'bold', fontSize: 34, color: '#111'}}>Nuevo mensaje desde tu web</div>
						<div style={{fontFamily: FONT, fontSize: 26, color: '#555', marginTop: 4}}>Formulario de contacto · ahora</div>
					</div>
				</div>
			)}
		</div>
	);
};

// ───────────────────────── Escena 5: cierre
const Cierre: React.FC<{t: number}> = ({t}) => {
	if (t < T.queres - 0.15) return null;
	const q = pop(t, T.queres - 0.1, 11);
	const marca = ramp(t, T.marca - 0.1, T.marca + 0.2);
	const logo = pop(t, T.zainsoft - 0.05, 11);
	const l1 = pop(t, T.zainsoft + 0.45, 12);
	const dm = pop(t, T.escribinos - 0.05, 10);
	const ig = pop(t, T.escribinos + 0.45, 10);
	const jp = pop(t, T.escribinos + 0.8, 10);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<g transform={`translate(540 380) scale(${q})`}>
				<text textAnchor="middle" fontSize={64} fontFamily={FONT} fontWeight="bold" fill={BLANCO}>
					¿una web con la cara
				</text>
				<text y={84} textAnchor="middle" fontSize={64} fontFamily={FONT} fontWeight="bold" fill={BLANCO}>
					de <tspan fill={AMARILLO} opacity={0.4 + 0.6 * marca}>tu marca</tspan>?
				</text>
			</g>
			<g transform={`translate(492 640) scale(${0.7 + 0.3 * logo})`} opacity={Math.min(1, logo * 2)}>
				{/* logo oficial: ícono negro con Z blanca y S naranja; sobre fondo oscuro «Zain» va en blanco (regla del usuario) */}
				<rect x={-330} y={-80} width={160} height={160} rx={36} fill={LOGO_TINTA} stroke="#2c2f38" strokeWidth={3} />
				<text x={-298} y={34} fontSize={92} fontFamily={FONT} fontWeight="bold" fill="#fff">
					Z
				</text>
				<text x={-246} y={34} fontSize={92} fontFamily={FONT} fontWeight="bold" fill={NARANJA}>
					S
				</text>
				<text x={-140} y={36} fontSize={118} fontFamily={FONT} fontWeight="bold">
					<tspan fill={BLANCO}>Zain</tspan>
					<tspan fill={NARANJA}>Soft</tspan>
				</text>
			</g>
			<g transform={`translate(540 800) scale(${l1})`}>
				<text textAnchor="middle" fontSize={54} fontFamily={FONT} fontWeight="bold" fill={GRIS}>
					webs a medida
				</text>
			</g>
			<g transform={`translate(540 960) scale(${dm})`}>
				<rect x={-310} y={-70} width={620} height={140} rx={70} fill={NARANJA} />
				<text y={22} textAnchor="middle" fontSize={62} fontFamily={FONT} fontWeight="bold" fill="#fff">
					Escribinos por DM
				</text>
			</g>
			<g transform={`translate(540 1110) scale(${ig})`}>
				<text textAnchor="middle" fontSize={56} fontFamily={FONT} fontWeight="bold" fill={BLANCO}>
					@zainsoft_
				</text>
			</g>
			<g transform={`translate(540 1190) scale(${jp})`}>
				<text textAnchor="middle" fontSize={34} fontFamily={FONT} fontWeight="bold" fill={GRIS}>
					web de <tspan fill={AZUL}>@juanpablo.editss</tspan>
				</text>
			</g>
		</svg>
	);
};

const Luz: React.FC<{t: number}> = ({t}) => {
	const azul = vis(t, T.esta - 0.3, T.queres, 0.6, 0.8);
	const calida = ramp(t, T.queres - 0.3, T.queres + 0.6);
	return (
		<>
			{azul > 0 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 55% 38%, rgba(91,116,255,${0.16 * azul}), rgba(14,15,19,0) 62%)`}} />}
			{calida > 0 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 40%, rgba(242,96,46,${0.16 * calida}), rgba(14,15,19,0) 65%)`}} />}
		</>
	);
};

// ───────────────────────── Subtítulos con volumen (fondo oscuro)
const PROFUNDIDAD: Record<string, string> = {[BLANCO]: '#6b6f7a', [AMARILLO]: '#8a7d00', [VERDE]: '#00804a'};
const volumen = (color: string, capas = 7) => {
	const d = PROFUNDIDAD[color] ?? '#55585f';
	const pasos = Array.from({length: capas}, (_, i) => `${i + 1}px ${i + 1}px 0 ${d}`);
	return [...pasos, `${capas + 2}px ${capas + 4}px 14px rgba(0,0,0,0.85)`, '0 0 3px rgba(0,0,0,0.6)'].join(', ');
};
const FUNC = new Set(['de', 'que', 'y', 'en', 'un', 'una', 'el', 'la', 'los', 'a', 'por', 'te', 'se', 'le', 'es', 'no', 'lo', 'tu', 'con', 'o', 'para', 'del', 'qué', 'al', 'sin', 'si', 'sus', 'su']);
// «Jota Pe Édits» (escrito así para la voz) se muestra como «JP Edits»
const SUBS = (() => {
	const out: typeof PAL = [];
	PAL.forEach((w) => {
		const n = limpia(w.t);
		if (n === 'pe' && out.length && limpia(out[out.length - 1].t) === 'jp') {
			out[out.length - 1].e = w.e;
			return;
		}
		if (n === 'jota') return out.push({...w, t: 'JP'});
		if (n === 'édits') return out.push({...w, t: w.t.replace(/Édits/i, 'Edits')});
		out.push({...w});
	});
	return out;
})();
const NOMBRES: Record<string, string> = {dm: 'DM', jp: 'JP', edits: 'Edits', zainsoft: 'ZainSoft', juampi: 'Juampi'};
const AMARILLAS = new Set(['video', 'jp', 'edits', 'inglés', 'marca', 'zainsoft']);
const VERDES = new Set(['código', 'aviso', 'tocar']);
type Cue = {s: number; e: number; words: {t: string; color: string}[]};
const CUES: Cue[] = (() => {
	const out: Cue[] = [];
	let cur: typeof SUBS = [];
	const flush = () => {
		if (!cur.length) return;
		out.push({s: cur[0].s, e: cur[cur.length - 1].e, words: cur.map((w) => {
			const n = limpia(w.t);
			return {t: NOMBRES[n] ?? n, color: AMARILLAS.has(n) ? AMARILLO : VERDES.has(n) ? VERDE : BLANCO};
		})});
		cur = [];
	};
	SUBS.forEach((w, i) => {
		cur.push(w);
		const nxt = SUBS[i + 1];
		const len = cur.map((x) => x.t).join(' ').length;
		const lleno = cur.length >= 3 || (cur.length >= 2 && len > 16);
		const antesDeY = nxt && ['y'].includes(limpia(nxt.t)) && cur.length >= 2;
		const nombre = limpia(w.t) === 'jp';
		if (!nombre && (/[.?,:!…]$/.test(w.t) || !nxt || cur.length >= 4 || antesDeY || (lleno && !FUNC.has(limpia(w.t))))) flush();
	});
	out.forEach((c, i) => {
		const n = out[i + 1];
		c.e = n && n.s - c.e < 0.45 ? n.s : c.e + 0.2;
	});
	return out;
})();
const Subtitulos: React.FC<{t: number}> = ({t}) => {
	const cue = CUES.find((c) => t >= c.s && t < c.e);
	if (!cue) return null;
	const p = spring({frame: (t - cue.s) * FPS, fps: FPS, config: {damping: 11, stiffness: 220}});
	const len = cue.words.map((w) => w.t).join(' ').length;
	const size = Math.max(56, Math.min(88, 88 - Math.max(0, len - 13) * 2.4));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1290, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{position: 'relative', fontFamily: FONT, fontWeight: 'bold', fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 20}px) scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.5)}}>
				{cue.words.map((w, i) => (
					<span key={i} style={{color: w.color, marginRight: i < cue.words.length - 1 ? '0.28em' : 0, textShadow: volumen(w.color)}}>
						{w.t}
					</span>
				))}
			</div>
		</div>
	);
};

// ───────────────────────── Bit (con luz detrás para que se lea su mitad negra)
const S_BIT = 0.34;
const BIT_FLOOR = 1650;
const BIT_X = 200;
const BitLayer: React.FC<{t: number; frame: number}> = ({t, frame}) => {
	const GEST: [number, Gesture][] = [
		[0, 'think'], [T.video - 0.1, 'celebrate'], [T.esta, 'point'], [T.juampi + 0.4, 'rest'], [T.tiempo - 0.1, 'point'], [T.edicion + 0.3, 'rest'],
		[T.resultados - 0.1, 'point'], [T.ingles + 0.3, 'rest'], [T.panel - 0.1, 'point'], [T.codigo, 'celebrate'], [T.cuando + 0.2, 'rest'],
		[T.aviso - 0.1, 'point'], [T.queres, 'rest'], [T.zainsoft, 'celebrate'], [T.escribinos - 0.1, 'point'], [VOZ_FIN + 0.1, 'wave'],
	];
	const mouth = t < VOZ_FIN ? mouthFrom(amplitudes as number[], frame) : 0;
	const blink = blinkAt(t, [1.9, 5.6, 9.3, 13.0, 16.8, 20.5, 24.1, 27.8, 31.4]);
	const g = blendGestures(GEST, t);
	const br = Math.sin(t * 2.4);
	const jump = (g.jump * 60) / S_BIT;
	const pose: BitRigPose = {
		bodyY: br * 5 - mouth * 14 - jump,
		sy: 1 + br * 0.012 - g.jump * 0.05,
		lean: Math.sin(t * 5.5) * 2.5 * mouth,
		mouth,
		blink,
		look: {x: g.look.x, y: g.look.y},
		antenna: Math.sin(t * 7) * (3 + 8 * mouth + 10 * g.jump),
		handsFront: g.front,
		handL: {x: g.L.x, y: g.L.y - jump},
		handR: {x: g.R.x, y: g.R.y - jump},
		footL: {x: -150, y: -jump},
		footR: {x: 150, y: -jump},
	};
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<radialGradient id="luzBit">
					<stop offset="0%" stopColor="#ffd9b8" stopOpacity={0.55} />
					<stop offset="45%" stopColor="#f2602e" stopOpacity={0.22} />
					<stop offset="100%" stopColor="#f2602e" stopOpacity={0} />
				</radialGradient>
				<radialGradient id="sombraBit">
					<stop offset="0%" stopColor="#000" stopOpacity={0.6} />
					<stop offset="100%" stopColor="#000" stopOpacity={0} />
				</radialGradient>
			</defs>
			<ellipse cx={BIT_X} cy={BIT_FLOOR - 120} rx={230} ry={230} fill="url(#luzBit)" />
			<ellipse cx={BIT_X} cy={BIT_FLOOR + 4} rx={((115 * S_BIT) / 0.4) * 1.25} ry={((16 * S_BIT) / 0.4) * 1.6} fill="url(#sombraBit)" />
			<g transform={`translate(${BIT_X} ${BIT_FLOOR}) scale(${S_BIT})`}>
				<BitRig pose={pose} />
			</g>
		</svg>
	);
};

// ───────────────────────── Composición
const sfx = (): {t: number; f: string; v: number; d: number}[] => [
	{t: 0.05, f: 'poof.aac', v: 0.05, d: 20},
	{t: T.como - 0.1, f: 'Spinning.aac', v: 0.05, d: 25},
	{t: T.video - 0.05, f: 'Arcade.aac', v: 0.05, d: 25},
	{t: T.esta - 0.3, f: 'Paper in Air.aac', v: 0.06, d: 35},
	{t: T.tiempo - 0.2, f: 'Scan.aac', v: 0.05, d: 30},
	{t: T.resultados - 0.25, f: 'poof.aac', v: 0.06, d: 20},
	{t: T.nicho - 0.35, f: 'poof.aac', v: 0.06, d: 20},
	{t: T.paquetes - 0.3, f: 'poof.aac', v: 0.06, d: 20},
	{t: T.ingles - 0.15, f: 'Flicker.aac', v: 0.05, d: 15},
	{t: T.panel - 0.35, f: 'Paper in Air.aac', v: 0.06, d: 35},
	{t: T.precios - 0.1, f: 'Marker.aac', v: 0.04, d: 20},
	{t: T.codigo + 0.1, f: 'Lamp.aac', v: 0.06, d: 25},
	{t: T.aviso - 0.1, f: 'camera flash.aac', v: 0.05, d: 25},
	{t: T.zainsoft - 0.05, f: 'flash.aac', v: 0.08, d: 40},
];

export const JpReel: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	return (
		<AbsoluteFill style={{background: FONDO, overflow: 'hidden'}}>
			<style>{`@font-face { font-family: 'HandoBold'; src: url('${staticFile('Hando.otf')}') format('opentype'); font-weight: bold; }`}</style>
			<Audio src={staticFile('voz_master.wav')} volume={1} />
			{sfx().map((s, i) => (
				<Sequence key={i} from={Math.max(0, Math.round(s.t * FPS))} durationInFrames={s.d}>
					<Audio src={staticFile(s.f)} volume={s.v} />
				</Sequence>
			))}
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.9}}>
				<defs>
					<pattern id="rejilla" width={90} height={90} patternUnits="userSpaceOnUse">
						<path d="M90 0 H0 V90" fill="none" stroke="#1B1D23" strokeWidth={2} />
					</pattern>
				</defs>
				<rect width={1080} height={1920} fill="url(#rejilla)" />
			</svg>

			{/* visuales recreados en cada cuadro (key={frame}); el audio queda fuera */}
			<AbsoluteFill key={frame}>
				<Luz t={t} />
				<Gancho t={t} />
				<Telefono t={t} />
				<Contenido t={t} />
				<Idiomas t={t} />
				<Panel t={t} />
				<Cierre t={t} />
				<BitLayer t={t} frame={frame} />
				<Subtitulos t={t} />
			</AbsoluteFill>

			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none', background: `rgba(14,15,19,${0.003 + (frame % 2) * 0.004})`}} />
		</AbsoluteFill>
	);
};

// ───────────────────────── Portada 9:16 (lo importante dentro del 3:4 central: y 240–1680)
export const JpPortada: React.FC = () => {
	const W1 = 420;
	const H1 = Math.round((W1 * 932) / 430);
	return (
		<AbsoluteFill style={{background: FONDO, overflow: 'hidden'}}>
			<style>{`@font-face { font-family: 'HandoBold'; src: url('${staticFile('Hando.otf')}') format('opentype'); font-weight: bold; }`}</style>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 58%, rgba(91,116,255,0.22), rgba(14,15,19,0) 60%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: FONT, fontWeight: 'bold', fontSize: 92, lineHeight: 1.05, color: BLANCO}}>
				una web que se mira
				<br />
				como un <span style={{color: AMARILLO}}>video</span> 🎬
			</div>
			<div style={{position: 'absolute', left: 540 - W1 / 2 - 14, top: 560, width: W1 + 28, height: H1 - 300 + 28, borderRadius: '60px 60px 0 0', background: '#05060A', boxShadow: '0 0 0 3px #2f3442, 0 0 140px rgba(91,116,255,0.3)'}}>
				<div style={{position: 'absolute', left: 14, top: 14, width: W1, height: H1 - 300, borderRadius: '46px 46px 0 0', overflow: 'hidden'}}>
					<Img src={staticFile('jp/top-es.png')} style={{width: W1, height: Math.round((W1 * 1864) / 860)}} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1440, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '16px 38px', borderRadius: 50, background: NARANJA, fontFamily: FONT, fontWeight: 'bold', fontSize: 52, color: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.6)'}}>caso real · JP Edits</div>
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<g transform="translate(540 1600) scale(0.5)">
					<g transform="translate(-48 0)">
						<rect x={-330} y={-80} width={160} height={160} rx={36} fill={LOGO_TINTA} stroke="#2c2f38" strokeWidth={3} />
						<text x={-298} y={34} fontSize={92} fontFamily={FONT} fontWeight="bold" fill="#fff">Z</text>
						<text x={-246} y={34} fontSize={92} fontFamily={FONT} fontWeight="bold" fill={NARANJA}>S</text>
						<text x={-140} y={36} fontSize={118} fontFamily={FONT} fontWeight="bold">
							<tspan fill={BLANCO}>Zain</tspan>
							<tspan fill={NARANJA}>Soft</tspan>
						</text>
					</g>
				</g>
			</svg>
		</AbsoluteFill>
	);
};
