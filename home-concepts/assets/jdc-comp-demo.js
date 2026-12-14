/* Sketch-only demonstration of TWO levels of composition (section 25 of the decisions: composition is recursive).
   The sketch data has composites with one level only, so two of the components are given components of their own:
     - "שביעות רצון מחיים"  (a component of the wellbeing composite)  -> 2 indicators of the same domain
     - "ממוצע שנות לימוד במשפחה" (a component of the multi-dimensional poverty composite, canonically in education) -> 2 indicators
   It never touches JDC_GRAPH itself: the kids hang on the component as `demoKids` and are registered in the caller's byId.
   Usage:  JDCCompDemo.apply(byId);   JDCCompDemo.kidsOf(byId, node) -> the node's components (real children first, else demo kids). */
(function () {
  function mk(p, i, name) {
    return { id: p.id + '.' + i, kind: 'indicator', name: [name], domain: p.domain, topic: p.topic, sub: p.sub, child: true, st: { infl: 0, infd: 0, inds: 0, direct: 0, indirect: 0 }, pop: p.pop, freq: p.freq, src: p.src, desc: 'מדד בנושא ' + p.topic + ', רכיב של "' + p.name.join(' ') + '".' };
  }
  var DEMO = { 'wellbeing-comp.0': ['שביעות רצון מהמצב הכלכלי', 'שביעות רצון מהקשרים החברתיים'], 'k2': ['ממוצע שנות לימוד של האם', 'ממוצע שנות לימוד של האב'] };
  window.JDCCompDemo = {
    apply: function (byId) {
      Object.keys(DEMO).forEach(function (pid) {
        var p = byId[pid]; if (!p || p.demoKids) return;
        p.demoKids = DEMO[pid].map(function (nm, i) { return mk(p, i, nm); });
        p.demoKids.forEach(function (k) { byId[k.id] = k; });
      });
    },
    /* Every indicator measures at least one outcome, components included. The sketch data gives the 18 component indicators (and the demo
       components above) only their "part of" link, so on their relationship maps nothing would show. This adds, in memory only, one or two
       measured-outcome links (type "exists") to outcomes of the same topic (else the same domain). prototype-client's data file is never touched.
       Usage:  JDCCompDemo.relate(JDC_GRAPH, byId);  (after apply) */
    relate: function (G, byId) {
      function h(str) { var x = 7; for (var i = 0; i < str.length; i++) x = (x * 31 + str.charCodeAt(i)) % 9973; return x; }
      var linked = {}; G.edges.forEach(function (e) { if (e[2] !== 'part') { linked[e[0]] = 1; linked[e[1]] = 1; } });
      var outs = G.nodes.filter(function (n) { return n.kind === 'outcome'; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      Object.keys(byId).forEach(function (id) {
        var n = byId[id]; if (!n || !n.child || linked[id] || n._related) return; n._related = true;
        var same = outs.filter(function (o) { return o.domain === n.domain && o.topic === n.topic; }); if (!same.length) same = outs.filter(function (o) { return o.domain === n.domain; }); if (!same.length) return;
        var hv = h(id), a = same[hv % same.length], k = 1 + (hv % 2);
        G.edges.push([id, a.id, 'exists']);
        if (k === 2 && same.length > 1) G.edges.push([id, same[(hv + 1) % same.length].id, 'exists']);
      });
    },
    kidsOf: function (byId, n) { return n.children ? n.children.map(function (c) { return byId[c[0]]; }).filter(Boolean) : (n.demoKids || []); }
  };
})();
