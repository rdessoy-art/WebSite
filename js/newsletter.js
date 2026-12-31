// Newsletter sign-up: a black band above the footer on every page that loads this file.

const MAILCHIMP_ACTION = 'https://gmail.us14.list-manage.com/subscribe/post?u=dba85c89d82fef7f216d3993b&id=6ff0d772ac&f_id=0071bce5f0';

// Mailchimp's spam trap: people never see it, bots fill it in. Leave it in.
const SPAM_TRAP = `
    <div class="newsletter__trap" aria-hidden="true">
        <input name="b_dba85c89d82fef7f216d3993b_6ff0d772ac" tabindex="-1" autocomplete="off">
    </div>`;

document.querySelector('.site-footer').insertAdjacentHTML('beforebegin', `
    <section class="signup on-dark" id="newsletter-signup" aria-labelledby="signup-title">
        <div class="wrap">
            <h2 id="signup-title">Join the newsletter</h2>
            <p data-newsletter-message role="status">Harrison’s report after each round, and what is coming next.</p>
            <form class="signup__form" method="post" target="newsletter-frame">
                <label class="visually-hidden" for="signup-email">Email address</label>
                <input id="signup-email" name="EMAIL" type="email" autocomplete="email" placeholder="Email address" required>
                ${SPAM_TRAP}
                <button class="button">Sign up</button>
            </form>
            <p class="signup__small quiet">Unsubscribe any time.</p>
        </div>
        <iframe name="newsletter-frame" title="Newsletter sign-up" hidden></iframe>
    </section>`);

const signup = document.getElementById('newsletter-signup');
const signupForm = signup.querySelector('form');

// Mailchimp answers inside the hidden iframe, so the page cannot read the result.
signupForm.action = MAILCHIMP_ACTION;
signupForm.addEventListener('submit', () => {
    setTimeout(() => {       // let the browser send the form before hiding it
        signup.querySelector('h2').textContent = 'Check your inbox';
        signup.querySelector('[data-newsletter-message]').textContent = 'Click the link in the confirmation email to finish signing up.';
        signupForm.hidden = true;
    }, 500);
});
