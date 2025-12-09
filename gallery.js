(() => {
  const gallery = document.getElementById('gallery');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const closeBtn = document.getElementById('closeBtn');
  const filterStyle = document.getElementById('filterStyle');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const thumbs = document.getElementById('thumbs');

  let currentIndex = 0;
  let filter = 'all';
  let style = 'none';

  function nodeListToArray(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function collectImages() {
    const cards = nodeListToArray('#gallery .card');
    return cards.map(c => ({
      src: c.querySelector('img').src,
      alt: c.querySelector('img').alt,
      cat: c.dataset.cat || 'misc'
    }));
  }

  let images = collectImages();

  function openLightbox(idx) {
    currentIndex = idx;
    updateLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    highlightThumb(idx);
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    removeThumbHighlight();
  }

  function updateLightbox() {
    const img = images[currentIndex];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
  }

  function prev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateLightbox();
    highlightThumb(currentIndex);
  }

  function next() {
    currentIndex = (currentIndex + 1) % images.length;
    updateLightbox();
    highlightThumb(currentIndex);
  }

  function applyFilter() {
    const cards = nodeListToArray('.card');
    cards.forEach(card => {
      const cat = card.dataset.cat;
      const shouldShow = filter === 'all' ? true : cat === filter;
      card.classList.toggle('hidden', !shouldShow);
    });
  }

  function buildThumbs() {
    thumbs.innerHTML = '';
    images.forEach((img, i) => {
      const t = document.createElement('img');
      t.src = img.src;
      t.alt = img.alt;
      t.addEventListener('click', () => { openLightbox(i); });
      thumbs.appendChild(t);
    });
  }

  function highlightThumb(i) {
    const timgs = Array.from(thumbs.querySelectorAll('img'));
    timgs.forEach(img => img.classList.remove('active'));
    if (timgs[i]) timgs[i].classList.add('active');
  }

  function removeThumbHighlight() {
    Array.from(thumbs.querySelectorAll('img')).forEach(img => img.classList.remove('active'));
  }

  function renderGallery() {
    gallery.innerHTML = '';
    images.forEach((img, idx) => {
      const art = document.createElement('article');
      art.className = 'card';
      art.dataset.cat = img.cat || 'misc';
      art.dataset.index = idx;
      art.tabIndex = 0;

      const im = document.createElement('img');
      im.src = img.src;
      im.alt = img.alt || '';
      art.appendChild(im);

      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = img.cat ? img.cat.charAt(0).toUpperCase() + img.cat.slice(1) : 'Image';
      art.appendChild(meta);

      art.addEventListener('click', () => openLightbox(idx));
      art.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openLightbox(idx); });

      gallery.appendChild(art);
    });
    applyFilter();
    buildThumbs();
  }

  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')) {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'Escape') closeLightbox();
    }
  });

  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  closeBtn.addEventListener('click', closeLightbox);

  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      applyFilter();
    });
  });

  filterStyle.addEventListener('change', (e) => {
    style = e.target.value;
    gallery.classList.remove('filter-grayscale', 'filter-sepia', 'filter-none');
    gallery.classList.add(style === 'grayscale' ? 'filter-grayscale' : style === 'sepia' ? 'filter-sepia' : 'filter-none');
  });

  shuffleBtn.addEventListener('click', () => {
    for (let i = images.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [images[i], images[j]] = [images[j], images[i]];
    }
    renderGallery();
  });

  thumbs.addEventListener('click', (e) => {
    if (e.target.tagName === 'IMG') {
      const imgs = Array.from(thumbs.querySelectorAll('img'));
      const idx = imgs.indexOf(e.target);
      if (idx >= 0) openLightbox(idx);
    }
  });

  images = collectImages();
  renderGallery();
})();
