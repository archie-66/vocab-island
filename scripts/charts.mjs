// 每週由 GitHub 自動執行：抓 YouTube 官方排行榜，存成 charts.json 給網站用（使用者播放時不花 YouTube 額度）
import { writeFileSync } from 'node:fs';
// 這把金鑰本來就公開在網站裡（只能在這個專案用），所以直接寫在這裡
const KEY = process.env.YT_KEY || 'AIzaSyBull6z9wjDcQtlY1oS4ZbvLbH6V8p5--c';
const LISTS = [
  ['tw', '台灣熱門', '🇹🇼', 'PL4fGSI1pDJn68Qgd3kW_hKrqMhxAHz62W'],
  ['hk', '香港熱門', '🇭🇰', 'PL4fGSI1pDJn4jXaIjA8PNyOkIBmMWjNF9'],
  ['kr', 'K-pop', '🇰🇷', 'PL4fGSI1pDJn6jXS_Tv_N9B8Z0HTRVJE0m'],
  ['jp', '日本熱門', '🇯🇵', 'PL4fGSI1pDJn4-UIb6RKHdxam-oAUULIGB'],
  ['us', '西洋熱門', '🇺🇸', 'PL4fGSI1pDJn6O1LS0XSdF3RyO0Rq_LDeI'],
  ['global', '全球熱門', '🌏', 'PL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i'],
  ['tiktok', '抖音熱歌', '🎵', 'PLUD2d-pqyvT6_ztf31hx-5SsUUvY5UsQn'],
  ['classic', '華語經典', '💿', 'PLA9x9-eADvOq0BC1xUWADX4JmQ2c3dcFm'],
  ['anime', '動漫歌曲', '🌸', 'PLxA687tYuMWjRmMc6B3eccQb_WY7mQHTk'],
];
const get = async u => { const r = await fetch(u); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300)); return j; };
const out = { updated: new Date().toISOString(), lists: [] };
for (const [k, name, ic, pl] of LISTS) {
  try {
    let items = [], page = '';
    for (let i = 0; i < 2; i++) {
      const j = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${pl}&key=${KEY}${page ? '&pageToken=' + page : ''}`);
      items.push(...(j.items || []));
      page = j.nextPageToken; if (!page) break;
    }
    const ids = items.map(x => x.contentDetails.videoId);
    const ok = new Set();
    for (let i = 0; i < ids.length; i += 50) {
      const j = await get(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${ids.slice(i, i + 50).join(',')}&key=${KEY}`);
      for (const v of j.items || []) if (v.status.embeddable && v.status.privacyStatus === 'public') ok.add(v.id);
    }
    const songs = items.filter(x => ok.has(x.contentDetails.videoId)).map(x => ({
      id: x.contentDetails.videoId,
      t: x.snippet.title,
      ch: (x.snippet.videoOwnerChannelTitle || '').replace(/ - Topic$/, ''),
      th: (x.snippet.thumbnails && (x.snippet.thumbnails.medium || x.snippet.thumbnails.default) || {}).url || ''
    }));
    out.lists.push({ k, name, ic, n: songs.length, songs });
    console.log(k, songs.length);
  } catch (e) { console.error(k, e.message); }
}
if (out.lists.length) writeFileSync('charts.json', JSON.stringify(out));
