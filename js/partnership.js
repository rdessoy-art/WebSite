// Partnership enquiry form: sends to Web3Forms, which emails the enquiry on.

const form = document.getElementById('partnership-form');
const formStatus = document.getElementById('form-status');

form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    formStatus.className = 'form__status';
    formStatus.textContent = 'Sending…';
    try {
        const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });
        const result = await response.json();
        if (!result.success) throw new Error('rejected');
        form.reset();
        formStatus.textContent = 'Thank you. Your enquiry has been sent.';
    } catch {
        formStatus.classList.add('form__status--error');
        formStatus.textContent = 'That did not send. Please try again, or email Robert@DessoyRacing.com.';
    } finally {
        button.disabled = false;
    }
});
