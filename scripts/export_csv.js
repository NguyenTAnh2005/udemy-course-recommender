(() => {
  const TOPIC = 'all';     // 'all' hoặc tên chủ đề
  const BATCH = 500;
  const KEY = 'udemy_courses', PART_KEY = 'udemy_part', LAST_KEY = 'udemy_last_export';
  const COLS = ['url', 'title', 'topic', 'rating', 'num_ratings', 'hours', 'lectures', 'level',
                'price_now_raw', 'price_list_raw', 'price_now', 'price_list', 'collected'];

  const store = JSON.parse(localStorage.getItem(KEY) || '{}');
  const rows = Object.values(store).filter(r => TOPIC === 'all' || r.topic === TOPIC).slice(0, BATCH);
  if (!rows.length) { console.warn(`Không có dữ liệu cho chủ đề "${TOPIC}".`); return; }

  const part = (+localStorage.getItem(PART_KEY) || 0) + 1;
  const name = `${TOPIC}_part${String(part).padStart(3, '0')}.csv`;
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\ufeff' + [COLS.join(','), ...rows.map(r => COLS.map(c => esc(r[c])).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();

  localStorage.setItem(LAST_KEY, JSON.stringify(rows.map(r => r.url)));
  console.log(`Đã xuất ${rows.length} dòng → ${name}. Mở file kiểm tra, rồi mới chạy snippet confirm_clear.`);
})();