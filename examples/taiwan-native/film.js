// 台湾政论动态样片：沈伯洋 vs 蒋万安辩论交锋（10 镜快节奏合规版）
window.ready = (async () => {
  const F = await FB.init({ counts: ['assets/clips/counts.json'], cuts: [], fonts: KIT.FONTS, subMax: 12 });
  const K = await KIT.use(F);
  await K.regional('taiwan');
  K.politics.display('no-badges');

  await K.film([
    // 0 爆点突袭：大头破框 + 持续推镜
    {
      scene: 'pol-hero', until: '@b02', says: '开场抓包：这不是鬼扯是什么？！',
      claimIds: ['c1'], sourceIds: ['s1'],
      headline: '這不是鬼扯？！', sub: '全網瘋狂洗版！',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1320, personY: 80, personH: 1000,
      fill: '#ffd60a', headlineSize: 146, subSize: 80,
      shakeAt: '@b01:鬼扯', shakeAmp: 18,
      bgC1: '#b81414', bgC2: '#2a0505'
    },

    // 1 现场实拍：辩论全场（持续推进）
    {
      scene: 'footage', until: '@b03', says: '辩论全场洗版：画面回到台北辩论现场',
      claimIds: ['c1'], sourceIds: ['s1'],
      img: 'assets/img/tw-clean.jpg', push: [1.0, 1.09], focus: [960, 420], tone: 'charcoal'
    },

    // 2 现场实拍特写推进：脸部原片
    {
      scene: 'footage', until: '@b04', says: '现场原片呈现：祝蒋万安身体健康',
      claimIds: ['c1'], sourceIds: ['s1'],
      img: 'assets/img/tw-face.jpg', push: [1.0, 1.12], focus: [960, 380], tone: 'charcoal'
    },

    // 3 人物卡：申论原话拆解
    {
      scene: 'profile', until: '@b05', says: '把台上申论的两句重点并列摆出',
      claimIds: ['c1'], sourceIds: ['s1'],
      name: '沈伯洋', title: '台北市長辯論申論段',
      img: 'assets/img/tw-face.jpg',
      facts: [
        { text: '高喊把麥克風交給市民', at: '@b04:麥克風' }
      ],
      tone: 'navy'
    },

    // 4 立场/维度对照：义正辞严 vs 政见怎么做
    {
      scene: 'stance-matrix', until: '@b06', says: '台上义正辞严，但选民要看的是政见怎么做',
      claimIds: ['c1'], sourceIds: ['s1'],
      topic: '辯論聲量 vs 市政執行',
      sides: [
        { name: '台上金句', short: '台上義正辭嚴', tag: '聲量', color: 'amber', view: '把麥克風交給市民，朗朗上口很好剪', basis: '辯論申論段原話', at: '@b05' },
        { name: '選民追問', short: '政見怎麼做？', tag: '檢驗', color: 'sky', view: '好聽不等於做得到，要拿出具體做法', basis: '市政檢驗框架', at: '@b05:政見' }
      ],
      tone: 'navy'
    },

    // 5 核心门槛数据：三项检查标准
    {
      scene: 'number', until: '@b07', says: '听起来好听，现在就拿出三道硬标准来对账',
      claimIds: ['c2'], sourceIds: ['s1'],
      value: '3 項標準', brow: '對賬市政只看財源期程權責', en: 'BUDGET · TIMELINE · DUTY',
      sub: { label: '算出來的預算', value: '0 元', at: '@b06:好' },
      tone: 'navy'
    },

    // 6 公文抓包推镜：翻开政见书
    {
      scene: 'pol-evidence', until: '@b08', says: '翻开政见书对照当年承诺，关键细节摆上台面',
      claimIds: ['c2'], sourceIds: ['s1'],
      img: 'assets/img/tw-clean.jpg', imgW: 1560,
      hlBox: [260, 420, 960, 72], hlAt: '@b07:公開透明',
      badge: '全面檢驗', tone: 'charcoal'
    },

    // 7 昨非今是打脸对比 + 砸印章
    {
      scene: 'pol-slap', until: '@b09', says: '财源期程权责全是空白，重重砸下打脸印章',
      claimIds: ['c2'], sourceIds: ['s1'],
      pastTitle: '當初承諾', past: '「公開透明，權力交給市民」',
      nowTitle: '政見書一翻開', now: '財源、期程全是空白！',
      stampText: '自打臉', stampAt: '@b08:空白'
    },

    // 8 预算算不出来 + 讲得呛不等于会做事
    {
      scene: 'local-quote-card', until: '@b11', says: '连一毛钱预算都算不出来，讲得很呛不等于会做事',
      claimIds: ['c2'], sourceIds: ['s1'],
      text: '財源　期程　權責', hl: '全是空白', hlAt: '@b09:打臉',
      who: '講得再嗆 ≠ 會做事', size: 138, tone: 'charcoal'
    },

    // 9 绝杀收尾：拿什么交代？！
    {
      scene: 'pol-hero', says: '关键不是声量，而是你拿什么交代市民？！',
      claimIds: ['c2'], sourceIds: ['s1'],
      headline: '拿什麼交代？！', sub: '關鍵從來不是誰聲量大',
      img: 'assets/img/tw-shen-clean.png', imgW: 734, imgH: 790,
      personX: 1300, personY: 80, personH: 1020,
      fill: '#ffd60a', headlineSize: 146, subSize: 80,
      shakeAt: '@b11:交代', bgC1: '#b81414', bgC2: '#2a0505'
    }
  ]);
  return K.go();
})();
