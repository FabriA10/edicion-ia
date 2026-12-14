import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import amplitudes from './amplitud.json';
import palabras from './palabras.json';
import {BitRig, BitRigPose} from '../bit/BitRig';
import {blendGestures, blinkAt, mix, mouthFrom, Gesture} from '../bit/bitMotion';

// Reel de alerta «3 señales de que un mail es falso» (ZainSoft). Fondo oscuro, todo en código.
// Un solo mundo: un celular con UN mail falso «de Mercado Pago» (solo el nombre escrito: sin logo, sin sus colores ni
// su diseño). La cámara se acerca a cada señal y cada una queda marcada en rojo; al final, sello «FALSO».
// Tiempos atados a la voz real (palabras.json: guion exacto alineado con whisper, alinear-con-whisper.py).

const FPS = 30;
const FONDO = '#0E0F13';
const REJILLA = '#1B1D23';
const NARANJA = '#F2602E';
const BLANCO = '#FFFFFF';
const ROJO = '#FF4D4D';
const VERDE = '#00FF88';
const AMARILLO = '#FFE600';
const MARCO = '#1A1C22';
const PANTALLA = '#F4F5F7';
const TXT = '#1F2329';
const GRIS = '#8A909C';
const FONT = "HandoBold, 'Segoe UI', Arial, sans-serif";
const UI = "'Segoe UI', Arial, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";
const CW = 0.55; // ancho de un carácter de Consolas, en em

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: ease});
const vis = (t: number, a: number, b: number, fi = 0.25, fo = 0.25) => interpolate(t, [a, a + fi, b - fo, b], [0, 1, 1, 0], cl);
const pop = (t: number, t0: number, damping = 12) => (t < t0 ? 0 : spring({frame: (t - t0) * FPS, fps: FPS, config: {damping, stiffness: 150}}));

// ───────────────────────── Tiempos atados a la voz
type W = {text: string; startMs: number; endMs: number};
const PAL = (palabras as W[]).map((w) => ({t: w.text.trim(), s: w.startMs / 1000, e: w.endMs / 1000}));
const limpia = (w: string) => w.toLowerCase().replace(/[¿?¡!.,:;…«»]/g, '');
const at = (p: string, desde = 0) => PAL.find((w) => w.s >= desde - 0.01 && limpia(w.t) === limpia(p))?.s ?? desde;
const VOZ_FIN = PAL.length ? PAL[PAL.length - 1].e : 38;
const T = (() => {
	const bloquea = at('bloquea');
	const para = at('pará', bloquea);
	const tres = at('tres', para);
	const uno = at('uno', tres);
	const pero = at('pero', uno);
	const cero = at('cero', pero);
	const xyz = at('xyz', cero);
	const dos = at('dos', xyz);
	const ultimo = at('último', dos);
	const bloquea2 = at('bloquea', ultimo);
	const pienses = at('pienses', bloquea2);
	const tres2 = at('tres', pienses);
	const link = at('link', tres2);
	const mantenes = at('mantenés', link);
	const real = at('real', mantenes);
	const otra = at('otra', real);
	const si = at('si', otra);
	const falso = at('falso', si);
	const toques = at('toques', falso);
	const entra = at('entrá', toques);
	const app = at('app', entra);
	const guarda = at('guardalo', app);
	const mandaselo = at('mandáselo', guarda);
	return {bloquea, para, tres, uno, pero, cero, xyz, dos, ultimo, bloquea2, pienses, tres2, link, mantenes, real, otra, si, falso, toques, entra, app, guarda, mandaselo};
})();
const P = {uno: T.uno - 0.15, dos: T.dos - 0.15, tres: T.tres2 - 0.15, remate: T.si - 0.15, cta: T.guarda - 0.25};
const X1 = T.xyz + 0.55; // ✗ de cada señal
const X2 = T.pienses + 0.4;
const X3 = T.otra + 0.3;
export const END = VOZ_FIN + 1.5;
export const REEL_FRAMES = Math.ceil(END * FPS);

// ───────────────────────── Cámara (coordenadas del mundo = las del celular)
type Cam = {s: number; fx: number; fy: number; Y: number};
const ID: Cam = {s: 1, fx: 540, fy: 810, Y: 810};
const CAMS: [number, Cam, number][] = [
	[0, ID, 0.01],
	[2.25, {s: 1.13, fx: 540, fy: 900, Y: 860}, Math.max(0.5, T.para - 2.25)],
	[T.para + 0.75, ID, 0.8],
	[P.uno, {s: 1.55, fx: 540, fy: 728, Y: 800}, 0.6],
	[P.dos, {s: 1.5, fx: 540, fy: 640, Y: 760}, 0.6],
	[P.tres, {s: 1.4, fx: 540, fy: 960, Y: 860}, 0.6],
	[P.remate, ID, 0.6],
	[P.cta, {s: 0.46, fx: 540, fy: 810, Y: 560}, 0.7],
];
const camAt = (t: number): Cam => {
	let c = CAMS[0][1];
	for (const [t0, k, d] of CAMS) {
		if (t < t0) break;
		const e = ramp(t, t0, t0 + d);
		c = {s: mix(c.s, k.s, e), fx: mix(c.fx, k.fx, e), fy: mix(c.fy, k.fy, e), Y: mix(c.Y, k.Y, e)};
	}
	return c;
};

// ───────────────────────── Celular realista: pantalla bloqueada → bandeja de entrada → mail abierto
// Estilo de app de correo moderna, genérica: sin logo de Gmail ni de Mercado Pago (solo el nombre escrito).
const SX = 272, SY = 462, SW = 536, SH = 696; // pantalla
const T_BANDEJA = 0.95; // se desbloquea y aparece la bandeja
const T_TOQUE = 1.75; // el dedo toca el mail
const T_ABRE = 1.9; // se abre el mail

const BarraEstado: React.FC<{color: string}> = ({color}) => (
	<g>
		<text x={304} y={494} fontFamily={UI} fontSize={20} fontWeight={600} fill={color}>
			9:41
		</text>
		{[0, 1, 2, 3].map((i) => (
			<rect key={i} x={694 + i * 7} y={488 - i * 4} width={5} height={6 + i * 4} rx={1} fill={color} />
		))}
		<path d="M734 482 Q745 472 756 482 M738 486 Q745 480 752 486" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
		<circle cx={745} cy={490} r={2.4} fill={color} />
		<rect x={764} y={479} width={28} height={14} rx={4} fill="none" stroke={color} strokeWidth={2} />
		<rect x={767} y={482} width={19} height={8} rx={2} fill={color} />
		<rect x={793} y={483} width={2.5} height={6} rx={1} fill={color} />
	</g>
);

const Letra: React.FC<{x: number; y: number; r: number; l: string; c: string}> = ({x, y, r, l, c}) => (
	<g transform={`translate(${x} ${y})`}>
		<circle r={r} fill={c} />
		<text y={r * 0.36} textAnchor="middle" fontFamily={UI} fontSize={r * 1.05} fontWeight={600} fill="#fff">
			{l}
		</text>
	</g>
);

const BANDEJA: {de: string; l: string; c: string; hora: string; asunto: string; prev: string; nuevo?: boolean}[] = [
	{de: 'Mercado Pago', l: 'M', c: '#7E57C2', hora: '9:41', asunto: 'ÚLTIMO AVISO: tu cuenta se bloq…', prev: 'Detectamos actividad inusual en tu…', nuevo: true},
	{de: 'Tienda Online', l: 'T', c: '#00897B', hora: '8:15', asunto: 'Tu pedido está en camino', prev: 'Llega entre el martes y el miérco…'},
	{de: 'Grupo del fútbol', l: 'G', c: '#F4511E', hora: 'ayer', asunto: '¿Jugamos el jueves?', prev: 'Somos 8, falta uno. ¿Quién se su…'},
	{de: 'Club de lectura', l: 'C', c: '#3949AB', hora: 'ayer', asunto: 'Novedades de diciembre', prev: 'Los libros del mes y el próximo e…'},
	{de: 'Facturas', l: 'F', c: '#6D4C41', hora: '12 dic', asunto: 'Tu resumen de noviembre', prev: 'Ya podés ver tu resumen en línea…'},
	{de: 'Gimnasio Centro', l: 'G', c: '#43A047', hora: '11 dic', asunto: 'Horarios de verano', prev: 'Desde el lunes abrimos a las 7…'},
];

const Bandeja: React.FC<{t: number}> = ({t}) => {
	const toque = t >= T_TOQUE ? ramp(t, T_TOQUE, T_TOQUE + 0.3) : 0;
	return (
		<g>
			<rect x={SX} y={SY} width={SW} height={SH} fill="#FFFFFF" />
			<BarraEstado color={TXT} />
			{/* buscador */}
			<rect x={292} y={510} width={496} height={58} rx={29} fill="#EEF1F6" />
			<path d="M316 530 H338 M316 539 H338 M316 548 H338" stroke="#444" strokeWidth={3} strokeLinecap="round" />
			<text x={356} y={546} fontFamily={UI} fontSize={21} fill="#5F6368">
				Buscar en el correo
			</text>
			<Letra x={760} y={539} r={18} l="Z" c={NARANJA} />
			<text x={300} y={600} fontFamily={UI} fontSize={17} fill="#5F6368">
				Recibidos
			</text>
			{BANDEJA.map((m, i) => {
				const y = 614 + i * 92;
				const b = m.nuevo ? 700 : 400;
				const col = m.nuevo ? TXT : '#3C4043';
				return (
					<g key={i}>
						{i === 0 && toque > 0 && <rect x={SX} y={y} width={SW} height={92} fill={`rgba(120,140,170,${0.28 * (1 - toque * 0.4)})`} />}
						<Letra x={316} y={y + 44} r={22} l={m.l} c={m.c} />
						<text x={352} y={y + 28} fontFamily={UI} fontSize={20} fontWeight={b} fill={col}>
							{m.de}
						</text>
						<text x={788} y={y + 28} textAnchor="end" fontFamily={UI} fontSize={15} fontWeight={b} fill={m.nuevo ? TXT : '#5F6368'}>
							{m.hora}
						</text>
						<text x={352} y={y + 54} fontFamily={UI} fontSize={18} fontWeight={b} fill={col}>
							{m.asunto}
						</text>
						<text x={352} y={y + 78} fontFamily={UI} fontSize={17} fill="#5F6368">
							{m.prev}
						</text>
						<path d={`M778 ${y + 62} l5 -10 l5 10 l-12 -6 h14 z`} fill="none" stroke="#9AA0A6" strokeWidth={1.6} strokeLinejoin="round" />
					</g>
				);
			})}
			{/* botón Redactar */}
			<rect x={598} y={1072} width={190} height={60} rx={18} fill="#D3E3FD" />
			<path d="M624 1112 l18 -18 l6 6 l-18 18 h-6 z" fill="none" stroke="#1F2329" strokeWidth={2.6} strokeLinejoin="round" />
			<text x={660} y={1109} fontFamily={UI} fontSize={20} fontWeight={600} fill="#1F2329">
				Redactar
			</text>
		</g>
	);
};

const Bloqueo: React.FC<{t: number}> = ({t}) => {
	const notif = pop(t, 0.12, 11);
	return (
		<g>
			<defs>
				<linearGradient id="fondoBloqueo" x1="0" y1="0" x2="0.4" y2="1">
					<stop offset="0" stopColor="#24324F" />
					<stop offset="1" stopColor="#0F1626" />
				</linearGradient>
			</defs>
			<rect x={SX} y={SY} width={SW} height={SH} fill="url(#fondoBloqueo)" />
			<BarraEstado color="#FFFFFF" />
			<text x={540} y={612} textAnchor="middle" fontFamily={UI} fontSize={104} fontWeight={300} fill="#fff">
				9:41
			</text>
			<text x={540} y={650} textAnchor="middle" fontFamily={UI} fontSize={21} fill="rgba(255,255,255,0.85)">
				lunes 14 de diciembre
			</text>
			<g opacity={Math.min(1, notif * 1.5)} transform={`translate(0 ${(1 - notif) * -40})`}>
				<rect x={292} y={690} width={496} height={132} rx={28} fill="rgba(245,246,250,0.96)" />
				<circle cx={322} cy={718} r={13} fill="#5F6368" />
				<rect x={314} y={712} width={16} height={12} rx={2} fill="none" stroke="#fff" strokeWidth={2} />
				<path d="M314 713 L322 719 L330 713" fill="none" stroke="#fff" strokeWidth={2} />
				<text x={344} y={724} fontFamily={UI} fontSize={17} fill="#5F6368">
					Correo · ahora
				</text>
				<text x={314} y={760} fontFamily={UI} fontSize={21} fontWeight={700} fill={TXT}>
					Mercado Pago
				</text>
				<text x={314} y={790} fontFamily={UI} fontSize={19} fill="#3C4043">
					ÚLTIMO AVISO: tu cuenta se bloquea
				</text>
				<text x={314} y={812} fontFamily={UI} fontSize={19} fill="#3C4043">
					en 24 h. Verificá tus datos…
				</text>
			</g>
		</g>
	);
};

// Dedo: «punta» = solo la punta del dedo, se esfuma hacia abajo (elegida por Fabri el 2026-12-14); «toque» = círculo de toque como en una grabación de pantalla.
export const DEDO_ESTILO: {v: 'punta' | 'toque'} = {v: 'punta'};
const Dedo: React.FC<{x: number; y: number; carga: number; toque?: number}> = ({x, y, carga, toque = 0}) => (
	<g transform={`translate(${x} ${y})`}>
		{toque > 0 && <circle r={30 + 40 * toque} fill={`rgba(120,130,150,${0.45 * (1 - toque)})`} />}
		{carga > 0 && (
			<circle r={66} fill="none" stroke={DEDO_ESTILO.v === 'toque' ? '#3A3F4B' : BLANCO} strokeWidth={9} strokeDasharray={`${2 * Math.PI * 66 * carga} 999`} transform="rotate(-90)" opacity={0.95} />
		)}
		{DEDO_ESTILO.v === 'toque' ? (
			<circle r={34} fill="rgba(60,64,67,0.32)" stroke="#fff" strokeWidth={4} />
		) : (
			<g>
				<defs>
					<linearGradient id="dedoEsfuma" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#fff" />
						<stop offset="0.55" stopColor="#fff" />
						<stop offset="1" stopColor="#000" />
					</linearGradient>
					<mask id="dedoMascara" maskUnits="userSpaceOnUse" x={-60} y={-20} width={120} height={230}>
						<rect x={-60} y={-20} width={120} height={230} fill="url(#dedoEsfuma)" />
					</mask>
				</defs>
				<g mask="url(#dedoMascara)">
					<rect x={-40} y={-6} width={80} height={240} rx={40} fill="#D8BFA2" stroke="#A88A6B" strokeWidth={4} />
					<rect x={-25} y={6} width={50} height={56} rx={20} fill="#EBD8C3" />
				</g>
			</g>
		)}
	</g>
);

const Equis: React.FC<{x: number; y: number; k: number; r?: number}> = ({x, y, k, r = 22}) =>
	k <= 0 ? null : (
		<g transform={`translate(${x} ${y}) scale(${k})`}>
			<circle r={r} fill={ROJO} />
			<path d={`M${-r * 0.4} ${-r * 0.4} L${r * 0.4} ${r * 0.4} M${r * 0.4} ${-r * 0.4} L${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={r * 0.24} strokeLinecap="round" />
		</g>
	);

const reloj = (seg: number) => {
	const s = Math.max(0, Math.floor(seg));
	const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
	return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

const Celular: React.FC<{t: number}> = ({t}) => {
	const bandeja = ramp(t, T_BANDEJA, T_BANDEJA + 0.3);
	const abre = ramp(t, T_ABRE, T_ABRE + 0.35); // el mail entra deslizando desde la derecha
	// dedo del gancho: sube, toca el mail en la bandeja, baja y va hacia el botón; se congela en «pará»
	const tg = Math.min(t, T.para);
	const gy = interpolate(tg, [1.05, 1.6, 1.85, 2.25, T.para + 0.4], [1420, 640, 640, 1070, 1000], {...cl, easing: Easing.out(Easing.quad)});
	const gx = interpolate(tg, [1.05, 1.6, 1.85, 2.25, T.para + 0.4], [640, 520, 520, 640, 560], cl);
	const sale1 = ramp(t, T.para + 0.9, T.para + 1.6);
	const ganchoVisible = t >= 1.05 && sale1 < 1;
	const toque = t >= T_TOQUE && t < T_TOQUE + 0.4 ? (t - T_TOQUE) / 0.4 : 0;
	const entra3 = ramp(t, T.link - 0.1, T.link + 0.6);
	const sale3 = ramp(t, T.falso - 0.3, T.falso + 0.3);
	const k3 = entra3 * (1 - sale3);
	const en3 = t >= P.tres;
	const dedoY = en3 ? mix(1420, 1000, k3) : mix(gy, 1420, sale1);
	const dedoX = en3 ? mix(620, 560, k3) : gx;
	const dedoVisible = en3 ? k3 > 0.01 : ganchoVisible;
	const carga = en3 ? ramp(t, T.mantenes, T.mantenes + 0.9) * (1 - sale3) : 0;
	// marcas
	const circuloCero = ramp(t, T.cero - 0.05, T.cero + 0.4);
	const subXyz = ramp(t, T.xyz - 0.05, T.xyz + 0.35);
	const tiembla = t > T.ultimo && t < T.ultimo + 0.6 ? Math.sin(t * 70) * 5 * (1 - (t - T.ultimo) / 0.6) : 0;
	const relojK = pop(t, T.bloquea2 - 0.1, 11);
	const restan = 24 * 3600 - 1 - (Math.min(t, T.pienses) - T.bloquea2) * 1800;
	const relojLatido = t < T.pienses ? 1 + 0.04 * Math.max(0, Math.sin(t * 12)) : 1;
	const tacharReloj = ramp(t, T.pienses, T.pienses + 0.35);
	const tooltip = pop(t, T.real - 0.1, 11);
	const tacharBoton = ramp(t, T.otra, T.otra + 0.35);
	const ADDR = 'soporte@mercadopag0-seguridad.xyz';
	const AFS = 20;
	const ax = 362;
	const cx0 = ax + ADDR.indexOf('0') * CW * AFS + (CW * AFS) / 2;
	const xyzX = ax + ADDR.indexOf('.xyz') * CW * AFS;
	return (
		<g>
			<defs>
				<clipPath id="pantalla">
					<rect x={SX} y={SY} width={SW} height={SH} rx={54} />
				</clipPath>
			</defs>
			{/* marco */}
			<rect x={250} y={440} width={580} height={740} rx={74} fill={MARCO} stroke="#2E313A" strokeWidth={5} />
			<g clipPath="url(#pantalla)">
				<Bandeja t={t} />
				{bandeja < 1 && (
					<g opacity={1 - bandeja} transform={`translate(0 ${-bandeja * 120})`}>
						<Bloqueo t={t} />
					</g>
				)}
				{/* el mail abierto */}
				{abre > 0 && (
					<g transform={`translate(${(1 - abre) * SW} 0)`}>
						<rect x={SX} y={SY} width={SW} height={SH} fill="#FFFFFF" />
						<BarraEstado color={TXT} />
						{/* barra de herramientas */}
						<path d="M302 534 H326 M302 534 L312 524 M302 534 L312 544" stroke="#3C4043" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						<rect x={660} y={524} width={22} height={18} rx={2} fill="none" stroke="#3C4043" strokeWidth={2.6} />
						<path d="M660 530 H682" stroke="#3C4043" strokeWidth={2.6} />
						<path d="M712 526 H732 M716 526 V544 H728 V526 M719 522 H725" stroke="#3C4043" strokeWidth={2.6} fill="none" />
						<path d="M758 526 h1 M758 534 h1 M758 542 h1" stroke="#3C4043" strokeWidth={5} strokeLinecap="round" />
						<g transform={`translate(${tiembla} 0)`}>
							<text x={300} y={598} fontFamily={UI} fontSize={30} fontWeight={600} fill={TXT}>
								ÚLTIMO AVISO: tu cuenta
							</text>
							<text x={300} y={636} fontFamily={UI} fontSize={30} fontWeight={600} fill={TXT}>
								se bloquea en 24 h
							</text>
						</g>
						<rect x={566} y={614} width={96} height={28} rx={6} fill="#EEF1F6" />
						<text x={614} y={634} textAnchor="middle" fontFamily={UI} fontSize={16} fill="#5F6368">
							Recibidos
						</text>
						<path d="M786 626 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1 z" fill="none" stroke="#5F6368" strokeWidth={2} strokeLinejoin="round" />
						{/* remitente */}
						<Letra x={322} y={722} r={26} l="M" c="#7E57C2" />
						<text x={ax} y={714} fontFamily={UI} fontSize={24} fontWeight={700} fill={TXT}>
							Mercado Pago
							<tspan fontSize={17} fontWeight={400} fill="#5F6368" dx={10}>
								9:41
							</tspan>
						</text>
						<text x={ax} y={746} fontFamily={MONO} fontSize={AFS} fill="#5F6368">
							{ADDR}
						</text>
						<text x={ax} y={774} fontFamily={UI} fontSize={17} fill="#5F6368">
							para mí ▾
						</text>
						<path d="M738 712 l-10 -8 l10 -8 M728 704 h10 q12 0 12 12" stroke="#5F6368" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						<path d="M778 698 h1 M778 706 h1 M778 714 h1" stroke="#5F6368" strokeWidth={5} strokeLinecap="round" />
						{/* cuerpo */}
						{['Hola,', 'Detectamos actividad inusual en tu', 'cuenta. Para evitar el bloqueo,', 'verificá tus datos hoy mismo.'].map((l, i) => (
							<text key={i} x={300} y={822 + i * 30} fontFamily={UI} fontSize={21} fill="#3C4043">
								{l}
							</text>
						))}
						<rect x={320} y={950} width={440} height={82} rx={18} fill="#3A3F4B" />
						<text x={540} y={999} textAnchor="middle" fontFamily={UI} fontSize={24} fontWeight={700} fill="#fff">
							Ingresar a mercadopago.com.ar
						</text>
						<text x={300} y={1066} fontFamily={UI} fontSize={19} fill="#3C4043">
							Equipo de Seguridad
						</text>
						{/* responder / reenviar */}
						<rect x={300} y={1090} width={226} height={48} rx={24} fill="none" stroke="#C4C7CC" strokeWidth={2} />
						<text x={413} y={1121} textAnchor="middle" fontFamily={UI} fontSize={19} fontWeight={600} fill="#3C4043">
							↩ Responder
						</text>
						<rect x={554} y={1090} width={226} height={48} rx={24} fill="none" stroke="#C4C7CC" strokeWidth={2} />
						<text x={667} y={1121} textAnchor="middle" fontFamily={UI} fontSize={19} fontWeight={600} fill="#3C4043">
							Reenviar ↪
						</text>
						{/* señal 1: el 0 y el .xyz */}
						{circuloCero > 0 && (
							<ellipse cx={cx0} cy={739} rx={14} ry={18} fill="none" stroke={ROJO} strokeWidth={3.5} strokeDasharray={`${120 * circuloCero} 999`} />
						)}
						{circuloCero > 0 && (
							<text x={cx0 - (CW * AFS) / 2} y={746} fontFamily={MONO} fontSize={AFS} fontWeight={700} fill={ROJO} opacity={circuloCero}>
								0
							</text>
						)}
						{subXyz > 0 && (
							<>
								<text x={xyzX} y={746} fontFamily={MONO} fontSize={AFS} fontWeight={700} fill={ROJO} opacity={subXyz}>
									.xyz
								</text>
								<rect x={xyzX} y={752} width={4 * CW * AFS * subXyz} height={3.5} fill={ROJO} />
							</>
						)}
						<Equis x={786} y={746} k={pop(t, X1, 10)} r={18} />
						{/* señal 2: reloj */}
						{relojK > 0 && (
							<g transform={`translate(300 652) scale(${relojK * relojLatido})`}>
								<rect x={0} y={0} width={196} height={42} rx={21} fill={ROJO} />
								<circle cx={24} cy={21} r={10} fill="none" stroke="#fff" strokeWidth={3} />
								<path d="M24 15 V21 H29" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
								<text x={44} y={30} fontFamily={MONO} fontSize={24} fontWeight={700} fill="#fff">
									{reloj(restan)}
								</text>
								{tacharReloj > 0 && <rect x={-6} y={19} width={208 * tacharReloj} height={4} rx={2} fill={TXT} />}
							</g>
						)}
						<Equis x={786} y={598} k={pop(t, X2, 10)} r={18} />
						{/* señal 3: la vista previa del link y el botón tachado */}
						{tooltip > 0 && (
							<g transform={`translate(540 912) scale(${tooltip})`}>
								<rect x={-230} y={-34} width={460} height={60} rx={14} fill="#2A2D35" />
								<path d="M-12 26 L0 40 L12 26 Z" fill="#2A2D35" />
								<text y={6} textAnchor="middle" fontFamily={MONO} fontSize={22} fontWeight={700} fill={ROJO}>
									mercadopag0-verificacion.xyz
								</text>
							</g>
						)}
						{tacharBoton > 0 && <rect x={404} y={990} width={330 * tacharBoton} height={4} rx={2} fill={ROJO} />}
						<Equis x={786} y={958} k={pop(t, X3, 10)} r={18} />
					</g>
				)}
			</g>
			{dedoVisible && <Dedo x={dedoX} y={dedoY} carga={carga} toque={toque} />}
		</g>
	);
};

const Mundo: React.FC<{t: number}> = ({t}) => {
	const c = camAt(t);
	const sello = pop(t, T.falso - 0.08, 9);
	const app = pop(t, T.entra - 0.1, 11);
	const tilde = pop(t, T.app, 10);
	return (
		<div
			style={{
				position: 'absolute', inset: 0,
				WebkitMaskImage: 'linear-gradient(to bottom, transparent 400px, #000 470px, #000 1150px, transparent 1215px)',
				maskImage: 'linear-gradient(to bottom, transparent 400px, #000 470px, #000 1150px, transparent 1215px)',
			}}
		>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<g transform={`translate(${540 - c.fx * c.s} ${c.Y - c.fy * c.s}) scale(${c.s})`}>
					<Celular t={t} />
					{sello > 0 && (
						<g transform={`translate(540 800) rotate(-14) scale(${0.6 + 0.4 * sello + (1 - Math.min(1, sello)) * 0.8})`} opacity={Math.min(1, sello * 1.6)}>
							<rect x={-250} y={-84} width={500} height={168} rx={24} fill="rgba(255,77,77,0.12)" stroke={ROJO} strokeWidth={12} />
							<text y={44} textAnchor="middle" fontFamily={FONT} fontWeight="bold" fontSize={128} fill={ROJO} letterSpacing={6}>
								FALSO
							</text>
						</g>
					)}
					{app > 0 && (
						<g transform={`translate(800 1080) scale(${app})`}>
							<rect x={-70} y={-70} width={140} height={140} rx={34} fill="#2A2D35" stroke="#4A4E5A" strokeWidth={4} />
							<path d="M0 -40 L32 -28 V2 Q32 28 0 42 Q-32 28 -32 2 V-28 Z" fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round" />
							{tilde > 0 && (
								<g transform={`translate(52 -52) scale(${tilde})`}>
									<circle r={30} fill={VERDE} />
									<path d="M-13 1 L-3 11 L14 -9" stroke={FONDO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
								</g>
							)}
						</g>
					)}
				</g>
			</svg>
		</div>
	);
};

// ───────────────────────── Tinte de alerta en el gancho y destello en «pará»
const Alerta: React.FC<{t: number}> = ({t}) => {
	const tinte = interpolate(t, [2.2, T.para, T.para + 1.2, T.para + 2], [0, 0.28, 0.28, 0], cl);
	const flash = vis(t, T.para - 0.02, T.para + 0.25, 0.03, 0.2);
	return (
		<>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(255,77,77,0) 30%, rgba(255,77,77,${tinte}) 100%)`}} />
			{flash > 0 && <AbsoluteFill style={{background: `rgba(255,230,0,${0.16 * flash})`}} />}
		</>
	);
};

// ───────────────────────── Casilleros (las 3 señales) y rótulo de la parte
const Casilleros: React.FC<{t: number}> = ({t}) => {
	const marcas = [X1, X2, X3];
	const fuera = 1 - ramp(t, P.cta - 0.2, P.cta + 0.3);
	if (t < T.tres - 0.1 || fuera <= 0) return null;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: fuera}}>
			{[0, 1, 2].map((i) => {
				const k = pop(t, T.tres - 0.05 + i * 0.12, 11);
				const x = 540 + (i - 1) * 96;
				const m = pop(t, marcas[i], 9);
				return (
					<g key={i} transform={`translate(${x} 296) scale(${k})`}>
						<rect x={-32} y={-32} width={64} height={64} rx={14} fill={m > 0 ? 'rgba(255,77,77,0.15)' : 'none'} stroke={m > 0 ? ROJO : '#C9CCD3'} strokeWidth={5} />
						{m > 0 && (
							<path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke={ROJO} strokeWidth={7} strokeLinecap="round" transform={`scale(${m})`} />
						)}
					</g>
				);
			})}
		</svg>
	);
};

const ROTULOS: [number, number, string, string][] = [
	[P.uno, P.dos, '1/3', 'quién lo manda'],
	[P.dos, P.tres, '2/3', 'el apuro'],
	[P.tres, P.remate, '3/3', 'el link'],
];
const Rotulo: React.FC<{t: number}> = ({t}) => {
	const r = ROTULOS.find(([a, b]) => t >= a && t < b);
	if (!r) return null;
	const [a, b, n, txt] = r;
	const o = vis(t, a, b, 0.2, 0.15);
	const k = pop(t, a, 12);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 356, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div style={{transform: `scale(${0.8 + 0.2 * k})`, background: '#1F2229', border: '3px solid #343842', borderRadius: 40, padding: '10px 30px', fontFamily: FONT, fontWeight: 'bold', fontSize: 40, color: BLANCO, whiteSpace: 'nowrap'}}>
				<span style={{color: NARANJA}}>{n}</span> · {txt}
			</div>
		</div>
	);
};

// ───────────────────────── Cierre
const IcoGuardar: React.FC<{lleno: number}> = ({lleno}) => (
	<svg width={84} height={116} viewBox="-42 -58 84 116">
		<defs>
			<clipPath id="marca">
				<path d="M-34 -52 H34 Q40 -52 40 -46 V52 L0 26 L-40 52 V-46 Q-40 -52 -34 -52 Z" />
			</clipPath>
		</defs>
		<g clipPath="url(#marca)">
			<rect x={-50} y={-58} width={100} height={116} fill={FONDO} />
			<rect x={-50} y={58 - 116 * lleno} width={100} height={116} fill={NARANJA} />
		</g>
		<path d="M-34 -52 H34 Q40 -52 40 -46 V52 L0 26 L-40 52 V-46 Q-40 -52 -34 -52 Z" fill="none" stroke={BLANCO} strokeWidth={7} strokeLinejoin="round" />
	</svg>
);
const Avion: React.FC = () => (
	<svg width={110} height={96} viewBox="-55 -48 110 96">
		<path d="M-48 4 L46 -40 L22 40 L2 14 Z" fill={BLANCO} />
		<path d="M2 14 L46 -40 L-6 22 Z" fill="#C9CCD3" />
		<path d="M2 14 L0 34 L10 22 Z" fill="#9AA0AC" />
	</svg>
);
const Cierre: React.FC<{t: number}> = ({t}) => {
	if (t < P.cta) return null;
	const guardar = pop(t, T.guarda - 0.15, 10);
	const lleno = ramp(t, T.guarda, T.guarda + 0.5);
	const avionK = pop(t, T.mandaselo - 0.1, 10);
	const vuelo = ramp(t, T.mandaselo + 0.2, T.mandaselo + 1.1);
	const logo = pop(t, T.mandaselo + 0.6, 11);
	const ig = pop(t, T.mandaselo + 0.95, 10);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, transform: `scale(${guardar})`}}>
				<IcoGuardar lleno={lleno} />
				<span style={{fontFamily: FONT, fontWeight: 'bold', fontSize: 60, color: BLANCO}}>guardalo</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 936, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, transform: `scale(${avionK})`}}>
				<div style={{transform: `translate(${vuelo * 260}px, ${-vuelo * 120}px) rotate(${-vuelo * 12}deg)`, opacity: 1 - vuelo * 0.6}}>
					<Avion />
				</div>
				<span style={{fontFamily: FONT, fontWeight: 'bold', fontSize: 60, color: BLANCO}}>mandáselo</span>
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<g transform={`translate(492 1110) scale(${0.56 * (0.7 + 0.3 * logo)})`} opacity={Math.min(1, logo * 2)}>
					{/* logo oficial: ícono negro con Z blanca y S naranja (no se invierte); sobre fondo oscuro «Zain» va en blanco */}
					<rect x={-330} y={-80} width={160} height={160} rx={36} fill="#14151A" stroke="#3A3D46" strokeWidth={4} />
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
				<g transform={`translate(540 1196) scale(${ig})`}>
					<text textAnchor="middle" fontSize={48} fontFamily={FONT} fontWeight="bold" fill="#C9CCD3">
						@zainsoft_
					</text>
				</g>
			</svg>
		</div>
	);
};

// ───────────────────────── Subtítulos con volumen (fondo oscuro)
const PROFUNDIDAD: Record<string, string> = {[BLANCO]: '#6B6F7A', [ROJO]: '#8E1B12', [VERDE]: '#00804A', [AMARILLO]: '#8A7D00', [NARANJA]: '#A8401C'};
function volumen(color: string, capas = 7) {
	const d = PROFUNDIDAD[color] ?? '#6B6F7A';
	const pasos = Array.from({length: capas}, (_, i) => `${i + 1}px ${i + 1}px 0 ${d}`);
	return [...pasos, `${capas + 2}px ${capas + 4}px 14px rgba(0,0,0,0.85)`].join(', ');
}
const FUNC = new Set(['de', 'que', 'y', 'en', 'un', 'una', 'el', 'la', 'los', 'a', 'por', 'te', 'se', 'le', 'es', 'no', 'lo', 'tu', 'tus', 'con', 'o', 'para', 'del', 'qué', 'al', 'sin', 'ni', 'ya', 'nos', 'si']);
const ROJAS = new Set(['falso', 'cero', 'xyz', 'apura', 'miedo', 'otra']);
const VERDES = new Set(['cosas', 'app', 'guardalo']);
const NARANJAS = new Set(['uno', 'dos', 'tres']);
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
				const numero = NARANJAS.has(n) && /:$/.test(crudo);
				const color = n === 'pará' ? AMARILLO : ROJAS.has(n) ? ROJO : VERDES.has(n) ? VERDE : numero ? NARANJA : BLANCO;
				return {t: abre + n + cierra, color};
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
		const solo = ['pará.', 'uno:', 'dos:', 'tres:'].includes(w.t.toLowerCase()) || (nxt && ['pará.'].includes(nxt.t.toLowerCase()));
		if (/[.?,:!…»]$/.test(w.t) || !nxt || cur.length >= 4 || antesDeYO || solo || (lleno && !FUNC.has(limpia(w.t)))) flush();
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
	const grande = cue.words.length === 1 && cue.words[0].color === AMARILLO;
	const size = grande ? 120 : Math.max(56, Math.min(88, 88 - Math.max(0, len - 13) * 2.4));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1232, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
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

// ───────────────────────── Bit (con contorno claro: decisión del 2026-12-14)
const S_BIT = 0.34;
const BIT_FLOOR = 1650;
const BIT_X = 200;
const BitLayer: React.FC<{t: number; frame: number}> = ({t, frame}) => {
	const GEST: [number, Gesture][] = [
		[0, 'think'], [T.para - 0.12, 'wave'], [T.para + 0.9, 'rest'], [P.uno, 'point'], [T.xyz + 0.8, 'rest'],
		[P.dos, 'think'], [T.pienses + 0.3, 'rest'], [P.tres, 'point'], [T.otra + 0.6, 'rest'], [T.falso - 0.1, 'celebrate'],
		[T.toques + 0.4, 'rest'], [T.guarda - 0.1, 'point'], [VOZ_FIN + 0.1, 'wave'],
	];
	const entra = ramp(t, 0, 0.5);
	const mouth = t < VOZ_FIN ? mouthFrom(amplitudes as number[], frame) : 0;
	const blink = blinkAt(t, [1.7, 5.3, 9.1, 12.9, 16.6, 20.4, 24.0, 27.7, 31.3, 35.0, 38.6]);
	const g = blendGestures(GEST, t);
	const br = Math.sin(t * 2.4);
	const jump = (g.jump * 60) / S_BIT;
	const pose: BitRigPose = {
		bodyY: br * 5 - mouth * 14 - jump + (1 - entra) * 500,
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
		<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, filter: 'drop-shadow(2px 0 0 #E8E8EE) drop-shadow(-2px 0 0 #E8E8EE) drop-shadow(0 2px 0 #E8E8EE) drop-shadow(0 -2px 0 #E8E8EE) drop-shadow(0 0 14px rgba(242,96,46,0.45))'}}>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<g transform={`translate(${BIT_X} ${BIT_FLOOR}) scale(${S_BIT})`}>
					<BitRig pose={pose} />
				</g>
			</svg>
		</div>
	);
};

// ───────────────────────── Sonidos (se completan con earshot en la producción)
const sfx = (): {t: number; f: string; v: number; d: number}[] => [
	{t: 0.12, f: 'notificacion_earshot.aac', v: 0.35, d: 60},
	{t: 1.75, f: 'pop_earshot.aac', v: 0.3, d: 7},
	{t: 1.85, f: 'whoosh_suave_earshot.aac', v: 0.05, d: 20},
	{t: T.para - 0.03, f: 'alerta_earshot.aac', v: 0.3, d: 16},
	{t: T.tres - 0.05, f: 'pop_earshot.aac', v: 0.3, d: 7},
	{t: T.tres + 0.07, f: 'pop_earshot.aac', v: 0.3, d: 7},
	{t: T.tres + 0.19, f: 'pop_earshot.aac', v: 0.3, d: 7},
	{t: P.uno - 0.2, f: 'whoosh_suave_earshot.aac', v: 0.06, d: 20},
	{t: T.cero - 0.05, f: 'Marker.aac', v: 0.25, d: 20},
	{t: T.xyz - 0.05, f: 'Marker.aac', v: 0.25, d: 20},
	{t: X1, f: 'alerta_earshot.aac', v: 0.22, d: 16},
	{t: P.dos - 0.2, f: 'whoosh_suave_earshot.aac', v: 0.06, d: 20},
	{t: T.bloquea2 - 0.1, f: 'tictac_earshot.aac', v: 0.3, d: 22},
	{t: T.bloquea2 + 0.65, f: 'tictac_earshot.aac', v: 0.3, d: 22},
	{t: T.bloquea2 + 1.4, f: 'tictac_earshot.aac', v: 0.3, d: 22},
	{t: X2, f: 'alerta_earshot.aac', v: 0.22, d: 16},
	{t: P.tres - 0.2, f: 'whoosh_suave_earshot.aac', v: 0.06, d: 20},
	{t: T.real - 0.1, f: 'pop_earshot.aac', v: 0.35, d: 7},
	{t: X3, f: 'alerta_earshot.aac', v: 0.22, d: 16},
	{t: T.falso - 0.08, f: 'sello_earshot.aac', v: 0.5, d: 16},
	{t: T.app, f: 'check_earshot.aac', v: 0.25, d: 57},
	{t: P.cta - 0.1, f: 'whoosh_suave_earshot.aac', v: 0.07, d: 20}, // la cámara se aleja para el cierre (earshot lo marcó sin sonido)
	{t: T.mandaselo + 0.2, f: 'Paper in Air.aac', v: 0.2, d: 30},
	{t: T.mandaselo + 0.6, f: 'pop_earshot.aac', v: 0.3, d: 7},
];

export const MailReel: React.FC = () => {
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
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(242,96,46,0.16) 0%, rgba(14,15,19,0) 60%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.9}}>
				<defs>
					<pattern id="rejilla" width={90} height={90} patternUnits="userSpaceOnUse">
						<path d="M90 0 H0 V90" fill="none" stroke={REJILLA} strokeWidth={2} />
					</pattern>
				</defs>
				<rect width={1080} height={1920} fill="url(#rejilla)" />
			</svg>

			{/* visuales recreados en cada cuadro (key={frame}); el audio queda fuera */}
			<AbsoluteFill key={frame}>
				<Mundo t={t} />
				<Alerta t={t} />
				<Casilleros t={t} />
				<Rotulo t={t} />
				<Cierre t={t} />
				<BitLayer t={t} frame={frame} />
				<Subtitulos t={t} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ───────────────────────── Portada 9:16 (el mail ya sellado «FALSO», con las 3 marcas y la app con el tilde)
export const MailPortada: React.FC = () => {
	const t = Math.min(T.app + 0.3, P.cta - 0.02); // antes de que la cámara se aleje para el cierre
	return (
		<AbsoluteFill style={{background: FONDO, overflow: 'hidden'}}>
			<style>{`@font-face { font-family: 'HandoBold'; src: url('${staticFile('Hando.otf')}') format('opentype'); font-weight: bold; }`}</style>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(242,96,46,0.16) 0%, rgba(14,15,19,0) 60%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.9}}>
				<defs>
					<pattern id="rejilla" width={90} height={90} patternUnits="userSpaceOnUse">
						<path d="M90 0 H0 V90" fill="none" stroke={REJILLA} strokeWidth={2} />
					</pattern>
				</defs>
				<rect width={1080} height={1920} fill="url(#rejilla)" />
			</svg>
			<AbsoluteFill style={{transform: 'translateY(250px)'}}>
				<Mundo t={t} />
			</AbsoluteFill>
			<BitLayer t={t} frame={Math.round(t * FPS)} />
			<div style={{position: 'absolute', top: 290, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 'bold', color: BLANCO}}>
				<div style={{fontSize: 104, lineHeight: 1.05, letterSpacing: -2, textShadow: volumen(BLANCO, 5)}}>
					3 señales de que
					<br />
					un mail es <span style={{color: ROJO, textShadow: volumen(ROJO, 5)}}>falso</span>
				</div>
				<div style={{marginTop: 26, fontSize: 42, color: '#C9CCD3'}}>antes de tocar el link, mirá esto</div>
			</div>
		</AbsoluteFill>
	);
};
