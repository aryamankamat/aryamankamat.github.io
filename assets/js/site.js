const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
});

nav?.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  menu.setAttribute('aria-expanded', false);
  nav.classList.remove('open');
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menu?.getAttribute('aria-expanded') !== 'true') return;
  menu.click();
  menu.focus();
});

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Email copied';
    } catch {
      button.textContent = button.dataset.copy;
    }
  });
}

document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
