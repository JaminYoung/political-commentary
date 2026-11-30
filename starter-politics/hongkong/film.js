// 通用镜头表启动器（v0.4）：业务镜头全部写在 shotlist.json，模型不用手写 JS。
// 载入顺序同 starter/index.html：stage25d → film_base → moves → kit → scenes → scenes_plus → host → politics → regional → local_native → film.js
window.ready = (async () => {
  const fetchJSON = async (url, required = false) => {
    try {
      const r = await fetch(url);
      if (!r.ok) { if (required) throw Error(`读不到 ${url}（HTTP ${r.status}）`); return null; }
      return await r.json();
    } catch (e) {
      if (required) throw e;
      return null;
    }
  };

  const sl = await fetchJSON('shotlist.json', true);
  const script = await fetchJSON('script.json', false);
  const editorial = await fetchJSON('editorial.json', false);

  if (!Array.isArray(sl.shots) || !sl.shots.length) {
    throw Error('shotlist.json 缺少非空 shots 数组');
  }

  // 把 script.json 的 caption_segments 传给 film_base.js，确保烧录字幕与 SRT/VTT 断句完全一致
  const captionSegments = {};
  for (const ln of (script?.lines ?? [])) {
    if (ln?.id && Array.isArray(ln.caption_segments) && ln.caption_segments.length) {
      captionSegments[ln.id] = ln.caption_segments;
    }
  }

  const region = sl.region ?? script?.region ?? editorial?.config?.region ?? null;
  const lang = sl.lang ?? script?.lang ?? editorial?.config?.lang ?? null;
  const captionMode = sl.captionMode ?? sl.caption_mode ?? 'burned';

  const F = await FB.init({
    counts: sl.counts ?? ['assets/clips/counts.json'],
    cuts: sl.cuts ?? [],
    preload: sl.preload ?? [],
    fonts: KIT.FONTS,
    captionMode,
    captionSegments,
    subMax: sl.subMax ?? (lang === 'zh-CN' ? 18 : 16),
  });
  const K = await KIT.use(F);

  if (region && ['taiwan', 'hongkong', 'macau'].includes(region)) {
    await K.regional(region, lang ? { lang } : {});
  }

  if (sl.host) {
    const hOpt = typeof sl.host === 'object' ? {...sl.host} : {};
    const hName = hOpt.name ?? 'host';
    if (hOpt.cut === undefined) hOpt.cut = Array.isArray(sl.cuts) && sl.cuts.includes(hName);
    await KIT_HOST.use(K, hOpt);
  }

  const overlays = sl.overlays ?? editorial?.config?.overlays ?? 'full';
  if (overlays === 'none') {
    K.politics.display('no-badges');
  } else {
    if (Array.isArray(sl.badges) && sl.badges.length) {
      K.politics.badges(sl.badges);
    }
    if (sl.fiction || editorial?.config?.content_mode === 'fiction') {
      const text = typeof sl.fiction === 'string'
        ? sl.fiction
        : (editorial?.config?.fiction_marker ?? '虛構演繹 · 人物與情節均為虛構');
      K.politics.fiction(true, text);
    }
  }

  if (sl.cover && typeof K.cover === 'function') {
    window.COVER = K.cover(sl.cover);
  }

  await K.film(sl.shots);
  return K.go();
})();
