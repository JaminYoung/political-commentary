// 台湾政论动态样片：沈伯洋 vs 蒋万安辩论交锋（11 镜快节奏版）
window.ready = (async () => {
  const F = await FB.init({ counts: ['assets/clips/counts.json'], cuts: [], fonts: KIT.FONTS, subMax: 12 });
  const K = await KIT.use(F);
  await K.regional('taiwan');
  K.politics.display('no-badges');

  await K.film([
    // 0 爆点突袭：大头破框 + 持续推镜
    {
      scene: 'pol-hero', until: '@b02', says: '开场抓包：这不是鬼扯是什么？！',
      headline: '這不是鬼扯？！',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1320, personY: 80, personH: 1000,
      fill: '#ffd60a', headlineSize: 156,
      shakeAt: '@b01:鬼扯', shakeAmp: 18,
      bgC1: '#b81414', bgC2: '#2a0505'
    },

    // 1 洗版全网：大头特写跳剪
    {
      scene: 'pol-hero', until: '@b03', says: '全网疯狂洗版，大家都在看笑话',
      headline: '全網看笑話！', sub: '一場辯論瘋狂洗版',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1380, personY: 100, personH: 960,
      fill: '#ffffff', headlineSize: 146, subSize: 78,
      shakeAt: '@b02:洗版', bgC1: '#9e1414', bgC2: '#1c0404'
    },

    // 2 现场实拍：祝健康
    {
      scene: 'footage', until: '@b04', says: '现场原片呈现：祝蒋万安身体健康',
      img: 'assets/img/tw-clean.jpg', push: [1.0, 1.08], focus: [960, 420], tone: 'charcoal'
    },

    // 3 现场实拍特写推进：喊麦克风交给市民
    {
      scene: 'footage', until: '@b05', says: '转头高喊把麦克风交给市民',
      img: 'assets/img/tw-clean.jpg', push: [1.08, 1.18], focus: [960, 420], tone: 'charcoal'
    },

    // 4 讽刺大字：看破手脚
    {
      scene: 'pol-hero', until: '@b06', says: '选民要看的是政见怎么做',
      headline: '看破手腳！', sub: '台上義正辭嚴，政見怎麼做？',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1380, personY: 100, personH: 960,
      fill: '#ffd60a', headlineSize: 142, subSize: 76,
      shakeAt: '@b05:政見', bgC1: '#1e3a8a', bgC2: '#0b132b'
    },

    // 5 设问对账
    {
      scene: 'pol-hero', until: '@b07', says: '听起来好听，那现在就来对账',
      headline: '那我們來對賬！', sub: '聽起來好聽對不對？',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1320, personY: 80, personH: 980,
      fill: '#ffffff', headlineSize: 140, subSize: 74,
      bgC1: '#1a3f8a', bgC2: '#080c18'
    },

    // 6 翻开政见书
    {
      scene: 'local-quote-card', until: '@b08', says: '当初口口声声要公开透明',
      text: '口口聲聲　公開透明', hl: '公開透明', who: '當初喊得震天響',
      img: 'assets/img/tw-clean.jpg', size: 140, tone: 'charcoal'
    },

    // 7 昨非今是打脸对比 + 砸印章
    {
      scene: 'pol-slap', until: '@b09', says: '财源期程权责全是空白，重重砸下打脸印章',
      pastTitle: '當初承諾', past: '「公開透明，權力交給市民」',
      nowTitle: '政見書一翻開', now: '財源、期程全是空白！',
      stampText: '自打臉', stampAt: '@b08:空白'
    },

    // 8 预算算不出来，光速打脸
    {
      scene: 'local-quote-card', until: '@b10', says: '连一毛钱预算都算不出来',
      text: '財源　期程　權責', hl: '全是空白', who: '一毛錢都算不出來',
      img: 'assets/img/tw-clean.jpg', size: 138, tone: 'charcoal'
    },

    // 9 讲得呛不等于会做事
    {
      scene: 'pol-hero', until: '@b11', says: '讲得很呛不等于会做事',
      headline: '不等於會做事！', sub: '講得再嗆又如何？',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1380, personY: 100, personH: 960,
      fill: '#ffffff', headlineSize: 142, subSize: 76,
      bgC1: '#9e1414', bgC2: '#1c0404'
    },

    // 10 绝杀收尾：拿什么交代？！
    {
      scene: 'pol-hero', says: '关键不是声量，而是你拿什么交代市民？！',
      headline: '拿什麼交代？！', sub: '關鍵從來不是誰聲量大',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1300, personY: 80, personH: 1020,
      fill: '#ffd60a', headlineSize: 156, subSize: 84,
      shakeAt: '@b11:交代', bgC1: '#b81414', bgC2: '#2a0505'
    }
  ]);
  return K.go();
})();
