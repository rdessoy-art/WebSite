// Calendar page, driven by data/events.json (written by Publisher).
// Needs js/feed.js. The JSON format is documented in Publisher's
// public_events_sync_service.py.

function eventRow(event, isNext) {
    const links = el('div', { class: 'event__links' });
    const info = safeUrl(event.event_info_url);
    const tickets = safeUrl(event.ticket_url);
    const report = safeReportPath(event.report_url);
    // The label names the event for screen readers, as every row has the same buttons.
    const addButton = (url, text, style) => links.append(externalLink(url,
        { class: `button ${style}`, 'aria-label': `${text}: ${event.location || 'event'}, ${event.round_label || ''}` }, text));
    if (info) addButton(info, 'Event details', 'button--outline');
    if (tickets && !isPast(event)) addButton(tickets, 'Tickets', '');
    if (report) addButton(report, 'Report', '');

    return el('li', { class: isNext ? 'event event--next' : 'event' },
        el('time', { datetime: event.event_start_date }, formatDateRange(event.event_start_date, event.event_end_date)),
        el('div', {},
            el('h3', {}, event.location || ''),
            el('p', { class: 'quiet' }, [event.round_label, event.country].filter(Boolean).join(', '))),
        links);
}

function eventGroup(title, events, markFirst) {
    if (!events.length) return null;
    return el('section', { class: 'event-group' }, el('h2', {}, title),
        el('ul', {}, ...events.map((event, index) => eventRow(event, markFirst && index === 0))));
}

function renderSeason(events) {
    const next = upcoming(events);
    const done = events.filter(event => !next.includes(event))
        .sort((a, b) => String(b.event_start_date).localeCompare(String(a.event_start_date)));
    const groups = [eventGroup('Coming up', next, true), eventGroup('Completed', done, false)].filter(Boolean);
    document.getElementById('events').replaceChildren(...(groups.length ? groups
        : [el('p', {}, 'No events have been announced for this season yet.')]));
}

async function showCalendar() {
    const { events = [], seasons = [], current_season_id: current } = await getJson('data/events.json');
    if (!seasons.length) return renderSeason(events);

    const picker = document.getElementById('season-picker');
    const select = document.getElementById('season-select');
    const show = id => renderSeason(events.filter(event => event.season_id === id));

    select.replaceChildren(...seasons.map(season => el('option', { value: season.id }, season.label)));
    select.value = seasons.some(season => season.id === current) ? current : seasons[0].id;
    select.addEventListener('change', () => show(select.value));
    picker.hidden = seasons.length < 2;
    show(select.value);
}

showCalendar().catch(error => {
    console.error(error);
    document.getElementById('events').replaceChildren(
        el('p', {}, 'The calendar could not be loaded. Please try again shortly.'));
});
