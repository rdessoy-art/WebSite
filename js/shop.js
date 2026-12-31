// Shop page. Each option is a radio button that carries its own photo, and for
// colours its own Stripe payment link:
//   data-image="beanie-2026-yellow"   files images/optimised/<name>-480/-800
//   data-buy="https://buy.stripe.com/..."
// To add a colour, add a radio in merchandise.html. Nothing here needs to change.

document.querySelectorAll('.product').forEach(product => {
    product.addEventListener('change', event => {
        const { image, buy, alt } = event.target.dataset;
        const files = type => `images/optimised/${image}-480.${type} 480w, images/optimised/${image}-800.${type} 800w`;
        if (image) {
            const img = product.querySelector('.product__image img');
            product.querySelector('.product__image source').srcset = files('avif');
            img.srcset = files('webp');
            img.src = `images/optimised/${image}-800.webp`;
            if (alt) img.alt = alt;
        }
        if (buy) product.querySelector('.button').href = buy;
    });
});
