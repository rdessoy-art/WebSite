// Home page: next event, latest posts and newsletters, all from data/*.json.
// Needs js/feed.js.

const NEWS_LIMIT = 3;

async function showNextEvent() {
    const box = document.getElementById('next-event');
    const data = await getJson('data/events.json');
    const publicSeasons = new Set((data.seasons || []).map(season => season.id));
    const next = upcoming((data.events || []).filter(event => publicSeasons.has(event.season_id)))[0];
    if (!next) return;
    box.replaceChildren(
        el('span', { class: 'quiet' }, 'Next'),
        el('strong', {}, [next.round_label, next.location].filter(Boolean).join(', ')),
        el('span', {}, formatDateRange(next.event_start_date, next.event_end_date)),
    );
}

// Captions use a line holding just "-" as a spacer; the first block is the summary.
function summarise(caption) {
    const first = String(caption || '').split(/\n\s*-?\s*\n/)[0].replace(/#\w+/g, '').replace(/\s+/g, ' ').trim();
    return first.length > 130 ? `${first.slice(0, 130).replace(/\s+\S*$/, '')}…` : first;
}

// The same post usually goes to Instagram and Facebook on the same day. Show it
// once, and use Facebook's copy of the photo because it is far smaller.
function mergePosts(feeds) {
    const merged = new Map();
    for (const { feed, posts } of feeds) {
        for (const post of posts) {
            const summary = summarise(post.caption || post.text);
            const key = `${String(post.timestamp).slice(0, 10)}|${summary.slice(0, 30).toLowerCase()}`;
            const image = safeImagePath(post.image_path);
            const existing = merged.get(key);
            if (!existing) {
                merged.set(key, {
                    summary, image, link: safeUrl(post.permalink), timestamp: post.timestamp,
                    source: String(feed.label || '').replace('Latest from ', ''),
                });
            } else if (feed.folder === 'facebook' && image) {
                existing.image = image;
            }
        }
    }
    return [...merged.values()].filter(post => post.link)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, NEWS_LIMIT);
}

function newsItem(post) {
    let image = null;
    if (post.image) {
        image = el('img', { src: post.image, alt: '', width: 400, height: 300, loading: 'lazy', decoding: 'async' });
        image.addEventListener('error', () => image.remove());   // e.g. a video saved as .jpg
    }
    return el('li', { class: 'news-item' }, externalLink(post.link, {}, image,
        el('p', { class: 'meta quiet' }, el('time', { datetime: post.timestamp }, formatDate(post.timestamp)),
            el('span', { class: 'source' }, ` on ${post.source}`)),
        el('p', { class: 'text' }, post.summary || 'View post')));
}

async function showNews() {
    const list = document.getElementById('news-list');
    const manifest = await getJson('data/manifest.json');
    const results = await Promise.allSettled(manifest.feeds
        .filter(feed => /^[\w-]+$/.test(feed.folder) && /^[\w.-]+$/.test(feed.file || 'posts.json'))
        .map(async feed => ({ feed, posts: (await getJson(`data/${feed.folder}/${feed.file || 'posts.json'}`)).posts || [] })));
    const posts = mergePosts(results.filter(result => result.status === 'fulfilled').map(result => result.value));
    if (posts.length) list.replaceChildren(...posts.map(newsItem));
}

async function showNewsletters() {
    const list = document.getElementById('newsletter-list');
    const { campaigns = [] } = await getJson('data/campaigns.json');
    const rows = campaigns.filter(item => safeUrl(item.archive_url))
        .sort((a, b) => new Date(b.send_time) - new Date(a.send_time))
        .map(item => el('li', {}, externalLink(safeUrl(item.archive_url), {},
            el('span', { class: 'quiet' }, formatDate(item.send_time)),
            el('span', { class: 'title' }, item.subject || item.title))));
    if (rows.length) list.replaceChildren(...rows);
}

// Each part fails on its own: the static text in the page stays if a file is missing.
for (const show of [showNextEvent, showNews, showNewsletters]) {
    show().catch(error => console.error(error));
}
