// 5.2: Check for new versions (Help menu, and the About box). The desktop app asks GitHub for the
// latest release; these pure parts turn the answer into words. The web player needs none: it is
// always the website's newest. Unit tested (test/v520.test.js).

const RELEASES_API = 'https://api.github.com/repos/markbeachill/ukemusic/releases/latest';
const RELEASES_PAGE = 'https://github.com/markbeachill/ukemusic/releases/latest';   // redirects to …/tag/vX.Y.Z
const DOWNLOAD_PAGE = 'https://markbeachill.github.io/ukemusic/#download';

/** "v5.2.0" or "5.2.0" -> [5, 2, 0]; null when it isn't a version */
function parseVersion(text) {
  const m = /^\s*v?(\d+)\.(\d+)\.(\d+)\s*$/.exec(String(text || ''));
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** -1, 0 or 1, as a is older, the same or newer than b (null when either isn't a version) */
function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

/** The tag from where the releases page sent us: …/releases/tag/v5.2.0 -> 'v5.2.0' ('' if not there) */
function tagFromUrl(url) {
  const m = /\/releases\/tag\/([^/?#]+)/.exec(String(url || ''));
  return m ? decodeURIComponent(m[1]) : '';
}

/** GitHub's latest release (its JSON) and the version running -> what to tell the player */
function versionCheck(current, release) {
  const latest = parseVersion(release && release.tag_name) ? String(release.tag_name).trim().replace(/^v/, '') : '';
  if (!latest) return { ok: false, current, message: 'Couldn’t find the newest version just now. Try again later, or look on the website.' };
  const order = compareVersions(current, latest);
  if (order === -1) return { ok: true, newer: true, current, latest, url: DOWNLOAD_PAGE, message: `ukemusic ${latest} is out (you have ${current}).` };
  return { ok: true, newer: false, current, latest, message: `You have the newest version (${current}).` };
}

module.exports = { RELEASES_API, RELEASES_PAGE, DOWNLOAD_PAGE, tagFromUrl, parseVersion, compareVersions, versionCheck };
