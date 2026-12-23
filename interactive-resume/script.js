// Shows one section at a time and opens stories in a pop-up.
// Every section, story, job and skill has an id, and the address after "#"
// decides what is on screen. Without this script the page still works as one
// long page.
{
  const page = document.documentElement;
  const sections = [...document.querySelectorAll('main > section')];
  const stories = [...document.querySelectorAll('.story')];
  const skills = [...document.querySelectorAll('.skill-list a')];
  const menu = document.getElementById('menu');
  const menuButton = menu.querySelector('.menu-button');
  const popup = document.getElementById('popup');
  const closeButton = popup.querySelector('.close');
  const used = document.getElementById('used');
  const filter = document.querySelector('.filter');
  const siteName = document.title;

  let section = null; // the section on screen
  let address = '#about'; // where to go back to when a story closes
  let opener = null; // the link that opened the story, which gets focus back

  const setMenu = open => {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', open);
  };

  const showSection = next => {
    section = next;
    for (const s of sections) s.classList.toggle('shown', s === next);
    for (const link of menu.querySelectorAll('nav a')) {
      if (link.hash === '#' + next.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const name = next.id === 'about' ? '' : next.querySelector('h1').textContent + ' | ';
    document.title = name + siteName;
  };

  // Lists the work that used a skill, read from each story's "Skills used".
  const showSkill = link => {
    for (const s of skills) {
      if (s === link) s.setAttribute('aria-current', 'true');
      else s.removeAttribute('aria-current');
    }
    const heading = document.createElement('h2');
    heading.textContent = link.textContent;
    const list = document.createElement('ul');
    for (const story of stories) {
      const match = [...story.querySelectorAll('.skills-used a')].some(a => a.hash === link.hash);
      if (!match) continue;
      const item = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'text-link';
      a.href = '#' + story.id;
      a.textContent = story.querySelector('h2').textContent;
      item.append(a);
      list.append(item);
    }
    used.replaceChildren(heading, list);
  };

  const openStory = story => {
    const title = story.querySelector('h2');
    popup.querySelector('.story')?.remove();
    const copy = story.cloneNode(true);
    copy.removeAttribute('id');
    const copyTitle = copy.querySelector('h2');
    copyTitle.id = 'popup-title';
    copyTitle.tabIndex = -1;
    copy.setAttribute('aria-labelledby', 'popup-title');
    popup.setAttribute('aria-labelledby', 'popup-title');
    copy.querySelector('header').append(closeButton);
    popup.append(copy);
    if (!popup.open) popup.showModal();
    popup.scrollTop = 0;
    copyTitle.focus({ preventScroll: true });
    document.title = title.textContent + ' | ' + siteName;
  };

  const go = () => {
    const firstLoad = !section;
    const target = document.getElementById(location.hash.slice(1));

    if (target?.matches('.story')) {
      if (firstLoad) {
        showSection(document.getElementById('work'));
        address = '#work';
      }
      openStory(target);
      return;
    }

    const next = target?.closest('main > section') ?? (firstLoad ? sections[0] : null);
    if (!next) return; // such as the skip link
    const sameSection = next === section;
    const backFromStory = popup.open && '#' + target?.id === address;
    address = '#' + (target?.id ?? next.id);
    if (!backFromStory) opener = null;
    if (popup.open) popup.close();
    showSection(next);
    setMenu(false);
    if (backFromStory) return;

    if (skills.includes(target)) {
      showSkill(target);
      if (!sameSection) {
        target.scrollIntoView({ block: 'center' });
        target.focus({ preventScroll: true });
      }
    } else if (!target || target === next) {
      if (!firstLoad) {
        scrollTo(0, 0);
        next.querySelector('h1').focus({ preventScroll: true });
      }
    } else {
      target.scrollIntoView();
      target.querySelector('h2')?.focus({ preventScroll: true });
    }
  };

  // Closing a story puts the section's own address back.
  popup.addEventListener('close', () => {
    if (location.hash.startsWith('#story-')) {
      history.replaceState(null, '', address);
      showSection(section);
    }
    opener?.focus({ preventScroll: true });
    opener = null;
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#story-"]');
    if (link && !popup.contains(link)) opener = link;
  });
  closeButton.addEventListener('click', () => popup.close());
  popup.addEventListener('click', event => {
    if (event.target === popup) popup.close();
  });

  menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  // Choosing the section already on screen doesn't change the address.
  menu.querySelector('nav').addEventListener('click', event => {
    if (event.target.hash === location.hash) go();
  });

  filter.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    for (const b of filter.children) b.setAttribute('aria-pressed', b === button);
    for (const item of document.querySelectorAll('.item')) {
      item.hidden = button.dataset.show !== 'all' && item.dataset.kind !== button.dataset.show;
    }
  });

  page.classList.add('js');
  filter.hidden = false;
  used.hidden = false;
  document.getElementById('skills-lead').textContent = 'Choose a skill to see the work that used it.';
  showSkill(skills[0]);
  addEventListener('hashchange', go);
  go();
}
