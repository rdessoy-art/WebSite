// Google Analytics, loaded from this one place on every page.
// To change the ID, or to load it only after consent, edit this file.
const GA_ID = 'G-Z0P3DBDMDZ';

window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', GA_ID);

const gaScript = document.createElement('script');
gaScript.async = true;
gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
document.head.append(gaScript);
