/* The phone menu closes itself when one of its links is followed on the same page. */
(() => {
  const menu = document.getElementById('menu');
  if (menu && menu.hidePopover) menu.addEventListener('click', e => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });
})();
