// Mobile menu toggle
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

const setMenuOpen = (open) => {
    mobileMenuBtn.classList.toggle('active', open);
    navLinks.classList.toggle('active', open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
};

mobileMenuBtn.addEventListener('click', () => {
    setMenuOpen(mobileMenuBtn.getAttribute('aria-expanded') !== 'true');
});

// Close mobile menu when clicking a link
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
});

// Close mobile menu with Escape and return to the button
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        mobileMenuBtn.focus();
    }
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Reveal sections as they scroll into view
const revealTargets = document.querySelectorAll('.section');
revealTargets.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

revealTargets.forEach(el => revealObserver.observe(el));

// Contact and support forms: send through Web3Forms without leaving the page.
// Without JavaScript the forms still post to Web3Forms directly.
document.querySelectorAll('.contact-form').forEach(form => {
    const { topic, email, success } = form.dataset;
    const statusEl = form.querySelector('.form-status');
    const submitBtn = form.querySelector('.form-submit');
    let sending = false;

    const setStatus = (state, ...content) => {
        statusEl.setAttribute('data-state', state);
        statusEl.replaceChildren(...content);
    };

    // If sending fails, offer an email link that keeps what the visitor typed
    const fallbackLink = (subject) => {
        const body = [...form.querySelectorAll('.form-field')]
            .map(field => [field.querySelector('label').textContent, field.querySelector('input, select, textarea').value])
            .filter(([, value]) => value)
            .map(([label, value]) => `${label}: ${value}`)
            .join('\n');
        const link = document.createElement('a');
        link.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        link.textContent = email;
        return link;
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (sending) return;

        const fields = Object.fromEntries(new FormData(form));
        fields.subject = `${fields.service || topic}: message from ${fields.name || fields.email}`;

        sending = true;
        submitBtn.setAttribute('aria-disabled', 'true');
        setStatus('sending', 'Sending...');

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(fields),
                signal: AbortSignal.timeout(15000)
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error('Submission rejected');

            form.reset();
            setStatus('success', success);
        } catch (error) {
            setStatus('error', "Your message didn't go through. Please email ", fallbackLink(fields.subject), '. The link opens a draft with your text in it.');
        } finally {
            sending = false;
            submitBtn.removeAttribute('aria-disabled');
        }
    });
});
