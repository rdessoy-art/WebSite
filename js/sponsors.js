// Sponsor area: unlocks secure/sponsors.json in the browser with the shared
// password. Made by tools/lock_sponsor_area.py, which explains how it works.

const lockForm = document.getElementById('sponsor-form');
const lockStatus = document.getElementById('sponsor-status');
const main = document.getElementById('main');
const lockedView = [...main.childNodes];
const SESSION_KEY = 'sponsorAreaKey';      // forgotten when the tab closes

const fromBase64 = text => Uint8Array.from(atob(text), character => character.charCodeAt(0));
const toBase64 = buffer => btoa(String.fromCharCode(...new Uint8Array(buffer)));

async function deriveKey(password, locked) {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.trim()), 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(locked.salt), iterations: locked.iterations }, material, 256);
}

// Documents are locked one by one in secure/files/, with their keys inside the
// locked page. Each is fetched the first time it is opened.
const documents = new Map();
async function getDocument(name, key) {
    if (!documents.has(name)) {
        const response = await fetch(`secure/files/${name}.locked`, { cache: 'no-cache' });
        if (!response.ok) throw new Error('unavailable');
        const fileKey = await crypto.subtle.importKey('raw', fromBase64(key), 'AES-GCM', false, ['decrypt']);
        const file = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(12) }, fileKey, await response.arrayBuffer());
        documents.set(name, URL.createObjectURL(new Blob([file], { type: 'application/pdf' })));
    }
    return documents.get(name);
}

async function openDocument(event) {
    event.preventDefault();
    const { file, key, view } = event.currentTarget.dataset;
    const status = main.querySelector('[data-file-status]');
    // Browsers only allow a new tab at the moment of the click, before the file is ready.
    const tab = view === undefined ? null : window.open('', '_blank');
    status.textContent = 'Getting the document…';
    try {
        const url = await getDocument(file, key);
        if (tab) {
            tab.location = url;
        } else {
            const save = document.createElement('a');
            save.href = url;
            save.download = file;
            save.click();
        }
        status.textContent = '';
    } catch {
        tab?.close();
        status.textContent = 'That document could not be opened. Please try again, or email us and we will send it.';
    }
}

// "Make a post": hands the words and photo to the sponsor's own app or site, where
// they are already signed in and press Post themselves. No site lets a web page
// attach a photo, and Facebook and Instagram do not accept words either, so for
// those the photo is saved and the words are copied, ready to add.
const SITES = {
    LinkedIn: text => `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`,
    X: text => `https://x.com/intent/post?text=${encodeURIComponent(text)}`,
};

function setUpComposer(form) {
    const words = form.querySelector('textarea');
    const status = form.querySelector('[data-post-status]');
    const chosen = name => form.querySelector(`input[name="${name}"]:checked`).value;
    let photo = null;       // fetched as soon as it is chosen: phones only allow sharing straight after a tap

    async function loadPhoto() {
        photo = null;
        const path = chosen('photo');
        try {
            const response = await fetch(path);
            if (!response.ok) throw new Error('unavailable');
            const file = new File([await response.blob()], path.split('/').pop(), { type: 'image/jpeg' });
            if (path === chosen('photo')) photo = file;
        } catch { /* the buttons say so if it is still missing */ }
    }

    // True once every [bracket] has been filled in; otherwise takes them to the first one.
    function wordsReady() {
        const gap = words.value.match(/\[[^\]]*\]/);
        if (!gap) return true;
        words.focus();
        words.setSelectionRange(gap.index, gap.index + gap[0].length);
        status.textContent = `Please fill in ${gap[0]} first.`;
        return false;
    }
    async function copyWords() {
        try { await navigator.clipboard.writeText(words.value); return true; } catch { return false; }
    }
    function savePhoto() {
        const save = document.createElement('a');
        save.href = chosen('photo');
        save.download = save.href.split('/').pop();
        save.click();
    }

    form.addEventListener('submit', event => event.preventDefault());
    form.querySelectorAll('input[name="post"]').forEach(input => input.addEventListener('change', () => {
        words.value = input.value;
        status.textContent = '';
    }));
    form.querySelectorAll('input[name="photo"]').forEach(input => input.addEventListener('change', loadPhoto));
    words.value = chosen('post');
    loadPhoto();

    const sample = new File([''], 'photo.jpg', { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [sample] })) form.querySelector('[data-share-area]').hidden = false;
    form.querySelector('[data-share]').addEventListener('click', async () => {
        if (!wordsReady()) return;
        if (!photo) {
            status.textContent = 'The photo is still loading. Please try again in a moment.';
            loadPhoto();
            return;
        }
        copyWords();
        try {
            await navigator.share({ files: [photo], text: words.value });
            status.textContent = 'The words are copied too, in case your app left them out.';
        } catch (error) {
            if (error.name !== 'AbortError') status.textContent = 'Sharing did not work here. Use the buttons below instead.';
        }
    });
    form.querySelectorAll('[data-site]').forEach(link => link.addEventListener('click', event => {
        if (!wordsReady()) { event.preventDefault(); return; }
        const site = link.dataset.site;
        if (SITES[site]) link.href = SITES[site](words.value);
        savePhoto();
        copyWords().then(copied => {
            status.textContent = `Photo saved${copied ? ' and words copied' : ''}. In ${site}, start a post, add the photo from your downloads${copied ? ' and paste the words if they are not there' : ' and add your words'}.`;
        });
    }));
    form.querySelector('[data-copy]').addEventListener('click', async () => {
        if (wordsReady()) status.textContent = await copyWords() ? 'Words copied.' : 'Copying did not work. Select the words and copy them yourself.';
    });
    form.querySelector('[data-save]').addEventListener('click', () => { savePhoto(); status.textContent = 'Photo saved to your downloads.'; });
}

// Throws if the key is wrong or the file has been altered.
async function showArea(rawKey, locked) {
    const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
    const page = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(locked.iv) }, key, fromBase64(locked.data));
    main.innerHTML = new TextDecoder().decode(page);
    main.querySelectorAll('[data-file]').forEach(link => link.addEventListener('click', openDocument));
    setUpComposer(main.querySelector('[data-composer]'));
    main.querySelector('[data-lock]').addEventListener('click', () => {
        sessionStorage.removeItem(SESSION_KEY);
        main.replaceChildren(...lockedView);
        window.scrollTo(0, 0);
        document.getElementById('sponsor-password').focus();
    });
    window.scrollTo(0, 0);
}

async function getLocked() {
    const response = await fetch('secure/sponsors.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('unavailable');
    return response.json();
}

lockForm.addEventListener('submit', async event => {
    event.preventDefault();
    const field = document.getElementById('sponsor-password');
    const button = lockForm.querySelector('button');
    button.disabled = true;
    lockStatus.className = 'form__status';
    lockStatus.textContent = 'Checking…';
    let message = 'The sponsor area could not be loaded. Please try again shortly.';
    try {
        const locked = await getLocked();
        message = 'That password is not right. Capital letters matter.';
        const rawKey = await deriveKey(field.value, locked);
        await showArea(rawKey, locked);
        sessionStorage.setItem(SESSION_KEY, toBase64(rawKey));
        lockStatus.textContent = '';
    } catch {
        lockStatus.classList.add('form__status--error');
        lockStatus.textContent = message;
        field.select();
    } finally {
        field.value = '';
        button.disabled = false;
    }
});

// Browsers only allow decryption on a secure (https) page.
if (!window.isSecureContext) {
    location.protocol = 'https:';
} else if (sessionStorage.getItem(SESSION_KEY)) {
    getLocked().then(locked => showArea(fromBase64(sessionStorage.getItem(SESSION_KEY)), locked))
        .catch(() => sessionStorage.removeItem(SESSION_KEY));      // the password has changed
}
