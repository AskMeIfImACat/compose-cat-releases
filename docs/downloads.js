// Links to the latest release's files. Until GitHub answers, or if it doesn't, the links on the page go to the
// releases page.
(async () => {
  'use strict';

  const repository = 'AskMeIfImACat/compose-cat-releases';
  const page = `https://github.com/${repository}/releases`;
  const names = {
    'win-x64': 'Download for Windows',
    'win-arm64': 'Download for Windows on ARM',
    'osx-arm64': 'Download for Mac with Apple silicon',
    'osx-x64': 'Download for Mac with Intel',
  };

  const links = [...document.querySelectorAll('[data-rid]')];
  const note = document.querySelector('#release');
  const button = document.querySelector('#main-download');

  function say(before, label, href, after) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    note.replaceChildren(before, link, after);
  }

  // Which file this computer needs, or null when it's not one ComposeCat runs on, or when it can't tell.
  async function thisComputer() {
    const agent = navigator.userAgent;
    const isPhone = /Android|iPhone|iPad/.test(agent) || (/Mac/.test(agent) && navigator.maxTouchPoints > 1);
    const system = isPhone ? null : /Windows/.test(agent) ? 'win' : /Macintosh/.test(agent) ? 'osx' : null;
    if (!system) {
      return null;
    }
    let architecture;
    try {
      ({ architecture } = await navigator.userAgentData.getHighEntropyValues(['architecture']));
    } catch {
      // Only Chromium tells.
    }
    if (architecture) {
      return `${system}-${architecture === 'arm' ? 'arm64' : 'x64'}`;
    }
    // Most PCs are x64. A Mac could be either, and Safari and Firefox don't say.
    return system === 'win' ? 'win-x64' : null;
  }

  async function latest() {
    const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout?.(10000),
    });
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`GitHub answered ${response.status}`);
    }
    return response.json();
  }

  let release;
  try {
    release = await latest();
  } catch {
    say('GitHub didn\'t say what the latest version is. Get it from the ', 'releases page', page, '.');
    return;
  }
  if (!release) {
    say('There\'s no release yet. The first one will be on the ', 'releases page', page, '.');
    return;
  }

  const tag = release.tag_name;
  const releasePage = `${page}/tag/${encodeURIComponent(tag)}`;
  const files = new Map(release.assets.map((asset) => [asset.name, asset]));
  const mine = await thisComputer();

  for (const link of links) {
    const { rid } = link.dataset;
    const file = files.get(`ComposeCat-${tag}-${rid}.${rid.startsWith('win') ? 'zip' : 'dmg'}`);
    link.href = file ? `${page}/download/${encodeURIComponent(tag)}/${encodeURIComponent(file.name)}` : releasePage;
    if (file) {
      link.querySelector('span').append(`, ${Math.round(file.size / 1e6)} MB`);
    }
    if (file && rid === mine) {
      link.classList.add('yours');
      button.href = link.href;
      button.textContent = names[rid];
    }
  }

  const date = new Date(release.published_at).toLocaleDateString('en', { dateStyle: 'long' });
  say(`Version ${tag.replace(/^v/, '')}, released on ${date}. `, 'See what\'s new', releasePage, '.');
})();
