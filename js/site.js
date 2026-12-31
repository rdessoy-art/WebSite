// Shared header, menu and footer. Every page loads this file, so a change here
// reaches the whole site. A page only needs:
//   <body data-page="shop">           which menu item to highlight (optional)
//   <header class="site-header"></header>  and  <footer class="site-footer"></footer>

const NAV_ITEMS = [
    { id: 'about', label: 'About', href: 'index.html#about' },
    { id: 'news', label: 'News', href: 'index.html#news' },
    { id: 'events', label: 'Calendar', href: 'events.html' },
    { id: 'sponsors', label: 'Partners', href: 'index.html#sponsors' },
    { id: 'merchandise', label: 'Shop', href: 'merchandise.html' },
    { id: 'fanclub', label: 'Racing Club', href: 'fanclub.html' },
];

const SOCIAL_LINKS = [
    { label: 'Instagram', href: 'https://www.instagram.com/harrison_dessoy55/' },
    { label: 'Facebook', href: 'https://www.facebook.com/HarrisonDessoy' },
    { label: 'YouTube', href: 'https://www.youtube.com/channel/UCco2lC1RzhZFZYTZYMhFdcA' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/harrisondessoy/' },
];

const CONTACT_EMAIL = 'Robert@DessoyRacing.com';

function renderHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const current = document.body.dataset.page;
    const links = NAV_ITEMS.map(item =>
        `<li><a href="${item.href}"${item.id === current ? ' aria-current="page"' : ''}>${item.label}</a></li>`
    ).join('');

    header.innerHTML = `
        <div class="site-header__inner">
            <a class="site-header__logo" href="index.html" aria-label="Harrison Dessoy, home">
                <img src="images/optimised/hd55-white.webp" alt="" width="34" height="34">
            </a>
            <button type="button" class="menu-button" aria-label="Menu" aria-expanded="false" aria-controls="nav">
                <span></span><span></span>
            </button>
            <nav class="site-nav" id="nav" aria-label="Main"><ul>${links}</ul></nav>
        </div>`;

    const nav = header.querySelector('.site-nav');
    const button = header.querySelector('.menu-button');
    const setOpen = open => {
        nav.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
    };
    button.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('is-open')) {
            setOpen(false);
            button.focus();
        }
    });
}

function renderFooter() {
    const footer = document.querySelector('.site-footer');
    if (!footer) return;
    const list = items => items.map(item => `<li><a href="${item.href}"${item.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${item.label}</a></li>`).join('');

    footer.innerHTML = `
        <div class="site-footer__inner">
            <div class="site-footer__columns">
                <div><h2>Racing</h2><ul>${list([...NAV_ITEMS.slice(0, 4), { label: 'Media', href: 'media.html' }])}</ul></div>
                <div><h2>Support</h2><ul>${list([...NAV_ITEMS.slice(4), { label: 'Sponsor login', href: 'sponsors-login.html' }])}</ul></div>
                <div><h2>Follow</h2><ul>${list(SOCIAL_LINKS)}</ul></div>
                <div><h2>Contact</h2><ul>
                    <li><a href="mailto:${CONTACT_EMAIL}?subject=DessoyRacing.com%20website%20enquiry">${CONTACT_EMAIL}</a></li>
                </ul></div>
            </div>
            <div class="site-footer__legal">
                <span>&copy; ${Math.max(2027, new Date().getFullYear())} Harrison Dessoy</span>
                <a href="policies/privacy-policy.html">Privacy</a>
                <a href="policies/terms-of-service.html">Terms</a>
                <span>Website by <a href="https://websites.dessoy.co.uk" target="_blank" rel="noopener">websites.dessoy.co.uk</a></span>
            </div>
        </div>`;
}

renderHeader();
renderFooter();
