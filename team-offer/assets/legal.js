(() => {
  let activeDialog = null;
  let previousOverflow = '';
  let opener = null;
  const restore = () => {
    document.documentElement.style.overflow = previousOverflow;
    activeDialog = null;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  };
  document.querySelectorAll('[data-legal-target]').forEach(link => {
    link.addEventListener('click', event => {
      const dialog = document.getElementById(link.dataset.legalTarget);
      if (!dialog || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      if (activeDialog) activeDialog.close();
      opener = link;
      previousOverflow = document.documentElement.style.overflow;
      activeDialog = dialog;
      dialog.showModal();
      dialog.querySelector('.legal-modal-scroll').scrollTop = 0;
      document.documentElement.style.overflow = 'hidden';
    });
  });
  document.querySelectorAll('.legal-modal').forEach(dialog => {
    dialog.querySelector('.legal-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', restore);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  });
})();
