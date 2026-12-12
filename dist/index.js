//#region src/model.ts
function e(e, t) {
	return [
		e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
		e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
		e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
	];
}
function t(e, t) {
	let n = [];
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n.push(e[r * 3] * t[i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i]);
	return n;
}
function n(e) {
	let [t, n, r, i, a, o, s, c, l] = e, u = t * (a * l - o * c) - n * (i * l - o * s) + r * (i * c - a * s);
	return [
		(a * l - o * c) / u,
		(r * c - n * l) / u,
		(n * o - r * a) / u,
		(o * s - i * l) / u,
		(t * l - r * s) / u,
		(r * i - t * o) / u,
		(i * c - a * s) / u,
		(n * s - t * c) / u,
		(t * a - n * i) / u
	];
}
var r = [
	1,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	1
], i = [
	.8951,
	.2664,
	-.1614,
	-.7502,
	1.7135,
	.0367,
	.0389,
	-.0685,
	1.0296
], a = [
	.9642,
	1,
	.8249
], o = [.312700492, .329000939];
function s(r) {
	let [[s, c], [l, u], [d, f]] = r, p = [
		s / c,
		l / u,
		d / f,
		1,
		1,
		1,
		(1 - s - c) / c,
		(1 - l - u) / u,
		(1 - d - f) / f
	], m = [
		o[0] / o[1],
		1,
		(1 - o[0] - o[1]) / o[1]
	], h = e(n(p), m), g = p.map((e, t) => e * h[t % 3]), _ = e(i, m), v = e(i, a), y = i.map((e, t) => v[Math.floor(t / 3)] / _[Math.floor(t / 3)] * e);
	return t(t(n(i), y), g);
}
var c = s([
	[.64, .33],
	[.3, .6],
	[.15, .06]
]), l = s([
	[.708, .292],
	[.17, .797],
	[.131, .046]
]), u = n(l), d = t(u, c), f = n(d), p = [
	.8951,
	.2664,
	-.1614,
	-.7502,
	1.7135,
	.0367,
	.0389,
	-.0685,
	1.0296
], m = [
	.987,
	-.1471,
	.16,
	.4323,
	.5184,
	.0493,
	-.0085,
	.04,
	.9685
], h = [
	.401288,
	.650173,
	-.051461,
	-.250268,
	1.204414,
	.045854,
	-.002079,
	.048952,
	.953127
], g = [
	1.862068,
	-1.011255,
	.149187,
	.38752,
	.621447,
	-.008974,
	-.015841,
	-.034123,
	1.049964
], _ = {
	rgb: 0,
	xyz: 1,
	bradford: 2,
	cat16: 3
}, v = [
	"Working RGB (Rec. 2020)",
	"XYZ",
	"Bradford LMS",
	"CAT16 LMS"
];
function y(e) {
	return e === _.xyz || e === _.bradford || e === _.cat16 ? e : _.rgb;
}
var b = {
	[_.rgb]: [
		1,
		1,
		1
	],
	[_.xyz]: [
		.9642119944211994,
		1,
		.8251882845188288
	],
	[_.bradford]: [
		.996078,
		1.020646,
		.818155
	],
	[_.cat16]: [
		.994535,
		1.000997,
		.833036
	]
}, x = (() => {
	let e = .3585;
	return [
		.34567 / e,
		1,
		.2958300000000001 / e
	];
})(), S = (() => {
	let t = (e, t) => [
		e[0] / t[0],
		e[1] / t[1],
		e[2] / t[2]
	];
	return {
		[_.rgb]: [
			1,
			1,
			1
		],
		[_.xyz]: t(b[_.xyz], x),
		[_.bradford]: t(b[_.bradford], e(p, x)),
		[_.cat16]: t(b[_.cat16], e(h, x))
	};
})();
_.rgb, _.xyz, _.bradford, _.cat16, _.rgb, _.xyz, _.bradford, _.cat16;
var C = {
	red: [
		1,
		0,
		0
	],
	green: [
		0,
		1,
		0
	],
	blue: [
		0,
		0,
		1
	],
	normalizeRed: !0,
	normalizeGreen: !0,
	normalizeBlue: !0,
	colourfulness: [
		0,
		0,
		0
	],
	normalizeColourfulness: !1,
	brightness: [
		0,
		0,
		0
	],
	normalizeBrightness: !1,
	grey: [
		0,
		0,
		0
	],
	normalizeGrey: !0,
	basis: _.rgb,
	gamut: 0,
	clip: !1
}, w = (e) => e[0] + e[1] + e[2];
function T(e, t) {
	let n = w(e);
	return t && n !== 0 ? [
		e[0] / n,
		e[1] / n,
		e[2] / n
	] : e;
}
function E(e) {
	return [
		...T(e.red, e.normalizeRed),
		...T(e.green, e.normalizeGreen),
		...T(e.blue, e.normalizeBlue)
	];
}
var ee = 152587890625e-16, D = .5773502691896258, te = [.20915914598542354, .488075320769787], ne = [
	"complete",
	"simple",
	"primaries",
	"white-preserving"
], O = 1.55, re = .02, k = .7071067811865475, A = .4082482904638631, ie = .8164965809277261, ae = .5773502691896258, j = [
	k,
	A,
	ae,
	-.7071067811865475,
	A,
	ae,
	0,
	-.8164965809277261,
	ae
], M = (e) => [
	e[0],
	e[3],
	e[6],
	e[1],
	e[4],
	e[7],
	e[2],
	e[5],
	e[8]
];
function N(e, t) {
	let n = [];
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n.push(e[r * 3] * t[i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i]);
	return n;
}
var oe = (e, t) => [
	e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
	e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
	e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
], P = (e) => e[0] + e[1] + e[2], F = (e, t) => [
	e[t],
	e[3 + t],
	e[6 + t]
];
function I(e) {
	let t = e;
	for (; t <= -Math.PI;) t += 2 * Math.PI;
	for (; t > Math.PI;) t -= 2 * Math.PI;
	return t;
}
function se(e) {
	let t = e;
	for (; t <= -Math.PI / 2;) t += Math.PI;
	for (; t > Math.PI / 2;) t -= Math.PI;
	return t;
}
function ce(e) {
	return e >= 1 ? Math.min(.5 * (e + 1), 1.5) : e >= -1 ? e : Math.max(.5 * (e - 1), -1.5);
}
function L(e) {
	return e >= 1 ? 2 * e - 1 : e >= -1 ? e : 2 * e + 1;
}
function le(e) {
	return Math.atan(Math.max(e, 0)) / O;
}
function ue(e) {
	return Math.tan(Math.min(Math.max(e, 0), .999) * O);
}
function de(e) {
	let t = N(N(M(j), e), j), [n, r, , i, a] = t, o = I(Math.atan2(i - r, n + a)), s = Math.cos(o), c = Math.sin(o), l = s * n + c * i, u = s * r + c * a, d = -c * r + s * a, f = l - d, p = Math.hypot(.5 * f, u), m = p < 5e-5 ? 0 : se(.5 * Math.atan2(2 * u, f)), h = l + d, g = .5 * h + p, _ = .5 * h - p;
	Math.abs(m) > Math.PI / 4 + 5e-5 && (m = se(m - Math.PI / 2 * Math.sign(m)), [g, _] = [_, g]);
	let v = Math.hypot(t[6], t[7]);
	return {
		theta: o,
		psi: m,
		stretch1: g,
		stretch2: _,
		couplingAmount: v,
		couplingHue: v < 5e-5 ? 0 : I(Math.atan2(t[7], t[6]))
	};
}
function fe(e) {
	let t = Math.cos(e.theta), n = Math.sin(e.theta), r = Math.cos(e.psi), i = Math.sin(e.psi), a = e.stretch1 * r * r + e.stretch2 * i * i, o = (e.stretch1 - e.stretch2) * r * i, s = e.stretch1 * i * i + e.stretch2 * r * r;
	return N(N(j, [
		t * a - n * o,
		t * o - n * s,
		0,
		n * a + t * o,
		n * o + t * s,
		0,
		e.couplingAmount * Math.cos(e.couplingHue),
		e.couplingAmount * Math.sin(e.couplingHue),
		1
	]), M(j));
}
function pe(e) {
	return b[e];
}
function me(e) {
	let t = P(e);
	return Math.abs(t) < 5e-5 ? null : [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
var he = (e) => [k * (e[0] - e[1]), A * (e[0] + e[1]) - ie * e[2]], ge = (e) => [
	k * e[0] + A * e[1],
	-.7071067811865475 * e[0] + A * e[1],
	-.8164965809277261 * e[1]
], _e = (e, t) => [Math.cos(t) * e[0] - Math.sin(t) * e[1], Math.sin(t) * e[0] + Math.cos(t) * e[1]], R = (e, t) => [
	e[0] - t[0],
	e[1] - t[1],
	e[2] - t[2]
], ve = (e, t) => [
	e[0] + t[0],
	e[1] + t[1],
	e[2] + t[2]
];
function ye(e, t, n) {
	let r = n[0] - t[0], i = n[1] - t[1], a = e[0] * i - e[1] * r;
	if (Math.abs(a) < 5e-5) return Infinity;
	let o = (t[0] * i - t[1] * r) / a, s = (t[0] * e[1] - t[1] * e[0]) / a;
	return o >= 0 && s >= 0 && s <= 1 ? o : Infinity;
}
function be(e, t) {
	let n = Infinity;
	for (let r = 0; r < 3; r++) n = Math.min(n, ye(e, t[r], t[(r + 1) % 3]));
	return n;
}
function z(e) {
	let t = me(pe(e));
	return t ? {
		white: t,
		refs: [
			0,
			1,
			2
		].map((e) => he(R(F(r, e), t)))
	} : null;
}
function B(e, t, n, r) {
	let i = e.refs[t], a = Math.hypot(i[0], i[1]);
	if (a < 5e-5) return null;
	let o = _e([i[0] / a, i[1] / a], n), s = be(o, e.refs);
	return s === Infinity ? null : ve(e.white, ge([r * s * o[0], r * s * o[1]]));
}
function xe(e, t, n) {
	let r = e.refs[t], i = he(R(n, e.white)), a = Math.hypot(i[0], i[1]);
	if (a < 5e-5) return {
		hue: 0,
		purity: 0
	};
	let o = [i[0] / a, i[1] / a], s = be(o, e.refs);
	return s === Infinity || s < 5e-5 ? null : {
		hue: I(Math.atan2(o[1], o[0]) - Math.atan2(r[1], r[0])),
		purity: a / s
	};
}
function Se(e) {
	let t = e[0] * (e[8] * e[4] - e[7] * e[5]) - e[3] * (e[8] * e[1] - e[7] * e[2]) + e[6] * (e[5] * e[1] - e[4] * e[2]);
	return Math.abs(t) < 1e-7 ? null : n(e);
}
function Ce(e, t) {
	let n = Math.max(...t.map(Math.abs));
	return n === 0 || t.some((e) => Math.abs(e) < 5e-5 * n) ? null : we(e, t);
}
function we(e, t) {
	return [
		0,
		1,
		2
	].flatMap((n) => [
		0,
		1,
		2
	].map((r) => t[r] * e[r][n]));
}
var Te = (e) => we(e, [
	1,
	1,
	1
]);
function Ee(e, t) {
	if (!(t.gain > 0)) return null;
	let n = P(pe(e));
	if (Math.abs(n) < 5e-5) return null;
	let r = z(e);
	if (!r) return null;
	let i = B(r, 0, t.whiteHue, t.whitePurity), a = [
		B(r, 0, t.redHue, t.redPurity),
		B(r, 1, t.greenHue, t.greenPurity),
		B(r, 2, t.blueHue, t.bluePurity)
	];
	if (!i || a.some((e) => !e)) return null;
	let o = a, s = Se(Te(o));
	if (!s) return null;
	let c = t.gain * n;
	return Ce(o, oe(s, [
		c * i[0],
		c * i[1],
		c * i[2]
	]));
}
function De(e, t) {
	if (!Se(t)) return null;
	let n = P(pe(e));
	if (Math.abs(n) < 5e-5) return null;
	let r = z(e);
	if (!r) return null;
	let i = [
		t[0] + t[1] + t[2],
		t[3] + t[4] + t[5],
		t[6] + t[7] + t[8]
	], a = me(i);
	if (!a) return null;
	let o = xe(r, 0, a);
	if (!o) return null;
	let s = [
		0,
		1,
		2
	].map((e) => {
		let n = me(F(t, e));
		return n ? xe(r, e, n) : null;
	});
	if (s.some((e) => !e)) return null;
	let [c, l, u] = s;
	return {
		whiteHue: o.hue,
		whitePurity: o.purity,
		redHue: c.hue,
		redPurity: c.purity,
		greenHue: l.hue,
		greenPurity: l.purity,
		blueHue: u.hue,
		bluePurity: u.purity,
		gain: P(i) / n
	};
}
var Oe = (e) => (e[1][0] - e[0][0]) * (e[2][1] - e[0][1]) - (e[1][1] - e[0][1]) * (e[2][0] - e[0][0]), ke = (e) => [
	e.redRotation,
	e.greenRotation,
	e.blueRotation
], Ae = (e) => [
	e.redSaturation,
	e.greenSaturation,
	e.blueSaturation
];
function je(e, t) {
	let n = pe(e), r = z(e);
	if (!r) return null;
	let i = [], a = [];
	for (let e = 0; e < 3; e++) {
		let n = r.refs[e];
		if (Math.hypot(n[0], n[1]) < 5e-5) return null;
		let o = 1 + Ae(t)[e], s = _e(n, ke(t)[e]), c = ve(r.white, ge([o * s[0], o * s[1]]));
		i.push(c), a.push(he(R(c, r.white)));
	}
	if (Math.abs(Oe(a)) < re * Math.abs(Oe(r.refs))) return null;
	let o = Se(Te(i));
	if (!o) return null;
	let s = oe(o, n);
	return n.some((e) => Math.abs(e) < 5e-5) ? null : Ce(i, [
		s[0] / n[0],
		s[1] / n[1],
		s[2] / n[2]
	]);
}
function Me(e, t) {
	let n = z(e);
	if (!n) return null;
	let r = [];
	for (let e = 0; e < 3; e++) {
		let i = me(F(t, e));
		if (!i) return null;
		let a = n.refs[e], o = Math.hypot(a[0], a[1]);
		if (o < 5e-5) return null;
		let s = he(R(i, n.white)), c = Math.hypot(s[0], s[1]);
		r.push(c < 5e-5 ? {
			rotation: 0,
			saturation: -1
		} : {
			rotation: I(Math.atan2(s[1], s[0]) - Math.atan2(a[1], a[0])),
			saturation: c / o - 1
		});
	}
	return {
		redRotation: r[0].rotation,
		redSaturation: r[0].saturation,
		greenRotation: r[1].rotation,
		greenSaturation: r[1].saturation,
		blueRotation: r[2].rotation,
		blueSaturation: r[2].saturation
	};
}
var Ne = (e, t) => Math.max(...e.map((e, n) => Math.abs(e - t[n]))), Pe = (e, t) => Ne(e, t) / Math.max(1, ...e.map(Math.abs));
function Fe(e, t, n) {
	let r = (e) => [
		e[0],
		e[1],
		e[2]
	], i = [
		r(t.red),
		r(t.green),
		r(t.blue)
	], a = i.some((e, n) => t.normalize[n] && P(e) === 0), o = i.flatMap((e, n) => T(e, t.normalize[n]));
	if (e === "complete") return {
		mode: e,
		ok: !0,
		matrix: o
	};
	if (e === "simple") {
		let n = de(o);
		return {
			mode: e,
			ok: t.normalize.every(Boolean) && !a && Ne(o, fe(n)) <= 5e-5,
			matrix: o,
			values: n
		};
	}
	if (e === "primaries") {
		let t = De(n, o), r = t && Ee(n, t);
		return {
			mode: e,
			ok: !a && !!r && Ne(o, r) <= 5e-5,
			matrix: o,
			values: t ?? Ie
		};
	}
	let s = Me(n, o), c = s && je(n, s);
	return {
		mode: e,
		ok: !a && !!c && Pe(o, c) <= 5e-5,
		matrix: o,
		values: s ?? Le
	};
}
var Ie = {
	whiteHue: 0,
	whitePurity: 0,
	redHue: 0,
	redPurity: 1,
	greenHue: 0,
	greenPurity: 1,
	blueHue: 0,
	bluePurity: 1,
	gain: 1
}, Le = {
	redRotation: 0,
	redSaturation: 0,
	greenRotation: 0,
	greenSaturation: 0,
	blueRotation: 0,
	blueSaturation: 0
}, Re = 1e-6, ze = (e, t) => e.every((e, n) => Math.abs(e - t[n]) <= Re), Be = {
	simple: "Turn every Normalize on.",
	primaries: "This mixer has no inverse.",
	"white-preserving": "This mixer moves the white."
}, Ve = "A row sums to 0.", He = "A column sums to 0.", Ue = "White must be above black.", We = "That collapses the mixer.", Ge = "Hue needs a Purity ≠ 1.", Ke = (e) => ({
	red: e.red,
	green: e.green,
	blue: e.blue,
	normalize: [
		e.normalizeRed,
		e.normalizeGreen,
		e.normalizeBlue
	]
}), qe = (e) => ({
	red: [
		e[0],
		e[1],
		e[2]
	],
	green: [
		e[3],
		e[4],
		e[5]
	],
	blue: [
		e[6],
		e[7],
		e[8]
	]
}), Je = {
	normalizeRed: !1,
	normalizeGreen: !1,
	normalizeBlue: !1
};
function Ye(e, t) {
	let n = y(e.basis), r = Fe(t, Ke(e), n);
	return r.mode === "complete" || !r.ok ? {
		held: null,
		ok: !1
	} : {
		held: {
			values: {
				mode: r.mode,
				values: r.values
			},
			matrix: r.matrix,
			basis: n
		},
		ok: !0
	};
}
var Xe = (e, t, n, r) => e.values.mode === t && e.basis === n && ze(e.matrix, r);
function V(e, t, n, r = []) {
	if (t === "complete") return null;
	let i = y(e.basis), a = E(e);
	return n && Xe(n, t, i, a) ? n : r.find((e) => Xe(e, t, i, a)) ?? Ye(e, t).held;
}
var Ze = 64;
function Qe(e, t) {
	return [t, ...e.filter((e) => !Xe(e, t.values.mode, t.basis, t.matrix))].slice(0, Ze);
}
function $e(e, t) {
	if (t === "simple") return e.normalizeRed && e.normalizeGreen && e.normalizeBlue ? Ve : Be.simple;
	if (t !== "primaries") return Be[t];
	let n = E(e);
	return [
		0,
		1,
		2
	].some((e) => Math.abs(n[e] + n[3 + e] + n[6 + e]) < 5e-5) ? He : n.reduce((e, t) => e + t, 0) > 0 ? Be.primaries : Ue;
}
function et(e, t, n = null, r = []) {
	if (t === "complete") return {
		ok: !0,
		held: null,
		patch: null
	};
	let i = Ye(e, t).ok ? V(e, t, n, r) : null;
	return i ? t === "simple" ? {
		ok: !0,
		held: i,
		patch: null
	} : {
		ok: !0,
		held: i,
		patch: e.normalizeRed || e.normalizeGreen || e.normalizeBlue || !tt(e, i.matrix) ? {
			...Je,
			...qe(i.matrix)
		} : null
	} : {
		ok: !1,
		notice: $e(e, t)
	};
}
var tt = (e, t) => [
	...e.red,
	...e.green,
	...e.blue
].every((e, n) => e === t[n]), nt = {
	redHue: "redPurity",
	greenHue: "greenPurity",
	blueHue: "bluePurity"
}, rt = 5e-4;
function it(e, t, n) {
	let r = nt[n];
	return !r || Math.abs(t[r] - 1) > rt ? !1 : [.99, 1.01].some((n) => Ee(e, {
		...t,
		[r]: n
	}) !== null);
}
function at(e, t, n, r) {
	let i = y(e.basis), a = t.values;
	if (a.values[n] === r) return {
		ok: !1,
		why: "unchanged"
	};
	let o, s;
	if (a.mode === "simple") s = {
		mode: "simple",
		values: {
			...a.values,
			[n]: r
		}
	}, o = fe(s.values);
	else if (a.mode === "primaries") {
		if (s = {
			mode: "primaries",
			values: {
				...a.values,
				[n]: r
			}
		}, !(s.values.gain > 0)) return {
			ok: !1,
			why: "below-black"
		};
		if (o = Ee(i, s.values), !o && it(i, s.values, n)) return {
			ok: !1,
			why: "far-edge"
		};
	} else s = {
		mode: "white-preserving",
		values: {
			...a.values,
			[n]: r
		}
	}, o = je(i, s.values);
	if (!o) return {
		ok: !1,
		why: "degenerate"
	};
	let c = a.mode === "simple" ? qe(o) : {
		...Je,
		...qe(o)
	}, l = E({
		...e,
		...c
	});
	return ze(l, t.matrix) ? {
		ok: !1,
		why: "inert"
	} : {
		ok: !0,
		held: {
			values: s,
			matrix: l,
			basis: i
		},
		patch: c
	};
}
//#endregion
//#region src/layouts.ts
var ot = Math.PI / 180, H = (e, t, n) => ({
	field: e,
	label: t,
	name: t,
	min: -n,
	max: n,
	step: .1,
	defaultValue: 0,
	show: (e) => I(e) / ot,
	read: (e) => e * ot
}), U = (e, t, n, r, i) => ({
	field: e,
	label: t,
	name: t,
	min: n,
	max: r,
	step: .001,
	defaultValue: i,
	show: (e) => e,
	read: (e) => e
}), st = (e, t) => ({
	field: e,
	label: t,
	name: t,
	min: -100,
	max: 100,
	step: .1,
	defaultValue: 0,
	show: (e) => e * 100,
	read: (e) => e / 100
}), ct = [
	{ sliders: [H("theta", "Hue rotation", 180)] },
	{
		title: "Chroma",
		sliders: [
			{
				...H("psi", "Axes orientation", 90),
				label: "Orientation",
				inert: "Orientation needs u ≠ v."
			},
			{
				...U("stretch1", "u stretch", -1.5, 1.5, 1),
				show: ce,
				read: L
			},
			{
				...U("stretch2", "v stretch", -1.5, 1.5, 1),
				show: ce,
				read: L
			}
		]
	},
	{
		title: "Achromatic coupling",
		sliders: [{
			...H("couplingHue", "Coupling hue", 180),
			label: "Hue",
			inert: "Hue needs an Amount."
		}, {
			...U("couplingAmount", "Coupling amount", 0, 1, 0),
			label: "Amount",
			show: le,
			read: ue
		}]
	}
], lt = [
	"red",
	"green",
	"blue"
], ut = "Hue needs a Purity above 0.", W = (e) => e[0].toUpperCase() + e.slice(1), dt = {
	red: "Red primary",
	green: "Green primary",
	blue: "Blue primary"
}, ft = [
	{
		title: "Achromatic axis",
		sliders: [{
			...H("whiteHue", "White hue", 180),
			label: "Hue",
			inert: ut
		}, {
			...U("whitePurity", "White purity", 0, 2, 0),
			label: "Purity"
		}]
	},
	...lt.map((e) => ({
		title: dt[e],
		sliders: [{
			...H(`${e}Hue`, `${W(e)} hue`, 180),
			label: "Hue",
			inert: ut
		}, {
			...U(`${e}Purity`, `${W(e)} purity`, 0, 2, 1),
			label: "Purity"
		}]
	})),
	{
		title: "Gain correction",
		sliders: [U("gain", "Gain", .001, 8, 1)]
	}
], pt = lt.map((e) => ({
	title: dt[e],
	sliders: [{
		...H(`${e}Rotation`, `${W(e)} rotation`, 180),
		label: "Rotation"
	}, {
		...st(`${e}Saturation`, `${W(e)} saturation`),
		label: "Saturation"
	}]
})), mt = "channel-mixer", ht = `${mt}.mix`, gt = [
	"red",
	"green",
	"blue",
	"colourfulness",
	"brightness",
	"grey"
], _t = [
	"normalizeRed",
	"normalizeGreen",
	"normalizeBlue",
	"normalizeColourfulness",
	"normalizeBrightness",
	"normalizeGrey",
	"clip"
], vt = ["basis", "gamut"], yt = [
	...gt,
	..._t,
	...vt
], G = (e) => `${ht}.${e}`;
function bt(e) {
	let t = {};
	for (let n of gt) t[G(n)] = [...e[n]];
	for (let n of _t) t[G(n)] = e[n];
	for (let n of vt) t[G(n)] = e[n];
	return t;
}
function xt(e) {
	return Array.isArray(e) && e.length === 3 && e.every((e) => typeof e == "number" && Number.isFinite(e)) ? [
		e[0],
		e[1],
		e[2]
	] : null;
}
function St(e) {
	let t = { ...C };
	for (let n of gt) t[n] = xt(e[G(n)]) ?? C[n];
	for (let n of _t) {
		let r = e[G(n)];
		typeof r == "boolean" && (t[n] = r);
	}
	for (let n of vt) {
		let r = e[G(n)];
		typeof r == "number" && Number.isFinite(r) && (t[n] = r);
	}
	return t;
}
var Ct = () => bt(C), K = (e) => ({
	...C,
	grey: e,
	basis: _.xyz,
	clip: !0
}), wt = {
	...C,
	normalizeGrey: !1
}, Tt = (e, t, n) => ({
	...wt,
	red: e,
	green: t,
	blue: n
}), Et = [
	{
		id: "bw-luminance",
		label: "B&W: luminance-based",
		params: K([
			0,
			1,
			0
		])
	},
	{
		id: "bw-hp5",
		label: "B&W: ILFORD HP5+",
		params: K([
			.25304098,
			.25958747,
			.48737156
		])
	},
	{
		id: "bw-delta100",
		label: "B&W: ILFORD DELTA 100",
		params: K([
			.24552374,
			.25366007,
			.50081619
		])
	},
	{
		id: "bw-delta400",
		label: "B&W: ILFORD DELTA 400 – 3200",
		params: K([
			.24376712,
			.23613559,
			.52009729
		])
	},
	{
		id: "bw-fp4",
		label: "B&W: ILFORD FP4+",
		params: K([
			.24149085,
			.22149272,
			.53701643
		])
	},
	{
		id: "bw-acros",
		label: "B&W: Fuji Acros 100",
		params: K([
			.333,
			.313,
			.353
		])
	},
	{
		id: "basic",
		label: "Basic channel mixer",
		params: wt
	},
	{
		id: "swap-gb",
		label: "Swap green and blue",
		params: Tt([
			1,
			0,
			0
		], [
			0,
			0,
			1
		], [
			0,
			1,
			0
		])
	},
	{
		id: "swap-gr",
		label: "Swap green and red",
		params: Tt([
			0,
			1,
			0
		], [
			1,
			0,
			0
		], [
			0,
			0,
			1
		])
	},
	{
		id: "swap-rb",
		label: "Swap red and blue",
		params: Tt([
			0,
			0,
			1
		], [
			0,
			1,
			0
		], [
			1,
			0,
			0
		])
	}
], q, J;
function Dt(e) {
	J = e, q = e.react;
}
//#endregion
//#region src/store.ts
var Ot = {
	tab: "mixer",
	mode: "complete",
	notice: null,
	held: null,
	recent: []
}, kt = (e) => e === null ? "photo" : `mask:${e}`, At = null;
function jt() {
	At = J.stores.create((e) => {
		let t = (e, t) => e.panels[t] ?? Ot, n = (n, r) => e((e) => ({ panels: {
			...e.panels,
			[n]: {
				...t(e, n),
				...r(t(e, n))
			}
		} }));
		return {
			panels: {},
			setTab: (e, t) => n(e, () => ({ tab: t })),
			setMode: (e, t, r) => n(e, (e) => ({
				mode: t,
				held: r,
				notice: null,
				recent: r ? Qe(e.recent, r) : e.recent
			})),
			setNotice: (e, t) => n(e, () => ({ notice: t })),
			hold: (e, t) => n(e, () => ({
				held: t,
				notice: null
			})),
			commitHeld: (e) => n(e, (e) => e.held ? { recent: Qe(e.recent, e.held) } : {})
		};
	});
}
function Mt() {
	if (!At) throw Error("[channel-mixer] store() called before activate()");
	return At;
}
var Nt = (e) => Mt().getState().panels[e] ?? Ot, Pt = {
	complete: "Complete",
	simple: "Simple",
	primaries: "Primaries",
	"white-preserving": "White-preserving"
}, Ft = [
	{
		value: "mixer",
		label: "Mixer"
	},
	{
		value: "outputs",
		label: "Outputs"
	},
	{
		value: "space",
		label: "Space"
	}
], It = v.map((e, t) => ({
	value: String(t),
	label: e
})), Lt = (e) => /^[A-Z][a-z]/.test(e) ? e[0].toLowerCase() + e.slice(1) : e, Rt = (e) => JSON.stringify(e), Y = (e, t) => Number((Math.round(e / t) * t).toFixed((String(t).split(".")[1] ?? "").length)), zt = [
	"Input R",
	"Input G",
	"Input B"
], Bt = {
	red: "Normalize output red",
	green: "Normalize output green",
	blue: "Normalize output blue",
	colourfulness: "Normalize colourfulness",
	brightness: "Normalize brightness",
	grey: "Normalize B&W"
}, Vt = {
	"below-black": Ue,
	"far-edge": Ge,
	degenerate: We
}, Ht = (e) => ({
	red: e.red,
	green: e.green,
	blue: e.blue,
	normalizeRed: e.normalizeRed,
	normalizeGreen: e.normalizeGreen,
	normalizeBlue: e.normalizeBlue
});
function Ut() {
	let { Slider: e } = J.components, { Field: t, Select: n, SegmentedControl: r, Section: i, Stack: a, Toggle: o } = J.ui, s = J.develop.useParamScope(), c = J.i18n.useT(), l = kt(s.maskId), { tab: u, mode: d, notice: f, held: p, recent: m } = Mt()((e) => e.panels[l] ?? Ot), h = Mt().getState(), g = St(s.getParams()), _ = () => St(s.getParams()), v = (e) => s.setParams(bt({
		..._(),
		...e
	})), b = (e, t) => s.commit(`Channel Mixer ${e}`, t ? { detail: t } : void 0), x = (e, t) => h.setNotice(l, {
		text: e,
		edit: Rt(_()),
		field: t
	}), [S, C] = q.useState({}), w = q.useRef(/* @__PURE__ */ new Map()), T = q.useRef(null), E = q.useRef(null), ee = (e) => {
		let t = w.current.get(e);
		T.current = t?.contains(t.ownerDocument.activeElement) ? e : null, E.current === e && (E.current = null), C((t) => ({
			...t,
			[e]: (t[e] ?? 0) + 1
		}));
	}, D = q.useRef(/* @__PURE__ */ new Map()), te = (e) => {
		let t = w.current.get(e), n = t?.ownerDocument.activeElement;
		return !!t && !!n && t.contains(n) && n.matches("input[type=text]");
	}, O = q.useRef(/* @__PURE__ */ new Set()), re = (e, t, n) => {
		O.current.delete(e), D.current.delete(e), h.commitHeld(l), b(t.toLowerCase(), n);
	}, k = (e, t) => {
		h.hold(l, t.held), v(t.patch), O.current.add(e);
	}, A = (e) => {
		let t = D.current.get(e);
		t && (h.hold(l, t.held), v(t.rows), t.unsaved || O.current.delete(e));
	}, ie = (e) => {
		let t = D.current.get(e);
		t && (D.current.delete(e), t.unsaved || O.current.delete(e));
	}, ae = (e, t, n, r) => {
		let i = Y(n, t.step), a = Math.sign(i - r);
		if (a === 0) return null;
		let o = _();
		for (let n = 1;; n++) {
			let r = Y(i + a * n * t.step, t.step);
			if (r > t.max || r < t.min) return null;
			let s = at(o, e, t.field, t.read(r));
			if (s.ok) return s;
		}
	}, j = (e) => (t) => {
		t && (w.current.set(e, t), T.current === e && (T.current = null, t.querySelector("input")?.focus()));
	}, M = (t, n, r, s, l, u) => /* @__PURE__ */ q.createElement(i, {
		key: n,
		title: c(t)
	}, /* @__PURE__ */ q.createElement("div", {
		role: "group",
		"aria-label": c(t)
	}, /* @__PURE__ */ q.createElement(a, { gap: 2 }, zt.map((r, i) => /* @__PURE__ */ q.createElement(e, {
		key: r,
		label: c(r),
		value: Y(g[n][i], .001),
		min: s,
		max: l,
		step: .001,
		defaultValue: u[i],
		onChange: (e) => {
			let t = [..._()[n]];
			t[i] = e, v({ [n]: t });
		},
		onCommit: () => b(`${Lt(t)} ${Lt(r)}`)
	})), /* @__PURE__ */ q.createElement(o, {
		label: c("Normalize"),
		ariaLabel: c(Bt[n]),
		checked: g[r],
		onChange: (e) => {
			v({ [r]: e }), b(`normalize ${Lt(t)}`);
		}
	})))), N = V(g, d, p, m), oe = N ? d : "complete", P = f && f.edit === Rt(g) ? f : null, F = (e) => /* @__PURE__ */ q.createElement("span", { role: "status" }, e), I = (n, r, o) => r.map((r, s) => {
		let u = r.sliders.map((t) => /* @__PURE__ */ q.createElement("div", {
			key: `${t.field}:${S[t.field] ?? 0}`,
			ref: j(t.field),
			onPointerDown: (e) => {
				e.target === e.currentTarget.querySelector("input[type=range]") && (E.current = t.field);
			},
			onPointerUp: () => {
				E.current === t.field && (E.current = null);
			},
			onPointerCancel: () => {
				E.current === t.field && (E.current = null);
			},
			onBlur: (e) => {
				e.target === e.currentTarget.querySelector("input[type=text]") && ie(t.field);
			}
		}, /* @__PURE__ */ q.createElement(e, {
			label: c(t.label),
			value: Y(t.show(o[t.field]), t.step),
			min: t.min,
			max: t.max,
			step: t.step,
			defaultValue: t.defaultValue,
			onChange: (e) => {
				let r = Nt(l), i = V(_(), n.values.mode, r.held, r.recent) ?? n, a = i.values.values, o = Y(t.show(a[t.field]), t.step);
				if (Y(t.show(t.read(e)), t.step) === o) return;
				let s = te(t.field);
				s && !D.current.has(t.field) && D.current.set(t.field, {
					held: i,
					rows: Ht(_()),
					unsaved: O.current.has(t.field)
				});
				let c = at(_(), i, t.field, t.read(e));
				if (c.ok) {
					k(t.field, c);
					return;
				}
				if (c.why === "unchanged") return;
				let u = c.why === "inert" ? t.inert ?? "That has no effect now." : Vt[c.why];
				if (s) {
					A(t.field), x(u, t.field);
					return;
				}
				let d = c.why === "inert" ? null : ae(i, t, e, o);
				d && E.current === t.field ? x(u, t.field) : d ? k(t.field, d) : (x(u, t.field), O.current.has(t.field) && re(t.field, t.name), ee(t.field));
			},
			onCommit: () => {
				let e = Nt(l), r = (V(_(), n.values.mode, e.held, e.recent) ?? n).values.values;
				re(t.field, t.name, `${t.label} ${Y(t.show(r[t.field]), t.step)}`);
			}
		}))), d = P?.field !== void 0 && r.sliders.some((e) => e.field === P.field), f = /* @__PURE__ */ q.createElement(t, { hint: d ? F(c(P.text)) : void 0 }, /* @__PURE__ */ q.createElement(a, { gap: 2 }, u));
		return r.title ? /* @__PURE__ */ q.createElement(i, {
			key: s,
			title: c(r.title)
		}, /* @__PURE__ */ q.createElement("div", {
			role: "group",
			"aria-label": c(r.title)
		}, f)) : /* @__PURE__ */ q.createElement(q.Fragment, { key: s }, f);
	}), se = (e) => {
		switch (e.values.mode) {
			case "simple": return I(e, ct, e.values.values);
			case "primaries": return I(e, ft, e.values.values);
			case "white-preserving": return I(e, pt, e.values.values);
		}
	}, ce = (e) => {
		let t = e, n = Nt(l), r = et(_(), t, n.held, n.recent);
		r.ok ? (h.setMode(l, t, r.held), r.patch && (v(r.patch), b("mode", Pt[t]))) : (h.setMode(l, "complete", null), x(r.notice));
	}, L = P && P.field === void 0 ? P.text : null, le = /* @__PURE__ */ q.createElement(a, { gap: 4 }, /* @__PURE__ */ q.createElement(t, { hint: L === null ? void 0 : F(c(L)) }, /* @__PURE__ */ q.createElement(n, {
		ariaLabel: c("Mixer mode"),
		value: oe,
		options: ne.map((e) => ({
			value: e,
			label: c(Pt[e])
		})),
		onChange: ce
	})), N ? se(N) : [
		M("Output red", "red", "normalizeRed", -2, 2, [
			1,
			0,
			0
		]),
		M("Output green", "green", "normalizeGreen", -2, 2, [
			0,
			1,
			0
		]),
		M("Output blue", "blue", "normalizeBlue", -2, 2, [
			0,
			0,
			1
		])
	]), ue = /* @__PURE__ */ q.createElement(a, { gap: 4 }, M("Colourfulness", "colourfulness", "normalizeColourfulness", -1, 1, [
		0,
		0,
		0
	]), M("Brightness", "brightness", "normalizeBrightness", -1, 1, [
		0,
		0,
		0
	]), M("B&W", "grey", "normalizeGrey", -2, 2, [
		0,
		0,
		0
	])), de = /* @__PURE__ */ q.createElement(a, { gap: 4 }, /* @__PURE__ */ q.createElement(n, {
		ariaLabel: c("Mixing space"),
		value: String(y(g.basis)),
		options: It.map((e) => ({
			...e,
			label: c(e.label)
		})),
		onChange: (e) => {
			v({ basis: Number(e) }), b("mixing space");
		}
	}), /* @__PURE__ */ q.createElement(i, { title: c("Gamut") }, /* @__PURE__ */ q.createElement(a, { gap: 2 }, /* @__PURE__ */ q.createElement(e, {
		label: c("Compression"),
		value: Y(g.gamut, .01),
		min: 0,
		max: 4,
		step: .01,
		defaultValue: 0,
		onChange: (e) => v({ gamut: e }),
		onCommit: () => b("gamut compression")
	}), /* @__PURE__ */ q.createElement(o, {
		label: c("Clip negative RGB"),
		checked: g.clip,
		onChange: (e) => {
			v({ clip: e }), b("clip negative RGB");
		}
	}))));
	return /* @__PURE__ */ q.createElement(a, {
		gap: 6,
		style: s.maskId === null ? { padding: 12 } : void 0
	}, /* @__PURE__ */ q.createElement(n, {
		ariaLabel: c("Channel Mixer preset"),
		value: "",
		placeholder: c("Presets"),
		options: Et.map((e) => ({
			value: e.id,
			label: c(e.label)
		})),
		onChange: (e) => {
			let t = Et.find((t) => t.id === e);
			t && (s.setParams(bt(t.params)), b("preset", t.label));
		}
	}), /* @__PURE__ */ q.createElement(r, {
		size: "sm",
		value: u,
		options: Ft.map((e) => ({
			...e,
			label: c(e.label)
		})),
		onChange: (e) => h.setTab(l, e)
	}), u === "mixer" ? le : u === "outputs" ? ue : de);
}
//#endregion
//#region src/stage.ts
function X(e) {
	let t = e.toPrecision(10);
	return t.includes("e") || t.includes(".") ? t : `${t}.0`;
}
function Z(e) {
	return `mat3(${[
		0,
		3,
		6,
		1,
		4,
		7,
		2,
		5,
		8
	].map((t) => X(e[t])).join(", ")})`;
}
var Wt = (e) => `vec3(${e.map(X).join(", ")})`, Gt = `
const float CM_NORM_MIN = ${X(ee)};
const float CM_INV_SQRT_3 = ${X(D)};
const vec2 CM_D50_UV = vec2(${X(te[0])}, ${X(te[1])});
const mat3 CM_TO_2020 = ${Z(d)};
const mat3 CM_TO_709 = ${Z(f)};
const mat3 CM_2020_TO_XYZ = ${Z(l)};
const mat3 CM_XYZ_TO_2020 = ${Z(u)};
const mat3 CM_XYZ_TO_BRADFORD = ${Z(p)};
const mat3 CM_BRADFORD_TO_XYZ = ${Z(m)};
const mat3 CM_XYZ_TO_CAT16 = ${Z(h)};
const mat3 CM_CAT16_TO_XYZ = ${Z(g)};

vec3 cmRow(vec3 row, bool normalized) {
  float s = row.x + row.y + row.z;
  return (normalized && s != 0.0) ? row / s : row;
}
float cmNorm(vec3 v) {
  return max(sqrt(dot(v, v)), CM_NORM_MIN);
}
vec3 cmToLms(vec3 xyz, int space) {
  if (space == ${_.bradford}) return CM_XYZ_TO_BRADFORD * xyz;
  if (space == ${_.cat16}) return CM_XYZ_TO_CAT16 * xyz;
  return xyz;
}
vec3 cmFromLms(vec3 lms, int space) {
  if (space == ${_.bradford}) return CM_BRADFORD_TO_XYZ * lms;
  if (space == ${_.cat16}) return CM_CAT16_TO_XYZ * lms;
  return lms;
}
vec3 cmAdaptation(int space) {
  if (space == ${_.xyz}) return ${Wt(S[_.xyz])};
  if (space == ${_.bradford}) return ${Wt(S[_.bradford])};
  if (space == ${_.cat16}) return ${Wt(S[_.cat16])};
  return vec3(1.0);
}
vec3 cmGamut(vec3 xyz, float compression, bool clipped) {
  float total = xyz.x + xyz.y + xyz.z;
  float Y = xyz.y;
  if (!(total > 0.0 && Y > 0.0)) return vec3(0.0);
  float x = xyz.x / total;
  float y = xyz.y / total;
  float uvDen = -2.0 * x + 12.0 * y + 3.0;
  vec2 uv = vec2(4.0 * x, 9.0 * y) / uvDen;
  vec2 d = CM_D50_UV - uv;
  float delta = Y * dot(d, d);
  float correction = compression == 0.0 ? 0.0 : pow(delta, compression);
  vec2 t = correction * d + uv;
  uv.x = uv.x > CM_D50_UV.x ? max(t.x, CM_D50_UV.x) : min(t.x, CM_D50_UV.x);
  uv.y = uv.y > CM_D50_UV.y ? max(t.y, CM_D50_UV.y) : min(t.y, CM_D50_UV.y);
  float xyDen = 6.0 * uv.x - 16.0 * uv.y + 12.0;
  x = 9.0 * uv.x / xyDen;
  y = 4.0 * uv.y / xyDen;
  if (clipped) {
    x = max(x, 0.0);
    y = max(y, 0.0);
  }
  y = max(y, CM_NORM_MIN);
  float s = x + y;
  if (s >= 1.0) {
    x /= s;
    y /= s;
  }
  return vec3(Y * x / y, Y, Y * (1.0 - x - y) / y);
}
vec3 cmLumaChroma(vec3 v, vec3 sat, vec3 light) {
  float n = cmNorm(v);
  float avg = max((v.x + v.y + v.z) / 3.0, CM_NORM_MIN);
  float lift = dot(v, light);
  n *= CM_INV_SQRT_3;
  vec3 ratios = v / n;
  float coeff = dot(ratios, sat) / 3.0;
  vec3 o = max((1.0 - ratios) * coeff + ratios, min(ratios, vec3(0.0)));
  n /= cmNorm(o) * CM_INV_SQRT_3;
  n *= max(1.0 + lift / avg, 0.0);
  return o * n;
}
`, Kt = `
{
  mat3 cmMix = transpose(mat3(cmRow(red, normalizeRed), cmRow(green, normalizeGreen), cmRow(blue, normalizeBlue)));
  vec3 cmSat = -colourfulness + (normalizeColourfulness ? (colourfulness.x + colourfulness.y + colourfulness.z) / 3.0 : 0.0);
  vec3 cmLight = brightness - (normalizeBrightness ? (brightness.x + brightness.y + brightness.z) / 3.0 : 0.0);
  float cmGreySum = grey.x + grey.y + grey.z;
  vec3 cmGrey = grey / ((!normalizeGrey || cmGreySum == 0.0) ? 1.0 : cmGreySum);
  bool cmMono = any(notEqual(grey, vec3(0.0)));
  float cmCompression = gamut == 0.0 ? 0.0 : 1.0 / gamut;
  bool cmIdle = cmMix == mat3(1.0) && cmSat == vec3(0.0) && cmLight == vec3(0.0) && !cmMono && cmCompression == 0.0 && !clip;
  if (!cmIdle) {
    int cmSpace = basis;
    vec3 w = CM_TO_2020 * lin;
    if (clip) w = max(w, 0.0);
    vec3 cmXyz;
    if (cmSpace == ${_.rgb}) {
      cmXyz = CM_2020_TO_XYZ * (cmMix * w);
    } else {
      vec3 cmLms = cmToLms(CM_2020_TO_XYZ * w, cmSpace) * cmAdaptation(cmSpace);
      cmXyz = cmFromLms(cmMix * cmLms, cmSpace);
    }
    vec3 cmMapped = cmGamut(cmXyz, cmCompression, clip);
    vec3 cmV = cmSpace == ${_.rgb} ? CM_XYZ_TO_2020 * cmMapped : cmToLms(cmMapped, cmSpace);
    if (clip) cmV = max(cmV, 0.0);
    cmV = cmLumaChroma(cmV, cmSat, cmLight);
    if (clip) cmV = max(cmV, 0.0);
    if (cmMono) {
      w = vec3(max(dot(cmV, cmGrey), 0.0));
    } else {
      vec3 cmBack = cmSpace == ${_.rgb} ? CM_2020_TO_XYZ * cmV : cmFromLms(cmV, cmSpace);
      if (clip) cmBack = max(cmBack, 0.0);
      w = CM_XYZ_TO_2020 * cmBack;
      if (clip) w = max(w, 0.0);
    }
    lin = CM_TO_709 * w;
  }
}
`, Q = (e, t, n, r) => ({
	key: e,
	glslType: "vec3",
	default: [...C[e]],
	range: {
		min: n,
		max: r,
		step: .001
	},
	label: t
}), $ = (e, t) => ({
	key: e,
	glslType: "bool",
	default: C[e],
	label: t
}), qt = [
	Q("red", "output red", -2, 2),
	Q("green", "output green", -2, 2),
	Q("blue", "output blue", -2, 2),
	$("normalizeRed", "normalize red"),
	$("normalizeGreen", "normalize green"),
	$("normalizeBlue", "normalize blue"),
	Q("colourfulness", "colourfulness", -1, 1),
	$("normalizeColourfulness", "normalize colourfulness"),
	Q("brightness", "brightness", -1, 1),
	$("normalizeBrightness", "normalize brightness"),
	Q("grey", "B&W", -2, 2),
	$("normalizeGrey", "normalize B&W"),
	{
		key: "basis",
		glslType: "int",
		default: C.basis,
		range: {
			min: 0,
			max: 3,
			step: 1
		},
		label: "mixing space",
		display: { options: [...v] }
	},
	{
		key: "gamut",
		glslType: "float",
		default: C.gamut,
		range: {
			min: 0,
			max: 12,
			step: .01
		},
		label: "gamut compression"
	},
	$("clip", "clip negative RGB")
], Jt = Object.fromEntries([
	"red",
	"green",
	"blue",
	"colourfulness",
	"brightness",
	"grey",
	"gamut",
	"clip"
].map((e) => {
	let t = C[e];
	return [e, typeof t == "object" ? [...t] : t];
}));
function Yt() {
	return {
		id: ht,
		name: "Channel Mixer",
		phase: "scene-linear",
		priority: 20,
		glsl: Kt,
		helpers: Gt,
		uniforms: qt,
		presetScope: "global",
		mask: { maskable: !0 },
		dormantWhen: Jt
	};
}
//#endregion
//#region src/index.tsx
var Xt = `${mt}.panel`, Zt = null;
function Qt() {
	let e = J.stores.useDevelopStore.getState();
	e.setDynParams(Ct()), e.commitEdit("Channel Mixer reset", { detail: "All settings" });
}
function $t(e) {
	Dt(e), jt(), Zt = e, e.registerProcessingStage(Yt()), e.registerPanel({
		id: Xt,
		title: "Channel Mixer",
		component: Ut,
		defaultDock: {
			module: "develop",
			direction: "right",
			width: 280
		},
		modules: ["develop"],
		onReset: Qt,
		mask: {
			component: Ut,
			owns: yt.map(G)
		}
	});
}
function en() {
	let e = Zt;
	if (e) {
		Zt = null;
		try {
			e.unregisterProcessingStage(ht);
		} catch (e) {
			console.warn("[channel-mixer] deactivate failed:", e);
		}
	}
}
//#endregion
export { Xt as PANEL_ID, $t as activate, en as deactivate };

//# sourceMappingURL=index.js.map