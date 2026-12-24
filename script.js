// Mobile menu toggle
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

mobileMenuBtn.addEventListener('click', () => {
    mobileMenuBtn.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile menu when clicking a link
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenuBtn.classList.remove('active');
        navLinks.classList.remove('active');
    });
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

// Contact form: send through Web3Forms without leaving the page.
// Without JavaScript the form still posts to Web3Forms directly.
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const statusEl = document.getElementById('form-status');
    const submitBtn = contactForm.querySelector('.form-submit');
    let sending = false;

    const setStatus = (state, ...content) => {
        statusEl.setAttribute('data-state', state);
        statusEl.replaceChildren(...content);
    };

    // If sending fails, offer an email link that keeps what the visitor typed
    const fallbackLink = (fields) => {
        const subject = `Project inquiry from ${fields.name}`;
        const body = `Name: ${fields.name}\nEmail: ${fields.email}\n\nProject:\n${fields.project}`;
        const link = document.createElement('a');
        link.href = `mailto:hello@metisdev.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        link.textContent = 'hello@metisdev.com';
        return link;
    };

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (sending) return;

        const fields = Object.fromEntries(new FormData(contactForm));
        fields.subject = `Project inquiry from ${fields.name}`;

        sending = true;
        submitBtn.setAttribute('aria-disabled', 'true');
        setStatus('sending', 'Sending...');

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(fields),
                signal: AbortSignal.timeout(15000)
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error('Submission rejected');

            contactForm.reset();
            setStatus('success', "Thanks, your message is sent. I'll reply by email.");
        } catch (error) {
            setStatus('error', "Your message didn't go through. Please email me at ", fallbackLink(fields), '. The link opens a draft with your text in it.');
        } finally {
            sending = false;
            submitBtn.removeAttribute('aria-disabled');
        }
    });
}
