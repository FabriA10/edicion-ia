import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import amplitudes from './amplitud.json';
import palabras from './palabras.json';
import {BitRig, BitRigPose} from '../bit/BitRig';
import {blendGestures, blinkAt, mix, mouthFrom, Gesture} from '../bit/bitMotion';

// Reel informativo «Dominio, hosting y web, explicados con una casa» (ZainSoft). Fondo crema, todo en código.
// Un solo mundo (terreno, casa, cartel, buzón) con una cámara que se acerca a cada pieza.
// Subtítulos con volumen (regla fija de ZainSoft). Logo: ícono original, «Zain» negro.
// Tiempos atados a las palabras de la voz (palabras.json). Mientras no llega la voz, palabras.json tiene tiempos
// ESTIMADOS (2,6 palabras/s) y HAY_VOZ = false. Desde el 2026-12-07 ya usa la voz real alineada.

const HAY_VOZ = true;
const FPS = 30;
const NARANJA = '#F2602E';
const CREMA = '#F5EFE6';
const TINTA = '#14151A';
const ROJO = '#D93025';
const VERDE_C = '#00A35C';
const GRIS_C = '#6B7280';
const PAPEL = '#FFFDF8';
const PARED = '#F3D9B8';
const TECHO = '#C8553D';
const PASTO = '#7BC47F';
const TIERRA = '#B98A62';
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
const VOZ_FIN = PAL.length ? PAL[PAL.length - 1].e : 38;

const T = (() => {
	const wDom = at('dominio');
	const wHost = at('hosting', wDom);
	const wMail = at('mail', wHost);
	const chino = at('chino', wMail);
	const casa1 = at('casa', chino);
	const dom = at('dominio', casa1 + 0.1);
	const escribe = at('escribe', dom);
	const llegar = at('llegar', escribe);
	const host = at('hosting', llegar);
	const terreno = at('terreno', host);
	const prendida = at('prendida', terreno);
	const dia = at('día', prendida);
	const web = at('web', dia);
	const casa2 = at('casa', web);
	const clientes = at('clientes', casa2);
	const recorren = at('recorren', clientes);
	const mail = at('mail', recorren);
	const buzon = at('buzón', mail);
	const nombre = at('nombre', buzon);
	const gmail = at('gmail', nombre);
	const sin1 = at('sin', gmail);
	const encuentran = at('encuentran', sin1);
	const sin2 = at('sin', encuentran);
	const casa3 = at('casa', sin2);
	const nosotros = at('nosotros', casa3);
	const todo = at('todo', nosotros);
	const guarda = at('guardalo', todo);
	const escribinos = at('escribinos', guarda);
	return {wDom, wHost, wMail, chino, casa1, dom, escribe, llegar, host, terreno, prendida, dia, web, casa2, clientes, recorren, mail, buzon, nombre, gmail, sin1, encuentran, sin2, casa3, nosotros, todo, guarda, escribinos};
})();
const END = VOZ_FIN + 1.4;
export const REEL_FRAMES = Math.ceil(END * FPS);

// Comienzo de cada parte (un poco antes de la palabra clave, cuando arranca la frase)
const P = {dom: T.dom - 0.3, host: T.host - 0.3, web: T.web - 0.3, mail: T.mail - 0.45, remate: T.sin1 - 0.1, cta: T.guarda - 0.2};

// ───────────────────────── Cámara (un mundo de 1080x1920; el foco va al centro de la pantalla en y 900)
type Cam = {s: number; x: number; y: number};
const GENERAL: Cam = {s: 1, x: 540, y: 900};
const CAMS: [number, Cam][] = [
	[0, GENERAL],
	[P.dom, {s: 1.5, x: 250, y: 930}],
	[P.host, {s: 1.18, x: 540, y: 1010}],
	[P.web, {s: 1.08, x: 540, y: 900}],
	[P.mail, {s: 1.45, x: 860, y: 930}],
	[P.remate, GENERAL],
	[P.cta, {s: 0.48, x: 540, y: 2050}],
];
const camara = (t: number): Cam => {
	let c = CAMS[0][1];
	for (let i = 1; i < CAMS.length; i++) {
		const [t0, d] = CAMS[i];
		const k = ramp(t, t0, t0 + 0.6);
		c = {s: mix(c.s, d.s, k), x: mix(c.x, d.x, k), y: mix(c.y, d.y, k)};
	}
	return c;
};

// ───────────────────────── Estado de cada pieza: 1 = armada, 0 = flotando como fantasma
// En el gancho la casa aparece completa (el resultado primero) y se desarma; después se arma pieza por pieza.
const DESARMA = () => T.casa1 + 0.85;
const armado = (t: number, tBuild: number) => {
	const entra = pop(t, T.casa1 - 0.05, 13);
	const sale = ramp(t, DESARMA(), DESARMA() + 0.45);
	const vuelve = pop(t, tBuild, 11);
	return t < tBuild ? entra * (1 - sale) : Math.min(1, vuelve);
};

// ───────────────────────── Gancho: palabras que se vuelven garabatos
const GLIFOS = '⌘∆§¥¶∑Ω≈#&%@¤ж∂';
const hash = (n: number) => {
	const x = Math.sin(n * 127.1) * 43758.5453;
	return x - Math.floor(x);
};
const Gancho: React.FC<{t: number}> = ({t}) => {
	const op = 1 - ramp(t, T.casa1 - 0.25, T.casa1 + 0.05);
	if (op <= 0) return null;
	const palabras3 = [
		{w: 'dominio', t0: T.wDom, y: 560},
		{w: 'hosting', t0: T.wHost, y: 720},
		{w: 'mail', t0: T.wMail, y: 880},
	];
	const raro = ramp(t, T.chino - 0.1, T.chino + 0.25);
	const temblor = raro > 0 ? Math.sin(t * 60) * 6 * raro : 0;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: op}}>
			{palabras3.map(({w, t0, y}, i) => {
				const p = pop(t, t0 - 0.05, 10);
				const letras = w.split('').map((ch, k) => (hash(k + i * 7 + Math.floor(t * 14)) < raro ? GLIFOS[Math.floor(hash(k * 3 + i + Math.floor(t * 14)) * GLIFOS.length)] : ch));
				return (
					<div key={w} style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 'bold', fontSize: 130, color: raro > 0.5 ? GRIS_C : TINTA, transform: `translate(${temblor * (i % 2 ? 1 : -1)}px, ${(1 - p) * -160}px) scale(${0.6 + 0.4 * p}) rotate(${(i - 1) * 3 * raro}deg)`, opacity: Math.min(1, p * 2), textShadow: volumen(TINTA, 5)}}>
						{letras.join('')}
					</div>
				);
			})}
		</div>
	);
};

// ───────────────────────── Piezas del mundo
const Terreno: React.FC<{t: number; k: number; apagado: number}> = ({t, k, apagado}) => {
	// k: 0 = gris y chato (fantasma), 1 = encendido
	const verde = k * (1 - apagado);
	const led = k > 0.5 && Math.floor(t * 2.2) % 2 === 0 ? 1 : 0.35;
	return (
		<g opacity={0.35 + 0.65 * Math.max(k, 0.25)}>
			<ellipse cx={540} cy={1170} rx={330} ry={26} fill="rgba(58,42,32,0.18)" />
			<path d="M230 1090 Q540 1060 850 1090 L830 1160 Q540 1180 250 1160 Z" fill={verde > 0.02 ? TIERRA : '#C9C2B6'} />
			<path d="M230 1090 Q540 1060 850 1090 Q540 1110 230 1090 Z" fill={verde > 0.02 ? PASTO : '#D8D2C7'} opacity={0.4 + 0.6 * verde} />
			{verde > 0.02 &&
				[290, 380, 470, 610, 700, 790].map((x, i) => (
					<path key={i} d={`M${x} 1088 l6 -${10 + (i % 3) * 5} l6 ${10 + (i % 3) * 5}`} stroke="#4E9A55" strokeWidth={4} fill="none" opacity={verde} />
				))}
			{/* enchufe con luz: «prendido todo el día» */}
			<g transform="translate(800 1128)" opacity={k}>
				<rect x={-26} y={-16} width={52} height={32} rx={8} fill={TINTA} />
				<circle cx={12} cy={0} r={7} fill={VERDE_C} opacity={led} />
				<path d="M-26 0 C -70 0, -60 40, -110 40" stroke={TINTA} strokeWidth={6} fill="none" />
			</g>
		</g>
	);
};

const Casa: React.FC<{t: number; k: number[]; apagado: number; puerta: number}> = ({t, k, apagado, puerta}) => {
	// k: [paredes, techo, puerta, ventanas] con caída escalonada; 0 = flotando arriba, transparente
	const pieza = (i: number) => {
		const v = k[i];
		const flota = Math.sin(t * 2 + i) * 10;
		return {transform: `translate(0px, ${(1 - v) * (-150 - i * 20) + (v < 0.99 ? flota * (1 - v) : 0)}px) rotate(${(1 - v) * (i % 2 ? 9 : -9)}deg)`, opacity: 0.16 + 0.84 * v};
	};
	const gris = apagado > 0 ? `grayscale(${apagado})` : undefined;
	return (
		<g style={{filter: gris}}>
			{/* paredes = ventana de navegador */}
			<g style={{...pieza(0), transformOrigin: '540px 920px', transformBox: 'view-box'}}>
				<rect x={340} y={770} width={400} height={312} rx={10} fill={PARED} stroke={TINTA} strokeWidth={6} />
				<rect x={340} y={770} width={400} height={44} rx={10} fill="#E9C9A0" stroke={TINTA} strokeWidth={6} />
				{[372, 400, 428].map((x, i) => (
					<circle key={x} cx={x} cy={792} r={8} fill={[ROJO, '#F5B83D', VERDE_C][i]} />
				))}
			</g>
			{/* techo */}
			<g style={{...pieza(1), transformOrigin: '540px 690px', transformBox: 'view-box'}}>
				<path d="M310 776 L540 610 L770 776 Z" fill={TECHO} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
				<rect x={640} y={640} width={40} height={80} fill={TECHO} stroke={TINTA} strokeWidth={6} />
			</g>
			{/* ventanas con bloques de una web */}
			<g style={{...pieza(3), transformOrigin: '540px 900px', transformBox: 'view-box'}}>
				{[372, 608].map((x) => (
					<g key={x}>
						<rect x={x} y={840} width={100} height={110} rx={8} fill={PAPEL} stroke={TINTA} strokeWidth={5} />
						<rect x={x + 12} y={852} width={76} height={14} rx={4} fill={TINTA} opacity={0.75} />
						<rect x={x + 12} y={874} width={76} height={40} rx={5} fill="#F9C9A8" />
						<rect x={x + 26} y={922} width={48} height={16} rx={8} fill={NARANJA} />
					</g>
				))}
			</g>
			{/* puerta */}
			<g style={{...pieza(2), transformOrigin: '540px 1000px', transformBox: 'view-box'}}>
				<rect x={496} y={930} width={88} height={152} rx={8} fill="#3A2A20" />
				<g style={{transform: `scaleX(${1 - 0.75 * puerta})`, transformOrigin: '496px 1006px', transformBox: 'view-box'}}>
					<rect x={496} y={930} width={88} height={152} rx={8} fill={NARANJA} stroke={TINTA} strokeWidth={6} />
					<circle cx={568} cy={1010} r={7} fill={TINTA} />
				</g>
			</g>
		</g>
	);
};

const Cartel: React.FC<{t: number; k: number; apagado: number}> = ({t, k, apagado}) => {
	const dom = 'tunegocio.com';
	// en el gancho (casa completa) el cartel ya tiene la dirección; después se escribe letra por letra
	const n = t < DESARMA() + 0.5 ? dom.length : Math.round(interpolate(t, [T.escribe - 0.35, T.escribe + 0.6], [0, dom.length], cl));
	const cursor = Math.floor(t * 3) % 2 === 0 && n < dom.length && t > T.dom ? '|' : '';
	const flota = (1 - k) * (-200 + Math.sin(t * 2.3) * 10);
	const flecha = pop(t, T.llegar - 0.1, 11);
	return (
		<g style={{transform: `translate(0px, ${flota}px)`, opacity: 0.25 + 0.75 * k, filter: apagado > 0 ? `grayscale(${apagado}) brightness(${1 - 0.35 * apagado})` : undefined}}>
			<rect x={216} y={900} width={14} height={190} rx={6} fill="#6B5B4E" />
			<rect x={124} y={846} width={208} height={88} rx={14} fill="#2E6B4F" stroke={TINTA} strokeWidth={6} />
			<rect x={135} y={857} width={186} height={66} rx={8} fill="none" stroke="#E8F1EA" strokeWidth={3} />
			<text x={228} y={899} textAnchor="middle" fontFamily={MONO} fontWeight="bold" fontSize={24} fill="#FFFFFF">
				{dom.slice(0, n) + cursor}
			</text>
			{flecha > 0 && (
				<g style={{transform: `scale(${flecha})`, transformOrigin: '380px 960px', transformBox: 'view-box'}} opacity={1 - ramp(t, P.host, P.host + 0.3)}>
					<path d="M300 960 C 330 990, 360 1000, 400 995" stroke={NARANJA} strokeWidth={8} fill="none" strokeLinecap="round" />
					<path d="M382 978 L404 995 L380 1012" stroke={NARANJA} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				</g>
			)}
		</g>
	);
};

const Buzon: React.FC<{t: number; k: number; apagado: number}> = ({t, k, apagado}) => {
	const flota = (1 - k) * (-220 + Math.sin(t * 2.1 + 1) * 10);
	const bandera = ramp(t, T.buzon + 0.2, T.buzon + 0.5);
	return (
		<g style={{transform: `translate(0px, ${flota}px)`, opacity: 0.25 + 0.75 * k, filter: apagado > 0 ? `grayscale(${apagado})` : undefined}}>
			<rect x={853} y={960} width={14} height={130} rx={6} fill="#6B5B4E" />
			<path d="M800 900 Q800 860 840 860 L880 860 Q920 860 920 900 L920 968 L800 968 Z" fill="#3D7CC9" stroke={TINTA} strokeWidth={6} />
			<rect x={812} y={918} width={60} height={10} rx={5} fill={TINTA} />
			<g style={{transform: `rotate(${-80 * bandera}deg)`, transformOrigin: '920px 950px', transformBox: 'view-box'}}>
				<rect x={918} y={890} width={10} height={60} fill="#6B5B4E" />
				<rect x={928} y={890} width={30} height={22} fill={ROJO} />
			</g>
		</g>
	);
};

// Sobres de la parte 4: el del dominio entra al buzón; el genérico se tacha y se va
const Sobre: React.FC<{x: number; y: number; txt: string; color: string; tachado?: number; s?: number; r?: number; op?: number}> = ({x, y, txt, color, tachado = 0, s = 1, r = 0, op = 1}) => (
	<g style={{transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`, transformBox: 'view-box'}} opacity={op}>
		<rect x={-150} y={-60} width={300} height={120} rx={12} fill={color} stroke={TINTA} strokeWidth={5} />
		<path d="M-150 -60 L0 10 L150 -60" stroke={TINTA} strokeWidth={5} fill="none" strokeLinejoin="round" />
		<rect x={-140} y={70} width={280} height={40} rx={10} fill={PAPEL} stroke={TINTA} strokeWidth={4} />
		<text x={0} y={98} textAnchor="middle" fontFamily={MONO} fontWeight="bold" fontSize={19} fill={TINTA}>
			{txt}
		</text>
		{tachado > 0 && <line x1={-150} y1={90} x2={-150 + 300 * tachado} y2={90} stroke={ROJO} strokeWidth={7} strokeLinecap="round" />}
	</g>
);
const Sobres: React.FC<{t: number}> = ({t}) => {
	if (t < T.buzon - 0.4 || t > T.sin1 + 0.3) return null;
	const llega = ramp(t, T.buzon - 0.35, T.buzon + 0.35);
	const entra = ramp(t, T.nombre - 0.1, T.nombre + 0.35);
	const gris = pop(t, T.gmail - 0.35, 11);
	const tacha = ramp(t, T.gmail + 0.05, T.gmail + 0.35);
	const cae = ramp(t, T.gmail + 0.5, T.gmail + 1.0);
	const fuera = 1 - ramp(t, T.sin1 - 0.1, T.sin1 + 0.3);
	return (
		<g opacity={fuera}>
			<Sobre x={mix(1150, 860, llega)} y={mix(620, 760, llega) + entra * 150} txt="hola@tunegocio.com" color="#FFF4D6" s={1 - entra * 0.7} r={mix(-14, 0, llega)} op={1 - ramp(t, T.nombre + 0.2, T.nombre + 0.4)} />
			{gris > 0 && <Sobre x={1010} y={mix(700, 1300, cae)} txt="minegocio1987@..." color="#D9D6D0" tachado={tacha} s={gris * 0.85} r={cae * 25} op={1 - cae} />}
		</g>
	);
};

// Sol y luna cruzando el cielo: «prendida todo el día»
const Cielo: React.FC<{t: number}> = ({t}) => {
	const op = vis(t, T.prendida - 0.3, P.web + 0.2, 0.25, 0.3);
	if (op <= 0) return null;
	const k = ramp(t, T.prendida - 0.2, T.dia + 0.5);
	const ang = (a: number) => ({x: 540 - Math.cos(a) * 300, y: 820 - Math.sin(a) * 170});
	const sol = ang(Math.PI * Math.min(1, k * 2));
	const luna = ang(Math.PI * Math.max(0, k * 2 - 1));
	return (
		<g opacity={op}>
			{k < 0.5 && <circle cx={sol.x} cy={sol.y} r={34} fill="#F5B83D" stroke={TINTA} strokeWidth={4} />}
			{k >= 0.5 && (
				<g transform={`translate(${luna.x} ${luna.y})`}>
					<circle r={30} fill="#E8E4F5" stroke={TINTA} strokeWidth={4} />
					<circle cx={12} cy={-8} r={26} fill={CREMA} />
				</g>
			)}
		</g>
	);
};

// Tildes del remate: las cuatro piezas listas
const Tilde: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) =>
	p > 0 ? (
		<g style={{transform: `translate(${x}px, ${y}px) scale(${p})`, transformBox: 'view-box'}}>
			<circle r={34} fill={VERDE_C} stroke="#fff" strokeWidth={6} />
			<path d="M-16 1 L-5 12 L17 -12" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		</g>
	) : null;

const Mundo: React.FC<{t: number}> = ({t}) => {
	const c = camara(t);
	const sinDir = vis(t, T.sin1 - 0.05, T.encuentran + 0.45, 0.12, 0.25);
	const tiembla = t > T.sin2 - 0.05 && t < T.casa3 + 0.35 ? Math.sin(t * 70) * 7 : 0;
	const kTerreno = armado(t, T.terreno - 0.15);
	const kCartel = armado(t, T.dom - 0.1);
	const kBuzon = armado(t, T.buzon - 0.2);
	const kCasa = [0, 1, 2, 3].map((i) => armado(t, T.casa2 - 0.45 + i * 0.16));
	const puerta = ramp(t, T.clientes - 0.1, T.clientes + 0.3) * (1 - ramp(t, T.mail - 0.2, T.mail + 0.1));
	const tildes = [T.todo - 0.25, T.todo - 0.1, T.todo + 0.05, T.todo + 0.2];
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<g transform={`translate(${540 - c.x * c.s + tiembla} ${900 - c.y * c.s}) scale(${c.s})`}>
				<Cielo t={t} />
				<Terreno t={t} k={kTerreno} apagado={0} />
				<Casa t={t} k={kCasa} apagado={sinDir} puerta={puerta} />
				<Cartel t={t} k={kCartel} apagado={sinDir} />
				<Buzon t={t} k={kBuzon} apagado={sinDir} />
				<Sobres t={t} />
				<Tilde x={228} y={815} p={pop(t, tildes[0], 10)} />
				<Tilde x={540} y={1150} p={pop(t, tildes[1], 10)} />
				<Tilde x={540} y={600} p={pop(t, tildes[2], 10)} />
				<Tilde x={860} y={840} p={pop(t, tildes[3], 10)} />
			</g>
		</svg>
	);
};

// ───────────────────────── Rótulo fijo de cada parte
const PARTES = [
	{t0: P.dom, t1: P.host, n: '1/4', txt: 'dominio', igual: 'la dirección'},
	{t0: P.host, t1: P.web, n: '2/4', txt: 'hosting', igual: 'el terreno'},
	{t0: P.web, t1: P.mail, n: '3/4', txt: 'web', igual: 'la casa'},
	{t0: P.mail, t1: P.remate, n: '4/4', txt: 'mail', igual: 'el buzón'},
];
const Rotulo: React.FC<{t: number}> = ({t}) => {
	const parte = PARTES.find((p) => t >= p.t0 - 0.05 && t < p.t1);
	if (!parte) return null;
	const op = vis(t, parte.t0 - 0.05, parte.t1, 0.15, 0.2);
	const p = pop(t, parte.t0 - 0.05, 11);
	const igual = pop(t, parte.t0 + 0.6, 12);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 285, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: op}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '14px 34px', borderRadius: 60, background: PAPEL, boxShadow: '0 12px 28px rgba(58,42,32,0.16)', transform: `scale(${0.7 + 0.3 * p})`}}>
				<span style={{fontFamily: FONT, fontWeight: 'bold', fontSize: 58, color: NARANJA, textShadow: volumen(NARANJA, 4)}}>{parte.n}</span>
				<span style={{fontFamily: FONT, fontWeight: 'bold', fontSize: 58, color: TINTA}}>{parte.txt}</span>
			</div>
			<div style={{marginTop: 14, fontFamily: FONT, fontWeight: 'bold', fontSize: 44, color: VERDE_C, transform: `scale(${igual})`}}>= {parte.igual}</div>
		</div>
	);
};

const Destello: React.FC<{t: number; t0: number}> = ({t, t0}) => {
	const d = t > t0 - 0.15 && t < t0 + 0.45 ? Math.sin(((t - (t0 - 0.15)) / 0.6) * Math.PI) * 0.5 : 0;
	return d > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(255,250,240,${d})`}} /> : null;
};

// ───────────────────────── Cierre
const IcoGuardar: React.FC<{lleno: number}> = ({lleno}) => (
	<svg width={120} height={136} viewBox="-50 -58 100 116">
		<defs>
			<clipPath id="marca">
				<path d="M-34 -52 H34 Q40 -52 40 -46 V52 L0 26 L-40 52 V-46 Q-40 -52 -34 -52 Z" />
			</clipPath>
		</defs>
		<g clipPath="url(#marca)">
			<rect x={-50} y={-58} width={100} height={116} fill={PAPEL} />
			<rect x={-50} y={58 - 116 * lleno} width={100} height={116} fill={NARANJA} />
		</g>
		<path d="M-34 -52 H34 Q40 -52 40 -46 V52 L0 26 L-40 52 V-46 Q-40 -52 -34 -52 Z" fill="none" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
	</svg>
);
const Cierre: React.FC<{t: number}> = ({t}) => {
	if (t < P.cta) return null;
	const guardar = pop(t, T.guarda - 0.15, 10);
	const lleno = ramp(t, T.guarda, T.guarda + 0.5);
	const logo = pop(t, T.escribinos - 0.45, 11);
	const dm = pop(t, T.escribinos, 10);
	const ig = pop(t, T.escribinos + 0.45, 10);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, transform: `scale(${guardar})`}}>
				<IcoGuardar lleno={lleno} />
				<span style={{fontFamily: FONT, fontWeight: 'bold', fontSize: 62, color: TINTA}}>guardalo</span>
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<g transform={`translate(492 940) scale(${0.62 * (0.7 + 0.3 * logo)})`} opacity={Math.min(1, logo * 2)}>
					{/* logo oficial: ícono negro con Z blanca y S naranja; sobre fondo claro «Zain» va en negro */}
					<rect x={-330} y={-80} width={160} height={160} rx={36} fill={TINTA} />
					<text x={-298} y={34} fontSize={92} fontFamily={FONT} fontWeight="bold" fill="#fff">
						Z
					</text>
					<text x={-246} y={34} fontSize={92} fontFamily={FONT} fontWeight="bold" fill={NARANJA}>
						S
					</text>
					<text x={-140} y={36} fontSize={118} fontFamily={FONT} fontWeight="bold">
						<tspan fill={TINTA}>Zain</tspan>
						<tspan fill={NARANJA}>Soft</tspan>
					</text>
				</g>
				<g transform={`translate(540 1075) scale(${dm})`}>
					<rect x={-290} y={-62} width={580} height={124} rx={62} fill={NARANJA} />
					<text y={20} textAnchor="middle" fontSize={56} fontFamily={FONT} fontWeight="bold" fill="#fff">
						Escribinos por DM
					</text>
				</g>
				<g transform={`translate(540 1205) scale(${ig})`}>
					<text textAnchor="middle" fontSize={52} fontFamily={FONT} fontWeight="bold" fill={TINTA}>
						@zainsoft_
					</text>
				</g>
			</svg>
		</div>
	);
};

// ───────────────────────── Subtítulos con volumen (fondo claro)
const PROFUNDIDAD: Record<string, string> = {[TINTA]: '#8A8173', [NARANJA]: '#A8401C', [VERDE_C]: '#006B3C', [ROJO]: '#8E1B12'};
function volumen(color: string, capas = 7) {
	const d = PROFUNDIDAD[color] ?? '#8A8173';
	const pasos = Array.from({length: capas}, (_, i) => `${i + 1}px ${i + 1}px 0 ${d}`);
	return [...pasos, `${capas + 2}px ${capas + 4}px 14px rgba(58,42,32,0.35)`].join(', ');
}
const FUNC = new Set(['de', 'que', 'y', 'en', 'un', 'una', 'el', 'la', 'los', 'a', 'por', 'te', 'se', 'le', 'es', 'no', 'lo', 'tu', 'tus', 'con', 'o', 'para', 'del', 'qué', 'al', 'sin', 'ni', 'ya', 'nos']);
const NOMBRES: Record<string, string> = {dm: 'dm', gmail: 'gmail'};
const ROJAS = new Set(['chino']);
const NARANJAS = new Set(['dominio', 'hosting', 'web', 'mail', 'dm', 'guardalo']);
const VERDES = new Set(['dirección', 'terreno', 'casa', 'buzón']);
type Cue = {s: number; e: number; words: {t: string; color: string}[]};
const CUES: Cue[] = (() => {
	const out: Cue[] = [];
	let cur: typeof PAL = [];
	const flush = () => {
		if (!cur.length) return;
		out.push({
			s: cur[0].s,
			e: cur[cur.length - 1].e,
			words: cur.map((w) => {
				const n = limpia(w.t);
				// las preguntas llevan ¿? (criterio/subtitulos.md); el resto de la puntuación se saca
				const crudo = w.t.trim();
				const abre = crudo.startsWith('¿') ? '¿' : '';
				const cierra = crudo.endsWith('?') ? '?' : '';
				return {t: abre + (NOMBRES[n] ?? n) + cierra, color: ROJAS.has(n) ? ROJO : NARANJAS.has(n) ? NARANJA : VERDES.has(n) ? VERDE_C : TINTA};
			}),
		});
		cur = [];
	};
	PAL.forEach((w, i) => {
		cur.push(w);
		const nxt = PAL[i + 1];
		const len = cur.map((x) => x.t).join(' ').length;
		const lleno = cur.length >= 3 || (cur.length >= 2 && len > 16);
		const antesDeYO = nxt && ['y', 'o'].includes(limpia(nxt.t)) && cur.length >= 2;
		if (/[.?,:!…]$/.test(w.t) || !nxt || cur.length >= 4 || antesDeYO || (lleno && !FUNC.has(limpia(w.t)))) flush();
	});
	out.forEach((c, i) => {
		const n = out[i + 1];
		c.e = n && n.s - c.e < 0.45 ? n.s : c.e + 0.2;
	});
	return out;
})();
const Subtitulos: React.FC<{t: number}> = ({t}) => {
	// en el gancho las palabras ya están gigantes en pantalla: el subtítulo arranca en «¿te suena a chino?»
	if (t < T.chino - 0.6) return null;
	const cue = CUES.find((c) => t >= c.s && t < c.e);
	if (!cue) return null;
	const p = spring({frame: (t - cue.s) * FPS, fps: FPS, config: {damping: 11, stiffness: 220}});
	const len = cue.words.map((w) => w.t).join(' ').length;
	const size = Math.max(56, Math.min(88, 88 - Math.max(0, len - 13) * 2.4));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1222, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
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

// ───────────────────────── Bit
const S_BIT = 0.34;
const BIT_FLOOR = 1650;
const BIT_X = 200;
const BitLayer: React.FC<{t: number; frame: number}> = ({t, frame}) => {
	const GEST: [number, Gesture][] = [
		[0, 'think'], [T.casa1 - 0.1, 'celebrate'], [T.casa1 + 0.7, 'rest'], [P.dom, 'point'], [T.llegar + 0.4, 'rest'],
		[T.terreno - 0.1, 'celebrate'], [T.prendida + 0.3, 'rest'], [T.clientes - 0.2, 'wave'], [T.recorren + 0.5, 'rest'],
		[T.buzon - 0.1, 'point'], [T.gmail + 0.4, 'think'], [P.remate + 0.3, 'rest'], [T.todo - 0.2, 'celebrate'],
		[P.cta + 0.2, 'rest'], [T.guarda - 0.1, 'point'], [VOZ_FIN + 0.1, 'wave'],
	];
	const mouth = HAY_VOZ && t < VOZ_FIN ? mouthFrom(amplitudes as number[], frame) : 0;
	const blink = blinkAt(t, [1.9, 5.6, 9.3, 13.0, 16.8, 20.5, 24.1, 27.8, 31.4, 35.0]);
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
	// en el gancho, signos de pregunta sobre Bit
	const duda = vis(t, 0.2, T.casa1 - 0.05, 0.2, 0.2);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<radialGradient id="sombraBit">
					<stop offset="0%" stopColor="#3a2a20" stopOpacity={0.5} />
					<stop offset="60%" stopColor="#3a2a20" stopOpacity={0.22} />
					<stop offset="100%" stopColor="#3a2a20" stopOpacity={0} />
				</radialGradient>
			</defs>
			<ellipse cx={BIT_X} cy={BIT_FLOOR + 4} rx={((115 * S_BIT) / 0.4) * 1.25} ry={((16 * S_BIT) / 0.4) * 1.6} fill="url(#sombraBit)" />
			<g transform={`translate(${BIT_X} ${BIT_FLOOR}) scale(${S_BIT})`}>
				<BitRig pose={pose} />
			</g>
			{duda > 0 &&
				[0, 1, 2].map((i) => (
					<text key={i} x={BIT_X + 125 + i * 46} y={BIT_FLOOR - 205 - (i % 2) * 40 + Math.sin(t * 4 + i) * 8} fontFamily={FONT} fontWeight="bold" fontSize={64 - i * 8} fill={NARANJA} opacity={duda} style={{textShadow: volumen(NARANJA, 3)}}>
						?
					</text>
				))}
		</svg>
	);
};

// ───────────────────────── Composición
const sfx = (): {t: number; f: string; v: number; d: number}[] => [
	{t: T.wDom - 0.05, f: 'poof.aac', v: 0.06, d: 15},
	{t: T.wHost - 0.05, f: 'poof.aac', v: 0.06, d: 15},
	{t: T.wMail - 0.05, f: 'poof.aac', v: 0.06, d: 15},
	{t: P.mail - 0.2, f: 'whoosh_suave_earshot.aac', v: 0.05, d: 20},
	{t: T.chino - 0.1, f: 'Glitch.aac', v: 0.05, d: 20},
	{t: T.casa1 - 0.05, f: 'flash.aac', v: 0.07, d: 30},
	{t: DESARMA(), f: 'Paper in Air.aac', v: 0.06, d: 30},
	{t: T.escribe - 0.35, f: 'Marker.aac', v: 0.06, d: 30},
	{t: T.terreno - 0.15, f: 'Stone motion.aac', v: 0.07, d: 15},
	{t: T.prendida - 0.1, f: 'Electricity.aac', v: 0.04, d: 20},
	{t: T.casa2 - 0.45, f: 'poof.aac', v: 0.06, d: 12},
	{t: T.casa2 - 0.29, f: 'poof.aac', v: 0.06, d: 12},
	{t: T.casa2 - 0.13, f: 'poof.aac', v: 0.06, d: 12},
	{t: T.casa2 + 0.03, f: 'poof.aac', v: 0.06, d: 12},
	{t: T.buzon - 0.35, f: 'Paper in Air.aac', v: 0.07, d: 30},
	{t: T.gmail + 0.05, f: 'Marker.aac', v: 0.05, d: 15},
	{t: T.sin1 - 0.05, f: 'Stone motion.aac', v: 0.07, d: 15},
	{t: T.sin2 - 0.05, f: 'Stone motion.aac', v: 0.07, d: 15},
	{t: T.todo - 0.25, f: 'flash.aac', v: 0.08, d: 40},
	{t: T.guarda, f: 'poof.aac', v: 0.07, d: 20},
	{t: T.escribinos - 0.45, f: 'flash.aac', v: 0.08, d: 40},
];

export const CasaReel: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	return (
		<AbsoluteFill style={{background: CREMA, overflow: 'hidden'}}>
			<style>{`@font-face { font-family: 'HandoBold'; src: url('${staticFile('Hando.otf')}') format('opentype'); font-weight: bold; }`}</style>
			{HAY_VOZ && <Audio src={staticFile('voz_master.wav')} volume={1} />}
			{sfx().map((s, i) => (
				<Sequence key={i} from={Math.max(0, Math.round(s.t * FPS))} durationInFrames={s.d}>
					<Audio src={staticFile(s.f)} volume={s.v} />
				</Sequence>
			))}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, rgba(242,96,46,0.16) 0%, rgba(245,239,230,0) 62%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.8}}>
				<defs>
					<pattern id="rejilla" width={90} height={90} patternUnits="userSpaceOnUse">
						<path d="M90 0 H0 V90" fill="none" stroke="#E4DACB" strokeWidth={2} />
					</pattern>
				</defs>
				<rect width={1080} height={1920} fill="url(#rejilla)" />
			</svg>

			{/* visuales recreados en cada cuadro (key={frame}); el audio queda fuera */}
			<AbsoluteFill key={frame}>
				{t >= T.casa1 - 0.1 && <Mundo t={t} />}
				<Gancho t={t} />
				<Rotulo t={t} />
				<Destello t={t} t0={T.casa1} />
				<Destello t={t} t0={T.todo - 0.2} />
				<Cierre t={t} />
				<BitLayer t={t} frame={frame} />
				<Subtitulos t={t} />
			</AbsoluteFill>

			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none', background: `rgba(245,239,230,${0.003 + (frame % 2) * 0.004})`}} />
		</AbsoluteFill>
	);
};

// ───────────────────────── Portada 9:16 (lo importante dentro del 3:4 central, y 240-1680)
export const CasaPortada: React.FC = () => {
	const t = T.nosotros; // la casa completa y en color, antes de los tildes
	return (
		<AbsoluteFill style={{background: CREMA, overflow: 'hidden'}}>
			<style>{`@font-face { font-family: 'HandoBold'; src: url('${staticFile('Hando.otf')}') format('opentype'); font-weight: bold; }`}</style>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, rgba(242,96,46,0.16) 0%, rgba(245,239,230,0) 62%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.8}}>
				<defs>
					<pattern id="rejilla" width={90} height={90} patternUnits="userSpaceOnUse">
						<path d="M90 0 H0 V90" fill="none" stroke="#E4DACB" strokeWidth={2} />
					</pattern>
				</defs>
				<rect width={1080} height={1920} fill="url(#rejilla)" />
			</svg>
			<AbsoluteFill style={{transform: 'translateY(170px)'}}>
				<Mundo t={t} />
			</AbsoluteFill>
			<BitLayer t={t} frame={Math.round(t * FPS)} />
			<div style={{position: 'absolute', top: 300, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 'bold', color: TINTA}}>
				<div style={{fontSize: 118, lineHeight: 1.05, letterSpacing: -2}}>
					tu <span style={{color: NARANJA}}>web</span> es
					<br />
					una casa
				</div>
				<div style={{marginTop: 26, fontSize: 44, color: '#6B7280'}}>dominio, hosting y mail, explicados fácil</div>
			</div>
		</AbsoluteFill>
	);
};
