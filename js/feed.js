// Helpers for anything read from data/*.json. Those files are written by the
// Publisher app from social media and Mailchimp, so treat them as UNTRUSTED:
// build elements with el() (which only ever sets text, never HTML) and pass
// every link or image path through the check that matches it.

// el('p', { class: 'quiet' }, 'text', childElement) -> <p class="quiet">...</p>
function el(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) {
        if (value !== null && value !== undefined) node.setAttribute(name, value);
    }
    node.append(...children.filter(child => child !== null && child !== undefined));
    return node;
}

// Full web address, http(s) only. Anything else returns null.
function safeUrl(value) {
    try {
        const url = new URL(value);
        return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
}

// A file inside this site, e.g. data/facebook/x.jpg. No "..", no other hosts.
function safeImagePath(value) {
    return typeof value === 'string' && /^data\/[\w-]+\/[\w.-]+\.(jpe?g|png|webp|avif)$/i.test(value) ? value : null;
}
function safeReportPath(value) {
    return typeof value === 'string' && /^debriefs\/[\w.-]+\.pdf$/i.test(value) ? value : null;
}

function externalLink(href, attributes, ...children) {
    return el('a', { href, target: '_blank', rel: 'noopener', ...attributes }, ...children);
}

async function getJson(path) {
    // no-cache: check for a newer copy each visit, so a Publisher sync shows straight away.
    const response = await fetch(path, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response.json();
}

function formatDate(value) {
    const date = new Date(value);
    return isNaN(date) ? '' : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// "19-21 March 2027", "30 April to 2 May 2027" or "4 November 2026"
function formatDateRange(startText, endText) {
    const start = new Date(`${startText}T00:00:00`);
    if (isNaN(start)) return '';
    const typed = new Date(`${endText || startText}T00:00:00`);
    const end = typed >= start ? typed : start;      // ignore a missing or mistyped end date
    const full = { day: 'numeric', month: 'long', year: 'numeric' };
    if (+start === +end) return start.toLocaleDateString('en-GB', full);
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
        return `${start.getDate()}–${end.toLocaleDateString('en-GB', full)}`;
    }
    return `${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} to ${end.toLocaleDateString('en-GB', full)}`;
}

function isPast(event) {
    const lastDay = [event.event_start_date, event.event_end_date].filter(Boolean).sort().pop();
    return new Date(`${lastDay}T23:59:59`) < new Date();
}

// Events still to come, soonest first.
function upcoming(events) {
    return events.filter(event => event.event_start_date && !isPast(event))
        .sort((a, b) => a.event_start_date.localeCompare(b.event_start_date));
}
