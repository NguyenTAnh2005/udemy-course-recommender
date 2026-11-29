(() => {
  const KEY = 'udemy_courses', SEEN_KEY = 'udemy_seen', PART_KEY = 'udemy_part', LAST_KEY = 'udemy_last_export';
  const last = JSON.parse(localStorage.getItem(LAST_KEY) || '[]');
  if (!last.length) { console.warn('Chưa có đợt xuất nào để xóa.'); return; }

  const store = JSON.parse(localStorage.getItem(KEY) || '{}');
  const slug = u => u.replace('https://www.udemy.com/course/', '');
  const seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'));
  last.forEach(u => { seen.add(slug(u)); delete store[u]; });

  localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
  localStorage.setItem(KEY, JSON.stringify(store));
  localStorage.setItem(PART_KEY, (+localStorage.getItem(PART_KEY) || 0) + 1);
  localStorage.removeItem(LAST_KEY);
  console.log(`Đã xóa ${last.length} dòng. Còn trong bộ nhớ: ${Object.keys(store).length} | đã xuất tổng: ${seen.size}`);
})();