// ---------- Data ----------
const IMG = 'https://image.tmdb.org/t/p/';
// Free sample clip used as a placeholder for every trailer
const TRAILER = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

// Makes one movie object. "tags" decides which extra rows it appears in.
function movie(id, title, type, poster, backdrop, genre, rating, year, tags, description) {
  return { id, title, type, genre, rating, year, tags, description,
    poster: IMG + 'w500/' + poster, background: IMG + 'original/' + (backdrop || poster) };
}

const movies = [
  movie(1, 'Interstellar', 'movie', 'gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', 'xJHokMbljvjADYdit5fK5VQsXEG.jpg', 'Sci-Fi', 8.7, 2014, ['trending','top'],
    'A team travels through a wormhole in search of a new home for humanity.'),
  movie(2, 'Inception', 'movie', '9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', 's3TBrRGB1iav7gFOCNx3H31MoES.jpg', 'Sci-Fi Action', 8.8, 2010, ['popular','top'],
    'A thief who steals secrets from dreams is asked to plant an idea instead.'),
  movie(3, 'The Dark Knight', 'movie', 'qJ2tW6WMUDux911r6m7haRef0WH.jpg', 'hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg', 'Action', 9.0, 2008, ['popular','top'],
    'Batman faces the Joker, a criminal who wants to plunge Gotham into chaos.'),
  movie(4, 'Stranger Things', 'tv', '49WJfeN0moxb9IPfGn8AIqMGskD.jpg', '56v2KjBlU4XaOv9rVYEQypROD7P.jpg', 'Sci-Fi', 8.7, 2016, ['trending','popular','top'],
    'A boy vanishes, and his friends uncover secret experiments and a strange other world.'),
  movie(5, 'Wednesday', 'tv', '9PFonBhy4cQy7Jz20NpMygczOkv.jpg', '', 'Comedy Mystery', 8.0, 2022, ['trending','popular'],
    'Wednesday Addams investigates a string of mysteries at her new school.'),
  movie(6, 'Extraction', 'movie', 'wlfDxbGEsW58vGhFljKkcR5IxDj.jpg', '', 'Action', 6.8, 2020, ['trending'],
    'A mercenary takes on a dangerous mission to rescue a kidnapped boy.'),
  movie(7, 'The Adam Project', 'movie', 'wFjboE0aFZNbVOF05fzrka9Fqyx.jpg', '', 'Sci-Fi Comedy', 6.7, 2022, ['popular'],
    'A time-travelling pilot teams up with his 12-year-old self to save the future.'),
  movie(8, 'Jumanji: Welcome to the Jungle', 'movie', 'pSgXKPU5h6U89ipF7HBYajvYt7j.jpg', '', 'Comedy Action', 6.9, 2017, ['trending'],
    'Four students are pulled into a video game and must win to get home.')
];

const rows = [
  ['Trending Now', m => m.tags.includes('trending')],
  ['Popular on StreamBox', m => m.tags.includes('popular')],
  ['Action Movies', m => m.type === 'movie' && m.genre.includes('Action')],
  ['Comedy Movies', m => m.type === 'movie' && m.genre.includes('Comedy')],
  ['Sci-Fi Movies', m => m.type === 'movie' && m.genre.includes('Sci-Fi')],
  ['Top Rated', m => m.tags.includes('top')]
];

// ---------- State ----------
const $ = id => document.getElementById(id);
let view = 'home';
let genre = 'All';
let current;          // movie shown in the modal
let myList = [];      // saved movie IDs
try { myList = JSON.parse(localStorage.getItem('myList')) || []; } catch (e) {}

// Adds or removes a movie from My List and saves it in the browser
function toggleList(id) {
  const saved = myList.includes(id);
  myList = saved ? myList.filter(x => x !== id) : [...myList, id];
  try { localStorage.setItem('myList', JSON.stringify(myList)); } catch (e) {}
  toast(saved ? 'Removed from My List' : 'Added to My List');
  render();
  updateModalButton();
}

// Builds the HTML for one movie card
function card(m) {
  const saved = myList.includes(m.id);
  return `<article class="card">
    <img src="${m.poster}" alt="${m.title} poster" loading="lazy" onerror="this.remove()">
    <button class="open" data-open="${m.id}" aria-label="Details for ${m.title}"></button>
    <button class="add" data-add="${m.id}" title="${saved ? 'Remove from' : 'Add to'} My List">${saved ? '✓' : '+'}</button>
    <div class="info">
      <h3>${m.title}</h3>
      <small>⭐ ${m.rating} | ${m.year}</small>
      <div class="extra">${m.genre}<br>${m.description}</div>
    </div>
  </article>`;
}

function row(title, list, grid) {
  if (!list.length) return '';
  const arrows = grid ? '' : `<button class="arrow left" data-scroll="-1" aria-label="Scroll left">‹</button>
    <button class="arrow right" data-scroll="1" aria-label="Scroll right">›</button>`;
  return `<section class="row ${grid ? 'grid' : ''}"><h2>${title}</h2><div class="track">${list.map(card).join('')}</div>${arrows}</section>`;
}

// Redraws the page based on the current view, genre and search text
function render() {
  const text = $('search').value.trim().toLowerCase();
  const matches = movies.filter(m =>
    (genre === 'All' || m.genre.includes(genre)) &&
    (view === 'home' || (view === 'list' ? myList.includes(m.id) : m.type === view)) &&
    (m.title + ' ' + m.genre).toLowerCase().includes(text));

  const plain = view === 'home' && genre === 'All' && !text;
  $('hero').hidden = !plain;
  $('hero').style.display = plain ? '' : 'none';
  $('filters').style.paddingTop = plain ? '' : '130px';

  const heading = text ? 'Search results' : { home: genre, tv: 'TV Shows', movie: 'Movies', list: 'My List' }[view];
  $('rows').innerHTML = plain
    ? rows.map(([title, test]) => row(title, movies.filter(test))).join('')
    : row(heading, matches, true) || `<p class="empty">${view === 'list' && !myList.length
        ? 'Your list is empty. Press + on any title to save it.'
        : 'No titles found. Try another search or choose All.'}</p>`;

  $('filters').innerHTML = ['All', 'Action', 'Comedy', 'Sci-Fi', 'Mystery']
    .map(g => `<button class="chip ${g === genre ? 'active' : ''}" data-genre="${g}">${g}</button>`).join('');
}

// ---------- Modal ----------
// Opens the details popup. If play is true, the sample trailer starts.
function openModal(id, play) {
  current = movies.find(m => m.id === id);
  $('modal-title').textContent = current.title;
  $('modal-meta').textContent = `⭐ ${current.rating} | ${current.year} | ${current.genre}`;
  $('modal-desc').textContent = current.description;
  $('modal-img').src = current.background;
  updateModalButton();
  showVideo(false);
  $('modal').showModal();
  if (play) showVideo(true);
}

// Switches the top of the popup between the picture and the video
function showVideo(on) {
  const video = $('video');
  video.style.display = on ? 'block' : 'none';
  $('modal-img').style.display = on ? 'none' : 'block';
  if (on) { video.src = TRAILER; video.play().catch(() => {}); }
  else video.pause();
}

function updateModalButton() {
  if (current) $('modal-list').textContent = myList.includes(current.id) ? '✓ Remove from My List' : '+ Add to My List';
}

function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('toast').classList.remove('show'), 1800);
}

// ---------- Events ----------
// One click listener handles all buttons, including ones created later
document.addEventListener('click', e => {
  const el = e.target.closest('button, a');
  if (!el) return;
  const d = el.dataset;
  if (d.view) {
    e.preventDefault();
    view = d.view; genre = 'All'; $('search').value = '';
    document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    render(); window.scrollTo(0, 0);
  }
  if (d.genre) { genre = d.genre; render(); }
  if (d.open) openModal(Number(d.open));
  if (d.add) toggleList(Number(d.add));
  if (d.scroll) {
    const track = el.parentElement.querySelector('.track');
    track.scrollBy({ left: d.scroll * track.clientWidth * 0.8 });
  }
});

$('search').addEventListener('input', render);
$('avatar').onclick = () => toast('Signed in as Neena');
$('close').onclick = () => $('modal').close();
$('modal').addEventListener('close', () => $('video').pause());
$('modal-play').onclick = () => showVideo(true);
$('modal-list').onclick = () => toggleList(current.id);
window.addEventListener('scroll', () => $('navbar').classList.toggle('scrolled', window.scrollY > 50));

// ---------- Start ----------
const featured = movies[0];
$('hero').style.backgroundImage =
  `linear-gradient(to top, #141414, transparent 50%), linear-gradient(to right, #000d, transparent), url(${featured.background})`;
$('hero-title').textContent = featured.title;
$('hero-meta').textContent = `${featured.genre} | ${featured.year}`;
$('hero-desc').textContent = featured.description;
$('hero-play').onclick = () => openModal(featured.id, true);
$('hero-info').onclick = () => openModal(featured.id);
render();
