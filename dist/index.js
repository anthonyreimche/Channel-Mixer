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
}, ee = (() => {
	let e = .3585;
	return [
		.34567 / e,
		1,
		.2958300000000001 / e
	];
})(), te = (() => {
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
		[_.xyz]: t(b[_.xyz], ee),
		[_.bradford]: t(b[_.bradford], e(p, ee)),
		[_.cat16]: t(b[_.cat16], e(h, ee))
	};
})();
_.rgb, _.xyz, _.bradford, _.cat16, _.rgb, _.xyz, _.bradford, _.cat16;
var x = {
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
}, S = (e) => e[0] + e[1] + e[2];
function C(e, t) {
	let n = S(e);
	return t && n !== 0 ? [
		e[0] / n,
		e[1] / n,
		e[2] / n
	] : e;
}
function w(e) {
	return [
		...C(e.red, e.normalizeRed),
		...C(e.green, e.normalizeGreen),
		...C(e.blue, e.normalizeBlue)
	];
}
var T = 152587890625e-16, ne = .5773502691896258, E = [.20915914598542354, .488075320769787], re = [
	"complete",
	"simple",
	"primaries",
	"white-preserving"
], D = 1.55, ie = .02, O = .7071067811865475, k = .4082482904638631, ae = .8164965809277261, A = .5773502691896258, j = [
	O,
	k,
	A,
	-.7071067811865475,
	k,
	A,
	0,
	-.8164965809277261,
	A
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
var P = (e, t) => [
	e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
	e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
	e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
], F = (e) => e[0] + e[1] + e[2], I = (e, t) => [
	e[t],
	e[3 + t],
	e[6 + t]
];
function L(e) {
	let t = e;
	for (; t <= -Math.PI;) t += 2 * Math.PI;
	for (; t > Math.PI;) t -= 2 * Math.PI;
	return t;
}
function oe(e) {
	let t = e;
	for (; t <= -Math.PI / 2;) t += Math.PI;
	for (; t > Math.PI / 2;) t -= Math.PI;
	return t;
}
function R(e) {
	return e >= 1 ? Math.min(.5 * (e + 1), 1.5) : e >= -1 ? e : Math.max(.5 * (e - 1), -1.5);
}
function se(e) {
	return e >= 1 ? 2 * e - 1 : e >= -1 ? e : 2 * e + 1;
}
function ce(e) {
	return Math.atan(Math.max(e, 0)) / D;
}
function le(e) {
	return Math.tan(Math.min(Math.max(e, 0), .999) * D);
}
function ue(e) {
	let t = N(N(M(j), e), j), [n, r, , i, a] = t, o = L(Math.atan2(i - r, n + a)), s = Math.cos(o), c = Math.sin(o), l = s * n + c * i, u = s * r + c * a, d = -c * r + s * a, f = l - d, p = Math.hypot(.5 * f, u), m = p < 5e-5 ? 0 : oe(.5 * Math.atan2(2 * u, f)), h = l + d, g = .5 * h + p, _ = .5 * h - p;
	Math.abs(m) > Math.PI / 4 + 5e-5 && (m = oe(m - Math.PI / 2 * Math.sign(m)), [g, _] = [_, g]);
	let v = Math.hypot(t[6], t[7]);
	return {
		theta: o,
		psi: m,
		stretch1: g,
		stretch2: _,
		couplingAmount: v,
		couplingHue: v < 5e-5 ? 0 : L(Math.atan2(t[7], t[6]))
	};
}
function de(e) {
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
function z(e) {
	return b[e];
}
function B(e) {
	let t = F(e);
	return Math.abs(t) < 5e-5 ? null : [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
var V = (e) => [O * (e[0] - e[1]), k * (e[0] + e[1]) - ae * e[2]], fe = (e) => [
	O * e[0] + k * e[1],
	-.7071067811865475 * e[0] + k * e[1],
	-.8164965809277261 * e[1]
], pe = (e, t) => [Math.cos(t) * e[0] - Math.sin(t) * e[1], Math.sin(t) * e[0] + Math.cos(t) * e[1]], me = (e, t) => [
	e[0] - t[0],
	e[1] - t[1],
	e[2] - t[2]
], he = (e, t) => [
	e[0] + t[0],
	e[1] + t[1],
	e[2] + t[2]
];
function ge(e, t, n) {
	let r = n[0] - t[0], i = n[1] - t[1], a = e[0] * i - e[1] * r;
	if (Math.abs(a) < 5e-5) return Infinity;
	let o = (t[0] * i - t[1] * r) / a, s = (t[0] * e[1] - t[1] * e[0]) / a;
	return o >= 0 && s >= 0 && s <= 1 ? o : Infinity;
}
function _e(e, t) {
	let n = Infinity;
	for (let r = 0; r < 3; r++) n = Math.min(n, ge(e, t[r], t[(r + 1) % 3]));
	return n;
}
function ve(e) {
	let t = B(z(e));
	return t ? {
		white: t,
		refs: [
			0,
			1,
			2
		].map((e) => V(me(I(r, e), t)))
	} : null;
}
function ye(e, t, n, r) {
	let i = e.refs[t], a = Math.hypot(i[0], i[1]);
	if (a < 5e-5) return null;
	let o = pe([i[0] / a, i[1] / a], n), s = _e(o, e.refs);
	return s === Infinity ? null : he(e.white, fe([r * s * o[0], r * s * o[1]]));
}
function be(e, t, n) {
	let r = e.refs[t], i = V(me(n, e.white)), a = Math.hypot(i[0], i[1]);
	if (a < 5e-5) return {
		hue: 0,
		purity: 0
	};
	let o = [i[0] / a, i[1] / a], s = _e(o, e.refs);
	return s === Infinity || s < 5e-5 ? null : {
		hue: L(Math.atan2(o[1], o[0]) - Math.atan2(r[1], r[0])),
		purity: a / s
	};
}
function xe(e) {
	let t = e[0] * (e[8] * e[4] - e[7] * e[5]) - e[3] * (e[8] * e[1] - e[7] * e[2]) + e[6] * (e[5] * e[1] - e[4] * e[2]);
	return Math.abs(t) < 1e-7 ? null : n(e);
}
function Se(e, t) {
	let n = Math.max(...t.map(Math.abs));
	return n === 0 || t.some((e) => Math.abs(e) < 5e-5 * n) ? null : Ce(e, t);
}
function Ce(e, t) {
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
var we = (e) => Ce(e, [
	1,
	1,
	1
]);
function Te(e, t) {
	if (!(t.gain > 0)) return null;
	let n = F(z(e));
	if (Math.abs(n) < 5e-5) return null;
	let r = ve(e);
	if (!r) return null;
	let i = ye(r, 0, t.whiteHue, t.whitePurity), a = [
		ye(r, 0, t.redHue, t.redPurity),
		ye(r, 1, t.greenHue, t.greenPurity),
		ye(r, 2, t.blueHue, t.bluePurity)
	];
	if (!i || a.some((e) => !e)) return null;
	let o = a, s = xe(we(o));
	if (!s) return null;
	let c = t.gain * n;
	return Se(o, P(s, [
		c * i[0],
		c * i[1],
		c * i[2]
	]));
}
function Ee(e, t) {
	if (!xe(t)) return null;
	let n = F(z(e));
	if (Math.abs(n) < 5e-5) return null;
	let r = ve(e);
	if (!r) return null;
	let i = [
		t[0] + t[1] + t[2],
		t[3] + t[4] + t[5],
		t[6] + t[7] + t[8]
	], a = B(i);
	if (!a) return null;
	let o = be(r, 0, a);
	if (!o) return null;
	let s = [
		0,
		1,
		2
	].map((e) => {
		let n = B(I(t, e));
		return n ? be(r, e, n) : null;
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
		gain: F(i) / n
	};
}
var De = (e) => (e[1][0] - e[0][0]) * (e[2][1] - e[0][1]) - (e[1][1] - e[0][1]) * (e[2][0] - e[0][0]), Oe = (e) => [
	e.redRotation,
	e.greenRotation,
	e.blueRotation
], ke = (e) => [
	e.redSaturation,
	e.greenSaturation,
	e.blueSaturation
];
function Ae(e, t) {
	let n = z(e), r = ve(e);
	if (!r) return null;
	let i = [], a = [];
	for (let e = 0; e < 3; e++) {
		let n = r.refs[e];
		if (Math.hypot(n[0], n[1]) < 5e-5) return null;
		let o = 1 + ke(t)[e], s = pe(n, Oe(t)[e]), c = he(r.white, fe([o * s[0], o * s[1]]));
		i.push(c), a.push(V(me(c, r.white)));
	}
	if (Math.abs(De(a)) < ie * Math.abs(De(r.refs))) return null;
	let o = xe(we(i));
	if (!o) return null;
	let s = P(o, n);
	return n.some((e) => Math.abs(e) < 5e-5) ? null : Se(i, [
		s[0] / n[0],
		s[1] / n[1],
		s[2] / n[2]
	]);
}
function je(e, t) {
	let n = ve(e);
	if (!n) return null;
	let r = [];
	for (let e = 0; e < 3; e++) {
		let i = B(I(t, e));
		if (!i) return null;
		let a = n.refs[e], o = Math.hypot(a[0], a[1]);
		if (o < 5e-5) return null;
		let s = V(me(i, n.white)), c = Math.hypot(s[0], s[1]);
		r.push(c < 5e-5 ? {
			rotation: 0,
			saturation: -1
		} : {
			rotation: L(Math.atan2(s[1], s[0]) - Math.atan2(a[1], a[0])),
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
var Me = (e, t) => Math.max(...e.map((e, n) => Math.abs(e - t[n]))), Ne = (e, t) => Me(e, t) / Math.max(1, ...e.map(Math.abs));
function Pe(e, t, n) {
	let r = (e) => [
		e[0],
		e[1],
		e[2]
	], i = [
		r(t.red),
		r(t.green),
		r(t.blue)
	], a = i.some((e, n) => t.normalize[n] && F(e) === 0), o = i.flatMap((e, n) => C(e, t.normalize[n]));
	if (e === "complete") return {
		mode: e,
		ok: !0,
		matrix: o
	};
	if (e === "simple") {
		let n = ue(o);
		return {
			mode: e,
			ok: t.normalize.every(Boolean) && !a && Me(o, de(n)) <= 5e-5,
			matrix: o,
			values: n
		};
	}
	if (e === "primaries") {
		let t = Ee(n, o), r = t && Te(n, t);
		return {
			mode: e,
			ok: !a && !!r && Me(o, r) <= 5e-5,
			matrix: o,
			values: t ?? Fe
		};
	}
	let s = je(n, o), c = s && Ae(n, s);
	return {
		mode: e,
		ok: !a && !!c && Ne(o, c) <= 5e-5,
		matrix: o,
		values: s ?? Ie
	};
}
var Fe = {
	whiteHue: 0,
	whitePurity: 0,
	redHue: 0,
	redPurity: 1,
	greenHue: 0,
	greenPurity: 1,
	blueHue: 0,
	bluePurity: 1,
	gain: 1
}, Ie = {
	redRotation: 0,
	redSaturation: 0,
	greenRotation: 0,
	greenSaturation: 0,
	blueRotation: 0,
	blueSaturation: 0
}, Le = 1e-6, Re = (e, t) => e.every((e, n) => Math.abs(e - t[n]) <= Le), ze = {
	simple: "Turn every Normalize on.",
	primaries: "This mixer has no inverse.",
	"white-preserving": "This mixer moves the white."
}, Be = "A row sums to 0.", Ve = "A column sums to 0.", He = "White must be above black.", Ue = "That collapses the mixer.", We = "Hue needs a Purity ≠ 1.", Ge = (e) => ({
	red: e.red,
	green: e.green,
	blue: e.blue,
	normalize: [
		e.normalizeRed,
		e.normalizeGreen,
		e.normalizeBlue
	]
}), Ke = (e) => ({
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
}), qe = {
	normalizeRed: !1,
	normalizeGreen: !1,
	normalizeBlue: !1
};
function Je(e, t) {
	let n = y(e.basis), r = Pe(t, Ge(e), n);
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
var Ye = (e, t, n, r) => e.values.mode === t && e.basis === n && Re(e.matrix, r);
function Xe(e, t, n, r = []) {
	if (t === "complete") return null;
	let i = y(e.basis), a = w(e);
	return n && Ye(n, t, i, a) ? n : r.find((e) => Ye(e, t, i, a)) ?? Je(e, t).held;
}
var Ze = 64;
function Qe(e, t) {
	return [t, ...e.filter((e) => !Ye(e, t.values.mode, t.basis, t.matrix))].slice(0, Ze);
}
function $e(e, t) {
	if (t === "simple") return e.normalizeRed && e.normalizeGreen && e.normalizeBlue ? Be : ze.simple;
	if (t !== "primaries") return ze[t];
	let n = w(e);
	return [
		0,
		1,
		2
	].some((e) => Math.abs(n[e] + n[3 + e] + n[6 + e]) < 5e-5) ? Ve : n.reduce((e, t) => e + t, 0) > 0 ? ze.primaries : He;
}
function et(e, t, n = null, r = []) {
	if (t === "complete") return {
		ok: !0,
		held: null,
		patch: null
	};
	let i = Je(e, t).ok ? Xe(e, t, n, r) : null;
	return i ? t === "simple" ? {
		ok: !0,
		held: i,
		patch: null
	} : {
		ok: !0,
		held: i,
		patch: e.normalizeRed || e.normalizeGreen || e.normalizeBlue || !tt(e, i.matrix) ? {
			...qe,
			...Ke(i.matrix)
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
	return !r || Math.abs(t[r] - 1) > rt ? !1 : [.99, 1.01].some((n) => Te(e, {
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
	}, o = de(s.values);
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
		if (o = Te(i, s.values), !o && it(i, s.values, n)) return {
			ok: !1,
			why: "far-edge"
		};
	} else s = {
		mode: "white-preserving",
		values: {
			...a.values,
			[n]: r
		}
	}, o = Ae(i, s.values);
	if (!o) return {
		ok: !1,
		why: "degenerate"
	};
	let c = a.mode === "simple" ? Ke(o) : {
		...qe,
		...Ke(o)
	}, l = w({
		...e,
		...c
	});
	return Re(l, t.matrix) ? {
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
	show: (e) => L(e) / ot,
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
				show: R,
				read: se
			},
			{
				...U("stretch2", "v stretch", -1.5, 1.5, 1),
				show: R,
				read: se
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
			show: ce,
			read: le
		}]
	}
], lt = [
	"red",
	"green",
	"blue"
], ut = "Hue needs a Purity above 0.", W = (e) => e[0].toUpperCase() + e.slice(1), dt = [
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
		title: `${W(e)} primary`,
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
], ft = lt.map((e) => ({
	title: `${W(e)} primary`,
	sliders: [{
		...H(`${e}Rotation`, `${W(e)} rotation`, 180),
		label: "Rotation"
	}, {
		...st(`${e}Saturation`, `${W(e)} saturation`),
		label: "Saturation"
	}]
})), pt = "channel-mixer", mt = `${pt}.mix`, ht = [
	"red",
	"green",
	"blue",
	"colourfulness",
	"brightness",
	"grey"
], gt = [
	"normalizeRed",
	"normalizeGreen",
	"normalizeBlue",
	"normalizeColourfulness",
	"normalizeBrightness",
	"normalizeGrey",
	"clip"
], _t = ["basis", "gamut"], vt = [
	...ht,
	...gt,
	..._t
], G = (e) => `${mt}.${e}`;
function yt(e) {
	let t = {};
	for (let n of ht) t[G(n)] = [...e[n]];
	for (let n of gt) t[G(n)] = e[n];
	for (let n of _t) t[G(n)] = e[n];
	return t;
}
function bt(e) {
	return Array.isArray(e) && e.length === 3 && e.every((e) => typeof e == "number" && Number.isFinite(e)) ? [
		e[0],
		e[1],
		e[2]
	] : null;
}
function xt(e) {
	let t = { ...x };
	for (let n of ht) t[n] = bt(e[G(n)]) ?? x[n];
	for (let n of gt) {
		let r = e[G(n)];
		typeof r == "boolean" && (t[n] = r);
	}
	for (let n of _t) {
		let r = e[G(n)];
		typeof r == "number" && Number.isFinite(r) && (t[n] = r);
	}
	return t;
}
var St = () => yt(x), K = (e) => ({
	...x,
	grey: e,
	basis: _.xyz,
	clip: !0
}), Ct = {
	...x,
	normalizeGrey: !1
}, wt = (e, t, n) => ({
	...Ct,
	red: e,
	green: t,
	blue: n
}), Tt = [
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
		params: Ct
	},
	{
		id: "swap-gb",
		label: "Swap green and blue",
		params: wt([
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
		params: wt([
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
		params: wt([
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
function Et(e) {
	J = e, q = e.react;
}
//#endregion
//#region src/store.ts
var Dt = {
	tab: "mixer",
	mode: "complete",
	notice: null,
	held: null,
	recent: []
}, Ot = (e) => e === null ? "photo" : `mask:${e}`, kt = null;
function At() {
	kt = J.stores.create((e) => {
		let t = (e, t) => e.panels[t] ?? Dt, n = (n, r) => e((e) => ({ panels: {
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
function jt() {
	if (!kt) throw Error("[channel-mixer] store() called before activate()");
	return kt;
}
var Mt = (e) => jt().getState().panels[e] ?? Dt, Nt = {
	complete: "Complete",
	simple: "Simple",
	primaries: "Primaries",
	"white-preserving": "White-preserving"
}, Pt = [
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
], Ft = v.map((e, t) => ({
	value: String(t),
	label: e
})), It = (e) => /^[A-Z][a-z]/.test(e) ? e[0].toLowerCase() + e.slice(1) : e, Lt = (e) => JSON.stringify(e), Y = (e, t) => Number((Math.round(e / t) * t).toFixed((String(t).split(".")[1] ?? "").length)), Rt = [
	"Input R",
	"Input G",
	"Input B"
], zt = {
	"below-black": He,
	"far-edge": We,
	degenerate: Ue
}, Bt = (e) => ({
	red: e.red,
	green: e.green,
	blue: e.blue,
	normalizeRed: e.normalizeRed,
	normalizeGreen: e.normalizeGreen,
	normalizeBlue: e.normalizeBlue
});
function Vt() {
	let { Slider: e } = J.components, { Field: t, Select: n, SegmentedControl: r, Section: i, Stack: a, Toggle: o } = J.ui, s = J.develop.useParamScope(), c = Ot(s.maskId), { tab: l, mode: u, notice: d, held: f, recent: p } = jt()((e) => e.panels[c] ?? Dt), m = jt().getState(), h = xt(s.getParams()), g = () => xt(s.getParams()), _ = (e) => s.setParams(yt({
		...g(),
		...e
	})), v = (e, t) => s.commit(`Channel Mixer ${e}`, t ? { detail: t } : void 0), b = (e, t) => m.setNotice(c, {
		text: e,
		edit: Lt(g()),
		field: t
	}), [ee, te] = q.useState({}), x = q.useRef(/* @__PURE__ */ new Map()), S = q.useRef(null), C = q.useRef(null), w = (e) => {
		let t = x.current.get(e);
		S.current = t?.contains(t.ownerDocument.activeElement) ? e : null, C.current === e && (C.current = null), te((t) => ({
			...t,
			[e]: (t[e] ?? 0) + 1
		}));
	}, T = q.useRef(/* @__PURE__ */ new Map()), ne = (e) => {
		let t = x.current.get(e), n = t?.ownerDocument.activeElement;
		return !!t && !!n && t.contains(n) && n.matches("input[type=text]");
	}, E = q.useRef(/* @__PURE__ */ new Set()), D = (e, t, n) => {
		E.current.delete(e), T.current.delete(e), m.commitHeld(c), v(t.toLowerCase(), n);
	}, ie = (e, t) => {
		m.hold(c, t.held), _(t.patch), E.current.add(e);
	}, O = (e) => {
		let t = T.current.get(e);
		t && (m.hold(c, t.held), _(t.rows), t.unsaved || E.current.delete(e));
	}, k = (e) => {
		let t = T.current.get(e);
		t && (T.current.delete(e), t.unsaved || E.current.delete(e));
	}, ae = (e, t, n, r) => {
		let i = Y(n, t.step), a = Math.sign(i - r);
		if (a === 0) return null;
		let o = g();
		for (let n = 1;; n++) {
			let r = Y(i + a * n * t.step, t.step);
			if (r > t.max || r < t.min) return null;
			let s = at(o, e, t.field, t.read(r));
			if (s.ok) return s;
		}
	}, A = (e) => (t) => {
		t && (x.current.set(e, t), S.current === e && (S.current = null, t.querySelector("input")?.focus()));
	}, j = (t, n, r, s, c, l) => /* @__PURE__ */ q.createElement(i, {
		key: n,
		title: t
	}, /* @__PURE__ */ q.createElement("div", {
		role: "group",
		"aria-label": t
	}, /* @__PURE__ */ q.createElement(a, { gap: 2 }, Rt.map((r, i) => /* @__PURE__ */ q.createElement(e, {
		key: r,
		label: r,
		value: Y(h[n][i], .001),
		min: s,
		max: c,
		step: .001,
		defaultValue: l[i],
		onChange: (e) => {
			let t = [...g()[n]];
			t[i] = e, _({ [n]: t });
		},
		onCommit: () => v(`${It(t)} ${It(r)}`)
	})), /* @__PURE__ */ q.createElement(o, {
		label: "Normalize",
		ariaLabel: `Normalize ${It(t)}`,
		checked: h[r],
		onChange: (e) => {
			_({ [r]: e }), v(`normalize ${It(t)}`);
		}
	})))), M = Xe(h, u, f, p), N = M ? u : "complete", P = d && d.edit === Lt(h) ? d : null, F = (e) => /* @__PURE__ */ q.createElement("span", { role: "status" }, e), I = (n, r, o) => r.map((r, s) => {
		let l = r.sliders.map((t) => /* @__PURE__ */ q.createElement("div", {
			key: `${t.field}:${ee[t.field] ?? 0}`,
			ref: A(t.field),
			onPointerDown: (e) => {
				e.target === e.currentTarget.querySelector("input[type=range]") && (C.current = t.field);
			},
			onPointerUp: () => {
				C.current === t.field && (C.current = null);
			},
			onPointerCancel: () => {
				C.current === t.field && (C.current = null);
			},
			onBlur: (e) => {
				e.target === e.currentTarget.querySelector("input[type=text]") && k(t.field);
			}
		}, /* @__PURE__ */ q.createElement(e, {
			label: t.label,
			value: Y(t.show(o[t.field]), t.step),
			min: t.min,
			max: t.max,
			step: t.step,
			defaultValue: t.defaultValue,
			onChange: (e) => {
				let r = Mt(c), i = Xe(g(), n.values.mode, r.held, r.recent) ?? n, a = i.values.values, o = Y(t.show(a[t.field]), t.step);
				if (Y(t.show(t.read(e)), t.step) === o) return;
				let s = ne(t.field);
				s && !T.current.has(t.field) && T.current.set(t.field, {
					held: i,
					rows: Bt(g()),
					unsaved: E.current.has(t.field)
				});
				let l = at(g(), i, t.field, t.read(e));
				if (l.ok) {
					ie(t.field, l);
					return;
				}
				if (l.why === "unchanged") return;
				let u = l.why === "inert" ? t.inert ?? "That has no effect now." : zt[l.why];
				if (s) {
					O(t.field), b(u, t.field);
					return;
				}
				let d = l.why === "inert" ? null : ae(i, t, e, o);
				d && C.current === t.field ? b(u, t.field) : d ? ie(t.field, d) : (b(u, t.field), E.current.has(t.field) && D(t.field, t.name), w(t.field));
			},
			onCommit: () => {
				let e = Mt(c), r = (Xe(g(), n.values.mode, e.held, e.recent) ?? n).values.values;
				D(t.field, t.name, `${t.label} ${Y(t.show(r[t.field]), t.step)}`);
			}
		}))), u = P?.field !== void 0 && r.sliders.some((e) => e.field === P.field), d = /* @__PURE__ */ q.createElement(t, { hint: u ? F(P.text) : void 0 }, /* @__PURE__ */ q.createElement(a, { gap: 2 }, l));
		return r.title ? /* @__PURE__ */ q.createElement(i, {
			key: s,
			title: r.title
		}, /* @__PURE__ */ q.createElement("div", {
			role: "group",
			"aria-label": r.title
		}, d)) : /* @__PURE__ */ q.createElement(q.Fragment, { key: s }, d);
	}), L = (e) => {
		switch (e.values.mode) {
			case "simple": return I(e, ct, e.values.values);
			case "primaries": return I(e, dt, e.values.values);
			case "white-preserving": return I(e, ft, e.values.values);
		}
	}, oe = (e) => {
		let t = e, n = Mt(c), r = et(g(), t, n.held, n.recent);
		r.ok ? (m.setMode(c, t, r.held), r.patch && (_(r.patch), v("mode", Nt[t]))) : (m.setMode(c, "complete", null), b(r.notice));
	}, R = P && P.field === void 0 ? P.text : null, se = /* @__PURE__ */ q.createElement(a, { gap: 4 }, /* @__PURE__ */ q.createElement(t, { hint: R === null ? void 0 : F(R) }, /* @__PURE__ */ q.createElement(n, {
		ariaLabel: "Mixer mode",
		value: N,
		options: re.map((e) => ({
			value: e,
			label: Nt[e]
		})),
		onChange: oe
	})), M ? L(M) : [
		j("Output red", "red", "normalizeRed", -2, 2, [
			1,
			0,
			0
		]),
		j("Output green", "green", "normalizeGreen", -2, 2, [
			0,
			1,
			0
		]),
		j("Output blue", "blue", "normalizeBlue", -2, 2, [
			0,
			0,
			1
		])
	]), ce = /* @__PURE__ */ q.createElement(a, { gap: 4 }, j("Colourfulness", "colourfulness", "normalizeColourfulness", -1, 1, [
		0,
		0,
		0
	]), j("Brightness", "brightness", "normalizeBrightness", -1, 1, [
		0,
		0,
		0
	]), j("B&W", "grey", "normalizeGrey", -2, 2, [
		0,
		0,
		0
	])), le = /* @__PURE__ */ q.createElement(a, { gap: 4 }, /* @__PURE__ */ q.createElement(n, {
		ariaLabel: "Mixing space",
		value: String(y(h.basis)),
		options: Ft,
		onChange: (e) => {
			_({ basis: Number(e) }), v("mixing space");
		}
	}), /* @__PURE__ */ q.createElement(i, { title: "Gamut" }, /* @__PURE__ */ q.createElement(a, { gap: 2 }, /* @__PURE__ */ q.createElement(e, {
		label: "Compression",
		value: Y(h.gamut, .01),
		min: 0,
		max: 4,
		step: .01,
		defaultValue: 0,
		onChange: (e) => _({ gamut: e }),
		onCommit: () => v("gamut compression")
	}), /* @__PURE__ */ q.createElement(o, {
		label: "Clip negative RGB",
		checked: h.clip,
		onChange: (e) => {
			_({ clip: e }), v("clip negative RGB");
		}
	}))));
	return /* @__PURE__ */ q.createElement(a, {
		gap: 6,
		style: s.maskId === null ? { padding: 12 } : void 0
	}, /* @__PURE__ */ q.createElement(n, {
		ariaLabel: "Channel Mixer preset",
		value: "",
		placeholder: "Presets",
		options: Tt.map((e) => ({
			value: e.id,
			label: e.label
		})),
		onChange: (e) => {
			let t = Tt.find((t) => t.id === e);
			t && (s.setParams(yt(t.params)), v("preset", t.label));
		}
	}), /* @__PURE__ */ q.createElement(r, {
		size: "sm",
		value: l,
		options: Pt,
		onChange: (e) => m.setTab(c, e)
	}), l === "mixer" ? se : l === "outputs" ? ce : le);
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
var Ht = (e) => `vec3(${e.map(X).join(", ")})`, Ut = `
const float CM_NORM_MIN = ${X(T)};
const float CM_INV_SQRT_3 = ${X(ne)};
const vec2 CM_D50_UV = vec2(${X(E[0])}, ${X(E[1])});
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
  if (space == ${_.xyz}) return ${Ht(te[_.xyz])};
  if (space == ${_.bradford}) return ${Ht(te[_.bradford])};
  if (space == ${_.cat16}) return ${Ht(te[_.cat16])};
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
`, Wt = `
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
	default: [...x[e]],
	range: {
		min: n,
		max: r,
		step: .001
	},
	label: t
}), $ = (e, t) => ({
	key: e,
	glslType: "bool",
	default: x[e],
	label: t
}), Gt = [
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
		default: x.basis,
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
		default: x.gamut,
		range: {
			min: 0,
			max: 12,
			step: .01
		},
		label: "gamut compression"
	},
	$("clip", "clip negative RGB")
], Kt = Object.fromEntries([
	"red",
	"green",
	"blue",
	"colourfulness",
	"brightness",
	"grey",
	"gamut",
	"clip"
].map((e) => {
	let t = x[e];
	return [e, typeof t == "object" ? [...t] : t];
}));
function qt() {
	return {
		id: mt,
		name: "Channel Mixer",
		phase: "scene-linear",
		priority: 20,
		glsl: Wt,
		helpers: Ut,
		uniforms: Gt,
		presetScope: "global",
		mask: { maskable: !0 },
		dormantWhen: Kt
	};
}
//#endregion
//#region src/index.tsx
var Jt = `${pt}.panel`, Yt = null;
function Xt() {
	let e = J.stores.useDevelopStore.getState();
	e.setDynParams(St()), e.commitEdit("Channel Mixer reset", { detail: "All settings" });
}
function Zt(e) {
	Et(e), At(), Yt = e, e.registerProcessingStage(qt()), e.registerPanel({
		id: Jt,
		title: "Channel Mixer",
		component: Vt,
		defaultDock: {
			module: "develop",
			direction: "right",
			width: 280
		},
		modules: ["develop"],
		onReset: Xt,
		mask: {
			component: Vt,
			owns: vt.map(G)
		}
	});
}
function Qt() {
	let e = Yt;
	if (e) {
		Yt = null;
		try {
			e.unregisterProcessingStage(mt);
		} catch (e) {
			console.warn("[channel-mixer] deactivate failed:", e);
		}
	}
}
//#endregion
export { Jt as PANEL_ID, Zt as activate, Qt as deactivate };

//# sourceMappingURL=index.js.map