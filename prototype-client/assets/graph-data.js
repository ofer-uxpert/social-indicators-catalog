/* graph-data.js — INVENTED sample catalog for the dynamic map (client presentation only; not real catalog content).
   5 domains x 4 topics x ~5 outcomes = 100 outcomes, each with 1-2 indicators, plus a few composite indicators.
   The engine (graph-engine.js) draws whatever this file produces. To use a real source later, replace this file with
   one that sets window.JDC_GRAPH to the same shape (see the bottom of the file).

   How to edit: names live in SPEC below, one string per outcome:  "outcome name | indicator ; indicator".
   Positions are generated (cluster per domain, a ring per topic); the nodes of the approved Figma frame are CORE and pinned.
   Relations: chains inside a topic, a few links between topics, BRIDGES between domains, indicator links with
   exists / gap / missing. The pseudo-random choices use a fixed seed, so the map is identical on every load. */
(function () {
  var DOMAINS = {
    econ: 'ביטחון כלכלי', health: 'בריאות', edu: 'חינוך ופיתוח', wellbeing: 'רווחה נפשית וחברתית', belong: 'שייכות ומעורבות'
  };
  var ORDER = ['econ', 'health', 'edu', 'wellbeing', 'belong'];
  var LETTER = { econ: 'e', health: 'h', edu: 'd', wellbeing: 'w', belong: 'b' };

  /* ---------- the approved Figma frame: pinned nodes, with the original coordinates ---------- */
  var CORE = [
    { id: 'o1', kind: 'outcome', name: ['הפחתת העוני בקרב ילדים ונוער'], domain: 'econ', topic: 'מצב כלכלי', sub: 'הכנסה ורמת חיים', x: 786, y: 491, pinned: true },
    { id: 'o2', kind: 'outcome', name: ['שילוב צעירים בתעסוקה', 'ובהשכלה'], domain: 'econ', topic: 'מצב כלכלי', sub: 'תעסוקה ויציבות', x: 946, y: 671, pinned: true },
    { id: 'i3', kind: 'indicator', name: ['הכנסה פנויה ממוצעת למשפחה'], domain: 'econ', topic: 'מצב כלכלי', sub: 'הכנסה ורמת חיים', x: 506, y: 511, pinned: true },
    { id: 'i4', kind: 'indicator', name: ['שיעור תעסוקת בני נוער'], domain: 'econ', topic: 'מצב כלכלי', sub: 'תעסוקה ויציבות', x: 1086, y: 611, pinned: true },
    { id: 'i5', kind: 'indicator', name: ['גיל כניסה לשוק העבודה'], domain: 'econ', topic: 'מצב כלכלי', sub: 'תעסוקה ויציבות', x: 1026, y: 371, pinned: true },
    { id: 'x6', kind: 'outcome', name: ['חוסן קהילתי מוגבר'], domain: 'belong', topic: 'שייכות חברתית', sub: 'קהילה ובית ספר', x: 486, y: 281, pinned: true },
    { id: 'o7', kind: 'outcome', name: ['חוסן משפחתי משופר'], domain: 'econ', topic: 'מצב כלכלי', sub: 'הכנסה ורמת חיים', x: 626, y: 321, pinned: true },
    { id: 'x8', kind: 'outcome', name: ['שיפור בבריאות הנפשית', 'של בני נוער'], domain: 'wellbeing', topic: 'בריאות נפשית', sub: 'חרדה ודיכאון', x: 1126, y: 741, pinned: true },
    { id: 'c9', kind: 'composite', name: ['מדד עוני רב-ממדי'], domain: 'econ', topic: 'מצב כלכלי', sub: 'הכנסה ורמת חיים', x: 856, y: 559, pinned: true,
      children: [['k1', -166, 61], ['k2', -246, 141], ['k3', -36, 131]] },
    { id: 'k1', kind: 'indicator', name: ['שיעור אי-ביטחון תזונתי'], domain: 'health', topic: 'בריאות גופנית', child: true },
    { id: 'k2', kind: 'indicator', name: ['ממוצע שנות לימוד במשפחה'], domain: 'edu', topic: 'הישגים לימודיים', child: true },
    { id: 'k3', kind: 'indicator', name: ['מדד חוסן רגשי-חברתי'], domain: 'wellbeing', topic: 'חוסן אישי', child: true }
  ];
  var CORE_EDGES = [
    ['o7', 'x6', 'direct'], ['o7', 'o1', 'direct'], ['i3', 'o7', 'gap'], ['i3', 'o1', 'exists'],
    ['i5', 'o2', 'missing'], ['i4', 'o2', 'exists'], ['o2', 'x8', 'direct'],
    ['c9', 'o1', 'gap', false], ['c9', 'o2', 'gap', false],
    ['c9', 'k1', 'part'], ['c9', 'k2', 'part'], ['c9', 'k3', 'part']
  ];

  /* ---------- the catalog: domain -> topics -> outcomes ("outcome | indicator ; indicator") ---------- */
  var SPEC = {
    econ: { topics: [
      { name: 'מצב כלכלי', subs: ['הכנסה ורמת חיים', 'תעסוקה ויציבות', 'דיור ויוקר מחיה'], at: [825, -380], outcomes: [
        'צמצום פערי הון בין משפחות | מדד ג׳יני לפערי הכנסה ; יחס הכנסה עשירון עליון לתחתון',
        'יציבות דיור למשפחות בסיכון | שיעור הוצאה על דיור מההכנסה ; דיור בר-השגה',
        'עצמאות כלכלית של צעירים | שיעור צעירים עצמאיים כלכלית ; הכנסה ראשונה מעבודה',
        'קידום תעסוקה בשירותים החברתיים | שיעור תעסוקה בקרב מקבלי שירות',
        'הפחתת עוני בקרב משפחות חד-הוריות | שיעור עוני במשפחות חד-הוריות ; תקציב משפחתי ממוצע'] },
      { name: 'חוב וחיסכון', subs: ['חוב משקי בית', 'חיסכון וחוסן פיננסי'], at: [-440, 563], outcomes: [
        'צמצום חוב משקי בית | חוב משקי בית ; שיעור משקי בית בפיגור',
        'הגברת חיסכון משפחתי | יכולת חיסכון',
        'אוריינות פיננסית בקרב בוגרים | שיעור משתתפים בהכשרה פיננסית',
        'יציבות כלכלית של משפחות | שיעור משפחות עם רזרבה חודשית'] },
      { name: 'ביטחון תזונתי', subs: ['גישה למזון', 'תזונת ילדים'], at: [2090, 563], outcomes: [
        'ביטחון תזונתי במשפחות | עלות סל מזון בסיסי ; שיעור חוסר ביטחון תזונתי',
        'גישה למזון בריא בקהילה | מרחק מחנות מזון',
        'צמצום תלות בסיוע במזון | שיעור מקבלי סיוע במזון',
        'תזונה מאוזנת של ילדים | ארוחה חמה במסגרות חינוך'] },
      { name: 'מוביליות והזדמנויות', subs: ['מוביליות והכשרה', 'יזמות ושוויון'], at: [825, 1500], outcomes: [
        'מוביליות כלכלית בין-דורית | מדד מוביליות הכנסות',
        'שוויון הזדמנויות בתעסוקה | פער שכר בין קבוצות',
        'הכשרה מקצועית למובטלים | שיעור השתלבות אחרי הכשרה',
        'יזמות בקרב צעירים | שיעור עסקים קטנים שנוסדו בידי צעירים'] }
    ] },
    health: { at: [-1250, 1950], topics: [
      { name: 'בריאות גופנית', subs: ['בריאות ילדים', 'מחלות ומניעה'], outcomes: [
        'שיפור בבריאות הילד | מדד בריאות ילדים',
        'ירידה בתחלואה כרונית | שיעור תחלואה כרונית',
        'מניעת השמנה בילדים | שיעור השמנה',
        'חיסונים ומניעה | שיעור ילדים מחוסנים',
        'בריאות הפה והשיניים | שיעור ביקורי רופא שיניים',
        'תוחלת חיים בבריאות טובה | תוחלת חיים בבריאות'] },
      { name: 'גישה לשירותי בריאות', subs: ['זמינות וזמני המתנה', 'כיסוי וביטוח'], outcomes: [
        'גישה לשירותי בריאות | ביקורי רופא ילדים',
        'צמצום זמני המתנה לרופא מומחה | זמן המתנה למומחה',
        'שירותי בריאות בפריפריה | מרחק ממרפאה',
        'ביטוח בריאות משלים | שיעור מבוטחים',
        'המשכיות הטיפול | שיעור מטופלים עם רופא קבוע'] },
      { name: 'בריאות הנפש', subs: ['טיפול בקהילה', 'גילוי מוקדם והתמכרויות'], outcomes: [
        'טיפול בבריאות הנפש בקהילה | מספר מטופלים בקהילה',
        'שיפור בבריאות הנפשית בגיל מבוגר | מדד דיכאון בגיל מבוגר',
        'טיפול בהתמכרויות | שיעור מטופלים בגמילה',
        'זיהוי מוקדם של קשיים נפשיים | שיעור סינון מוקדם'] },
      { name: 'אורח חיים', subs: ['פעילות ותזונה', 'הרגלים ובטיחות'], outcomes: [
        'פעילות גופנית סדירה | שיעור פעילים גופנית',
        'תזונה בריאה | צריכת ירקות ופירות',
        'הפחתת עישון | שיעור מעשנים',
        'שינה איכותית | מדד איכות שינה',
        'בטיחות ומניעת פציעות | שיעור פציעות בילדים'] }
    ] },
    edu: { at: [2900, -800], topics: [
      { name: 'הישגים לימודיים', subs: ['קריאה וחשבון', 'נוכחות ונשירה'], outcomes: [
        'שיפור הישגים בקריאה ובחשבון | ציוני מבחנים ארציים',
        'צמצום פערי הישגים בין אוכלוסיות | פער בציוני מיצ״ב',
        'זכאות לתעודת בגרות | שיעור זכאות לבגרות',
        'צמצום נשירה מהלימודים | שיעור נשירה',
        'הגברת הנוכחות בבית הספר | שיעור היעדרויות',
        'שליטה במיומנויות דיגיטליות | מדד אוריינות דיגיטלית'] },
      { name: 'כישורי חיים', subs: ['מיומנויות אישיות', 'תכנון ופיננסים'], outcomes: [
        'אוריינות פיננסית בנוער | אוריינות פיננסית',
        'מיומנויות חברתיות-רגשיות | מדד מיומנויות חברתיות',
        'חשיבה ביקורתית ופתרון בעיות | מדד חשיבה ביקורתית',
        'תכנון קריירה בקרב נוער | שיעור משתתפים בייעוץ תעסוקתי',
        'אחריות אישית ומנהיגות | שיעור בני נוער בתפקידי הובלה'] },
      { name: 'מסגרות חינוך', subs: ['גיל הרך', 'איכות ואקלים'], outcomes: [
        'השתתפות בחינוך בגיל הרך | שיעור ילדים במסגרות חינוך',
        'איכות הוראה | מדד איכות הוראה',
        'אקלים בית ספרי תומך | מדד אקלים בית ספרי',
        'חינוך בלתי פורמלי | שיעור השתתפות בתנועות נוער',
        'שיתוף הורים בחינוך | שיעור הורים פעילים'] },
      { name: 'השכלה גבוהה ותעסוקה', subs: ['לימודים גבוהים', 'מעבר לעבודה'], outcomes: [
        'שילוב בהשכלה גבוהה | שיעור לומדים באקדמיה',
        'הכשרה מקצועית לבני נוער | שיעור משתתפים בהכשרה',
        'מעבר מלימודים לעבודה | זמן עד כניסה לעבודה',
        'השכלה לאורך החיים | שיעור מבוגרים בלמידה'] }
    ] },
    wellbeing: { at: [2900, 1950], topics: [
      { name: 'בריאות נפשית', subs: ['חרדה ודיכאון', 'גישה וסטיגמה'], outcomes: [
        'הפחתת חרדה ודיכאון בקרב בני נוער | שיעור סימפטומים דיכאוניים ; שימוש בשירותי בריאות הנפש',
        'שיפור בבריאות הנפשית של הורים | מדד מצוקה נפשית בקרב הורים',
        'גישה לטיפול נפשי בקהילה | זמן המתנה לטיפול',
        'מניעת התאבדות בקרב נוער | מדד התנהגות אובדנית',
        'צמצום הסטיגמה סביב בריאות הנפש | מדד עמדות כלפי טיפול נפשי'] },
      { name: 'קשרים חברתיים', subs: ['משפחה וחברים', 'בדידות ותמיכה'], outcomes: [
        'הפחתת תחושת בדידות | שיעור תחושת בדידות ; שימוש בשירותי חברה',
        'חיזוק קשרי משפחה | תדירות מפגשים משפחתיים',
        'תמיכה חברתית זמינה | מדד תמיכה חברתית נתפסת',
        'חברויות איכותיות בקרב ילדים | מדד קשרי חברות בכיתה',
        'קשרים בין-דוריים | שיעור פעילויות בין-דוריות'] },
      { name: 'איכות חיים', subs: ['רווחה אישית', 'פנאי וביטחון'], outcomes: [
        'תחושת רווחה אישית | מדד שביעות רצון מחיים',
        'איזון בין עבודה למשפחה | שעות עבודה שבועיות',
        'פנאי ותרבות | שימוש בשירותי תרבות ופנאי',
        'תחושת ביטחון אישי | מדד תחושת ביטחון בשכונה',
        'אופטימיות כלפי העתיד | מדד ציפיות לעתיד'] },
      { name: 'חוסן אישי', subs: ['ילדים ונוער', 'הורים'], outcomes: [
        'חוסן רגשי בקרב ילדים | מדד חוסן רגשי',
        'התמודדות עם משברים | מדד כושר התמודדות',
        'דימוי עצמי חיובי בקרב נוער | מדד דימוי עצמי',
        'חוסן הורי | מדד תחושת מסוגלות הורית'] }
    ] },
    belong: { at: [-1250, -800], topics: [
      { name: 'שייכות חברתית', subs: ['קהילה ובית ספר', 'שכנות ורשתות'], outcomes: [
        'תחושת שייכות לקהילה | מדד שייכות לקהילה',
        'תחושת שייכות לבית הספר | מדד שייכות בית ספרית',
        'תחושת שייכות לחברה בישראל | מדד זהות ושייכות',
        'קשרי שכנות | מדד קשרי שכנות',
        'מעורבות ברשתות תמיכה | שיעור משתתפים בקבוצות תמיכה'] },
      { name: 'זהות ותרבות', subs: ['זהות ושפה', 'יצירה ומפגש'], outcomes: [
        'שימור זהות תרבותית | שיעור משתתפים בפעילות תרבותית',
        'שפה ומורשת | שימוש בשפת אם בקהילה',
        'מפגש בין תרבויות | מדד מפגשים בין-קבוצתיים',
        'יצירה ואמנות בקהילה | שיעור משתתפים בפעילות אמנות',
        'גאווה אישית וקהילתית | מדד גאווה קהילתית'] },
      { name: 'מעורבות אזרחית', subs: ['התנדבות והשפעה', 'אמון ונוער'], outcomes: [
        'מעורבות אזרחית של בני נוער | שיעור בני נוער פעילים',
        'התנדבות | שיעור התנדבות',
        'השתתפות בקבלת החלטות מקומית | שיעור משתתפים בהליכי שיתוף',
        'אמון בממסדים | אמון חברתי',
        'הצבעה והשפעה | שיעור הצבעה'] },
      { name: 'הכלה', subs: ['בני נוער בסיכון', 'מוגבלות ונגישות'], outcomes: [
        'הכלה חברתית של בני נוער בסיכון | שיעור בני נוער בסיכון במסגרות',
        'שילוב אנשים עם מוגבלות | שיעור מועסקים עם מוגבלות',
        'צמצום אפליה | מדד חוויית אפליה',
        'נגישות שירותים לאוכלוסיות מוחלשות | מדד נגישות שירותים'] }
    ] }
  };
  /* one composite indicator per domain, in the middle of one topic: [topic index, name, [3 sub-indicators]] */
  var COMPOSITES = {
    econ: [3, 'מדד אי-שוויון כלכלי', ['מדד ג׳יני למדידת אי-שוויון', 'יחס עשירונים קיצוניים', 'שיעור הכנסה חציונית']],
    health: [0, 'מדד בריאות כולל לילדים', ['שיעור חיסוני שגרה לילדים', 'שיעור השמנה בילדים', 'שיעור תחלואה כרונית בילדים']],
    edu: [0, 'מדד הצלחה לימודית', ['ציון ממוצע בבגרות', 'שיעור המשך ללימודים', 'שיעור נשירה סמויה']],
    wellbeing: [2, 'מדד רווחה אישית משולב', ['שביעות רצון מחיים', 'תחושת משמעות', 'תחושת שמחה יומיומית']],
    belong: [2, 'מדד מעורבות קהילתית', ['שיעור התנדבות סדירה', 'השתתפות באירועי קהילה', 'חברות בארגון קהילתי']]
  };
  /* relations between domains: [from, to, type]. ids: letter of the domain + topic index + "-" + outcome index (see makeId) */
  var BRIDGES = [
    ['e0-1', 'w2-3', 'indirect'], ['e1-3', 'w1-1', 'indirect'], ['e2-0', 'h3-1', 'direct'], ['e2-3', 'h0-2', 'indirect'],
    ['e3-2', 'd3-1', 'indirect'], ['d1-0', 'e1-2', 'direct'], ['d0-3', 'b3-0', 'indirect'], ['w0-0', 'h2-3', 'indirect'],
    ['h2-0', 'x8', 'direct'], ['w1-0', 'b0-0', 'direct'], ['b2-0', 'd1-4', 'direct'], ['b3-1', 'e3-1', 'direct'],
    ['h1-2', 'e3-0', 'indirect'], ['w2-1', 'e0-3', 'indirect'], ['b0-1', 'd2-2', 'direct'], ['w3-0', 'd1-1', 'indirect'],
    ['h0-0', 'd0-4', 'indirect'], ['x8', 'w0-0', 'direct'], ['x6', 'b0-0', 'direct'],
    /* the core frame reaches out */
    ['o1', 'e0-4', 'direct'], ['o2', 'e3-2', 'direct'], ['o7', 'e1-3', 'direct'], ['o2', 'd3-0', 'indirect'],
    ['i3', 'e1-0', 'exists'], ['i5', 'e0-2', 'missing']
  ];

  /* ---------- generator ---------- */
  var seed = 20241116;
  function rnd() { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function wrap(s) {
    if (s.length <= 24) return [s];
    var w = s.split(' '), best = null;
    for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.abs(a.length - b.length); if (!best || d < best.d) best = { d: d, l: [a, b] }; }
    return best.l;
  }
  function makeId(key, t, i) { return LETTER[key] + t + '-' + i; }

  var nodes = CORE.slice(), edges = CORE_EDGES.slice(), topicsOut = {}, ring = [[-420, -420], [420, -420], [-420, 420], [420, 420]];
  /* Positions are organic on purpose: every topic is a loose, tilted ellipse, outcomes sit at uneven angles and distances,
     indicators drift off their outcome in a random direction, and every domain has its own rotation and spread. */
  function span(lo, hi) { return lo + rnd() * (hi - lo); }
  ORDER.forEach(function (key) {
    var dom = SPEC[key]; topicsOut[key] = [];
    var rot = (key === 'econ') ? 0 : span(-0.9, 0.9), cr = Math.cos(rot), sr = Math.sin(rot), shift = (key === 'econ') ? [0, 0] : [span(-420, 420), span(-380, 380)];
    dom.topics.forEach(function (tp, t) {
      topicsOut[key].push({ name: tp.name, subs: tp.subs || null });
      var c;
      if (tp.at) c = [tp.at[0] + span(-230, 230), tp.at[1] + span(-170, 170)];     /* economic security surrounds the approved frame; the first layout keeps it outside */
      else { var o = ring[t], sx = span(0.55, 1.6), sy = span(0.55, 1.6); c = [dom.at[0] + shift[0] + (o[0] * cr - o[1] * sr) * sx + span(-260, 260), dom.at[1] + shift[1] + (o[0] * sr + o[1] * cr) * sy + span(-260, 260)]; }
      var n = tp.outcomes.length, ro = 100 + 22 * n, spread = ro * span(0.9, 1.7), ids = [], lump = {};
      tp.outcomes.forEach(function (line, i) {
        var parts = line.split('|'), name = parts[0].trim(), inds = parts[1] ? parts[1].split(';').map(function (s) { return s.trim(); }) : [];
        var id = makeId(key, t, i); ids.push(id);
        var sub = tp.subs ? tp.subs[Math.floor(i * tp.subs.length / n)] : null;
        if (sub && !lump[sub]) { var la = span(0, 6.28), ld = spread * span(0.25, 0.75); lump[sub] = [Math.cos(la) * ld, Math.sin(la) * ld]; }     /* the sub-topics drift apart as lumps */
        var th = span(0, 6.28), rr = spread * Math.sqrt(rnd()) * 0.75, lo = sub ? lump[sub] : [0, 0];
        var ox = c[0] + lo[0] + rr * Math.cos(th), oy = c[1] + lo[1] + rr * Math.sin(th);
        nodes.push({ id: id, kind: 'outcome', name: wrap(name), domain: key, topic: tp.name, sub: sub, x: Math.round(ox), y: Math.round(oy) });
        var out = Math.atan2(oy - c[1], ox - c[0]);
        inds.forEach(function (iname, j) {
          var a = out + span(-1.6, 1.6), dist = span(80, 240), iid = id + '.' + j;
          nodes.push({ id: iid, kind: 'indicator', name: wrap(iname), domain: key, topic: tp.name, sub: sub, x: Math.round(ox + dist * Math.cos(a)), y: Math.round(oy + dist * Math.sin(a)) });
          var r = rnd(); edges.push([id, iid, j === 0 || r < 0.6 ? 'exists' : (r < 0.85 ? 'gap' : 'missing')]);
          if (j === 1 && rnd() < 0.3 && i + 1 < n) edges.push([makeId(key, t, i + 1), iid, 'gap']);
        });
      });
      for (var i = 0; i < ids.length - 1; i++) edges.push([ids[i], ids[i + 1], 'direct']);
      for (var i2 = 0; i2 + 2 < ids.length; i2 += 2) edges.push([ids[i2], ids[i2 + 2], 'indirect']);
      if (t > 0) edges.push([makeId(key, t - 1, 0), ids[0], 'indirect']);
      var cp = COMPOSITES[key];
      if (cp && cp[0] === t) {
        var cid = key + '-comp', kids = [], k0 = span(0, 6.28);
        cp[2].forEach(function (kn, j) {
          var a = k0 + (Math.PI * 2 * j) / 3, kid = cid + '.' + j;
          nodes.push({ id: kid, kind: 'indicator', name: wrap(kn), domain: key, topic: tp.name, sub: sub0(tp), child: true });
          kids.push([kid, Math.round(115 * Math.cos(a)), Math.round(115 * Math.sin(a))]);
          edges.push([cid, kid, 'part']);
        });
        nodes.push({ id: cid, kind: 'composite', name: wrap(cp[1]), domain: key, topic: tp.name, sub: sub0(tp), x: Math.round(c[0] + span(-160, 160)), y: Math.round(c[1] + span(-160, 160)), children: kids });
        edges.push([ids[0], cid, 'exists']); edges.push([ids[2], cid, 'gap']);
      }
    });
  });
  function sub0(tp) { return tp.subs ? tp.subs[0] : null; }
  BRIDGES.forEach(function (b) { edges.push(b); });

  /* ---------- details shared by the map, its panel and the list view: description, population, frequency, source, counts ---------- */
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
  function pick(list, id, salt) { return list[hash(id + salt) % list.length]; }
  var POPS = ['כלל האוכלוסייה', 'כלל האוכלוסייה', 'ילדים ונוער', 'צעירים', 'משפחות', 'נשים', 'בני נוער', 'חרדים', 'ערבים'];
  var FREQS = ['שנתי', 'שנתי', 'שנתי', 'רבעוני', 'חודשי'];
  var SOURCES = {
    econ: ['ביטוח לאומי', 'סקר הכנסות', 'שירות התעסוקה', 'הלמ"ס', 'מקור מנהלי'], health: ['משרד הבריאות', 'סקר חברתי', 'מקור מנהלי'],
    edu: ['משרד החינוך', 'הלמ"ס', 'מקור מנהלי'], wellbeing: ['סקר חברתי', 'משרד הבריאות', 'מקור מנהלי'], belong: ['סקר חברתי', 'הלמ"ס', 'מקור מנהלי']
  };
  var KNOWN = {
    o1: ['ילדים ונוער חווים ביטחון כלכלי ואינם חיים מתחת לקו העוני לאורך זמן', 'ילדים ונוער'],
    o2: ['בני נוער וצעירים משתלבים בתעסוקה, בהכשרה או בהכשרה מקצועית מתמשכת', 'צעירים'],
    o7: ['משפחות מתמודדות בהצלחה עם משברים כלכליים ותפקודיים, ומקבלות תמיכה מותאמת בקהילה', 'כלל האוכלוסייה'],
    x6: ['קהילות מגייסות משאבים ושותפים כדי להתמודד עם אתגרים משותפים', 'כלל האוכלוסייה'],
    x8: ['בני נוער מקבלים מענה רגשי וייעוץ פסיכולוגי במרכזים מקומיים', 'בני נוער'],
    i5: ['הגיל החציוני שבו צעירים משתלבים לראשונה בשוק העבודה', 'חרדים', 'שנתי', 'ביטוח לאומי'],
    k1: ['משקי בית עם חוסר ביטחון תזונתי', 'כלל האוכלוסייה', 'שנתי', 'סקר חברתי'],
    k2: ['ממוצע שנות לימוד בקרב בני 25 ומעלה', 'כלל האוכלוסייה', 'שנתי', 'הלמ"ס'],
    c9: ['מדד מסכם חמישה ממדי מצוקה חברתית-כלכלית', 'כלל האוכלוסייה', 'שנתי', 'ריבוי מקורות']
  };
  var byId = {}; nodes.forEach(function (n) { byId[n.id] = n; n.st = { infl: 0, infd: 0, inds: 0, direct: 0, indirect: 0 }; });
  edges.forEach(function (e) {
    var a = byId[e[0]], b = byId[e[1]], t = e[2];
    if (t === 'direct') { a.st.infd++; b.st.infl++; }
    else if (t === 'exists' || t === 'gap' || t === 'missing') {
      var o = a.kind === 'outcome' ? a : b, i = a.kind === 'outcome' ? b : a;
      o.st.inds++; if (t === 'exists') i.st.direct++; else i.st.indirect++;
    }
  });
  nodes.forEach(function (n) {
    var k = KNOWN[n.id], topic = n.topic, dom = DOMAINS[n.domain];
    n.pop = k ? k[1] : pick(POPS, n.id, 'p');
    if (n.kind === 'outcome') n.desc = k ? k[0] : 'תוצאה בנושא ' + topic + (n.sub ? ', תת-נושא ' + n.sub : '') + ', בתחום ' + dom + ', בקרב ' + n.pop + '.';
    else {
      n.freq = k && k[2] ? k[2] : pick(FREQS, n.id, 'f'); n.src = k && k[3] ? k[3] : pick(SOURCES[n.domain], n.id, 's');
      n.desc = k ? k[0] : 'מדד בנושא ' + topic + ', בתחום ' + dom + '. תדירות: ' + n.freq + ', מקור: ' + n.src + '.';
    }
    n.uses = 2 + hash(n.id + 'u') % 12;
  });

  window.JDC_GRAPH = {
    domains: DOMAINS,
    domainOrder: ORDER,
    topics: topicsOut,
    nodes: nodes,
    edges: edges,
    views: {
      /* S2: the economic security domain, framed exactly as in the approved Figma screen */
      s2: { domain: 'econ', topic: 'מצב כלכלי', frame: { x: 105, y: 175, w: 1440, h: 776 } },
      /* relations pages (S4-S7): the node in ?id= with its direct relations */
      pivot: { pivot: true }
    }
  };
})();
