// Google Analytics, loaded from this one place, and only if the visitor agrees.
// To change the ID, edit this file. A [data-cookie-choice] button asks again.
const GA_ID = 'G-Z0P3DBDMDZ';
const COOKIE_CHOICE = 'analyticsCookies';      // 'yes' or 'no', kept in the browser

// localStorage can throw in private browsing. Then nothing is remembered and nothing loads.
function cookieChoice(value) {
    try {
        if (value) localStorage.setItem(COOKIE_CHOICE, value);
        return localStorage.getItem(COOKIE_CHOICE);
    } catch { return value; }
}

function startAnalytics() {
    if (window.dataLayer) return;
    window.dataLayer = [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(script);
}

function removeAnalyticsCookies() {
    window[`ga-disable-${GA_ID}`] = true;
    const site = location.hostname.replace(/^www\./, '');
    for (const cookie of document.cookie.split('; ').filter(item => item.startsWith('_ga'))) {
        for (const domain of ['', `; domain=.${site}`]) {
            document.cookie = `${cookie.split('=')[0]}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domain}`;
        }
    }
}

function askAboutCookies() {
    if (document.querySelector('.cookies')) return;
    document.body.insertAdjacentHTML('beforeend', `
        <section class="cookies" aria-label="Cookies">
            <p>Can we use cookies to count visits? It shows us what people read. <a href="privacy.html">Privacy</a></p>
            <div><button type="button" class="button" value="no">No thanks</button><button type="button" class="button" value="yes">Yes, that’s fine</button></div>
        </section>`);
    const box = document.querySelector('.cookies');
    box.addEventListener('click', event => {
        if (event.target.tagName !== 'BUTTON') return;
        if (cookieChoice(event.target.value) === 'yes') {
            window[`ga-disable-${GA_ID}`] = false;
            startAnalytics();
        } else {
            removeAnalyticsCookies();
        }
        box.remove();
    });
}

if (cookieChoice() === 'yes') startAnalytics();
else if (cookieChoice() !== 'no') askAboutCookies();

document.querySelectorAll('[data-cookie-choice]').forEach(button => button.addEventListener('click', askAboutCookies));
