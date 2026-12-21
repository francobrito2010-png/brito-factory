/* Muñeco de Franco: barba, cascos, camiseta negra con BF y tablet */
export function creaFranco(T3, { E, caj, cil, mat, M_, letras }) {
  const P = Math.PI, cap = (r, l) => new T3.CapsuleGeometry(r, l, 6, 16), bola = (r, a = 24, b = 18) => new T3.SphereGeometry(r, a, b);
  const piel = mat("#e9b48c", .6), pelo = mat("#231713", .8), polo = mat("#24252c", .75), brillo = new T3.MeshBasicMaterial();
  const g = new T3.Group(), cu = new T3.Group(), cab = new T3.Group(); g.add(cu);
  for (const s of [-.24, .24]) cu.add(E(cap(.17, .3), mat("#3a4256", .8), s, .3, 0), E(caj(.32, .2, .46, .09), M_.claro, s, .06, .07));
  const torso = E(cap(.46, .5), polo, 0, 1, 0); torso.scale.z = .82;
  const marca = E(new T3.PlaneGeometry(.3, .15), new T3.MeshBasicMaterial({ map: letras("#fff"), transparent: true }), -.17, 1.27, .372, false); marca.rotation.x = -.2;
  cab.position.set(0, 1.72, .02); cu.add(torso, marca, cab);

  const crani = E(bola(.66, 36, 28), piel, 0, .5, 0); crani.scale.set(1, .98, .92);
  const barba = E(new T3.SphereGeometry(.685, 36, 20, P * .02, P * .96, P * .56, P * .36), pelo, 0, .5, 0); barba.scale.set(1, .98, .93);
  const melena = E(new T3.SphereGeometry(.7, 36, 20, 0, P * 2, 0, P * .5), pelo, 0, .53, -.03); melena.scale.z = .95; melena.rotation.x = -.42;
  cab.add(crani, barba, melena, E(bola(.062, 16, 12), piel, 0, .42, .615));
  for (const [x, y, z, r] of [[-.3, 1, .38, .2], [-.05, 1.1, .42, .24], [.24, 1.05, .38, .21], [.44, .9, .28, .15]]) cab.add(E(bola(r, 18, 14), pelo, x, y, z));
  const ojos = [-.23, .23].map(x => { const o = new T3.Group(), e = E(bola(.085, 18, 14), M_.negro, 0, 0, 0, false); e.scale.set(.85, 1.15, .5); o.position.set(x, .53, .575); o.add(e, E(bola(.026, 8, 8), brillo, -.025, .035, .042, false)); cab.add(o); return o; });
  const cejas = [-.23, .23].map(x => { const e = E(caj(.22, .05, .06, .025), pelo, x, .73, .565, false); e.userData.suelto = true; cab.add(e); return e; });
  const boca = new T3.Group(), son = E(new T3.CircleGeometry(.15, 28, P, P), new T3.MeshBasicMaterial({ color: "#7a2b28" }), 0, 0, 0, false), die = E(caj(.25, .05, .012, .02), brillo, 0, -.028, .004, false), tri = E(new T3.TorusGeometry(.085, .02, 8, 18, P), mat("#c4776a", .5), 0, -.09, 0, false);
  boca.position.set(0, .3, .628); boca.rotation.x = .3; boca.add(son, die, tri);
  cab.add(boca, E(new T3.TorusGeometry(.73, .06, 12, 36, P), M_.negro, 0, .52, -.02));
  for (const s of [-1, 1]) cab.add(E(cil(.23, .2, 26).rotateZ(P / 2), M_.negro, s * .7, .48, 0), E(cil(.15, .22, 24).rotateZ(P / 2), M_.acc, s * .71, .48, 0));
  const brz = [-1, 1].map(s => { const b = new T3.Group(); b.position.set(s * .47, 1.32, .05); b.add(E(cap(.135, .34), polo, 0, -.24, 0), E(bola(.15, 16, 12), piel, 0, -.55, 0)); cu.add(b); return b; });
  const tabM = new T3.MeshStandardMaterial({ color: "#111" }), tab = new T3.Group(); tab.rotation.x = -.75; tab.add(E(caj(.72, .5, .06, .03), M_.negro), E(new T3.PlaneGeometry(.62, .4), tabM, 0, 0, .033, false)); cu.add(tab);

  let mir = 0;
  // fe = alegría, fm = disgusto (0..1); t = segundos desde el veredicto
  const mueve = ({ t, tot, fe, fm, mira, luz, fz }) => {
    mir += (mira - mir) * .07; const u = Math.max(fe, fm);
    cu.position.y = Math.abs(Math.sin(t * 6.5)) * .42 * fe; cu.scale.y = 1 + Math.sin(tot * 2.4) * .012; cu.rotation.y = mir * .22;
    cab.rotation.set(.04 - .2 * fe + .16 * fm, mir * .42 + Math.sin(t * 12) * .32 * fm, Math.sin(tot * 1.3) * .035);
    const pes = tot % 3.3 < .13 ? .1 : 1; ojos.forEach(o => { o.scale.y = pes * (1 - .55 * fe); });
    cejas.forEach((e, i) => { e.position.y = .755 + .06 * fe; e.rotation.z = (i ? 1 : -1) * (-.1 - .34 * fm); });
    const triste = fm > .4; son.visible = die.visible = !triste; tri.visible = triste; boca.scale.set(.8 + .35 * fe, .7 + .75 * fe, 1);
    brz.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.set(-1.02 * (1 - u) - fm * 2.75 - fe * .1, 0, s * (-.42 * (1 - u) + fe * (2.65 + Math.sin(t * 16) * .14) - fm * .42)); });
    tab.position.set(0, .98 - .1 * u, .62); tabM.emissive.copy(luz); tabM.emissiveIntensity = .8 + fz;
  };
  return { g, mueve, grupos: [cu, cab, tab, ...brz] };
}
