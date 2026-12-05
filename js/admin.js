const ADMIN_EMAIL = 'admin@uludagemlak.com';
let currentImages = [];

// Firebase Auth ile oturum yönetimi
function showAdminUI() {
  const adminControls = document.getElementById('admin-controls');
  if (adminControls) adminControls.classList.remove('hidden');
  document.querySelectorAll('.admin-only').forEach((el) => el.classList.remove('hidden'));
  document.querySelectorAll('.card-admin-actions').forEach((el) => el.classList.remove('hidden'));
  document.body.classList.add('admin-mode');
}

function hideAdminUI() {
  const adminControls = document.getElementById('admin-controls');
  if (adminControls) adminControls.classList.add('hidden');
  document.querySelectorAll('.admin-only').forEach((el) => el.classList.add('hidden'));
  document.querySelectorAll('.card-admin-actions').forEach((el) => el.classList.add('hidden'));
  document.body.classList.remove('admin-mode');
  if (window.App && window.App.setAdminListingTab) {
    window.App.setAdminListingTab('active');
  }
}

async function logout() {
  try {
    await window.auth.signOut();
    hideAdminUI();
    if (window.App) {
      window.App.renderListings();
      window.App.renderTestimonials();
    }
  } catch (e) {
    console.error('Logout hatası:', e);
  }
}

function isLoggedIn() {
  return !!window.auth.currentUser;
}

function compressImage(file, maxWidth = 800, quality = 0.65) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const webpData = canvas.toDataURL('image/webp', quality);
        if (webpData.startsWith('data:image/webp')) {
          resolve(webpData);
        } else {
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

let dragSrcIndex = null;

function renderImagePreview() {
  const previewContainer = document.getElementById('image-preview');
  if (!previewContainer) return;
  previewContainer.innerHTML = '';

  if (currentImages.length > 1) {
    const hint = document.createElement('p');
    hint.textContent = '↔ Fotoğrafları sürükleyerek veya oklarla sıralayın';
    hint.style.cssText = 'font-size: 0.75rem; color: #86868B; margin-bottom: 8px; text-align: center;';
    previewContainer.appendChild(hint);
  }

  const grid = document.createElement('div');
  grid.style.cssText = 'display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;';

  currentImages.forEach((imgSrc, index) => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: grab;';
    wrapper.draggable = true;
    wrapper.setAttribute('data-index', index);

    wrapper.addEventListener('dragstart', (e) => {
      dragSrcIndex = index;
      wrapper.style.opacity = '0.4';
      e.dataTransfer.effectAllowed = 'move';
    });

    wrapper.addEventListener('dragend', () => {
      wrapper.style.opacity = '1';
      document.querySelectorAll('#image-preview [data-index]').forEach((el) => {
        el.style.border = '';
      });
    });

    wrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      wrapper.style.border = '2px solid #0071E3';
      wrapper.style.borderRadius = '10px';
    });

    wrapper.addEventListener('dragleave', () => {
      wrapper.style.border = '';
    });

    wrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      wrapper.style.border = '';
      if (dragSrcIndex !== null && dragSrcIndex !== index) {
        const moved = currentImages.splice(dragSrcIndex, 1)[0];
        currentImages.splice(index, 0, moved);
        renderImagePreview();
      }
    });

    const img = document.createElement('img');
    img.src = imgSrc;
    img.style.cssText = 'width: 100px; height: 100px; object-fit: cover; border-radius: 8px; pointer-events: none;';

    const badge = document.createElement('span');
    badge.textContent = index + 1;
    badge.style.cssText = 'position: absolute; top: 4px; left: 4px; background: rgba(0,113,227,0.85); color: white; font-size: 0.65rem; font-weight: 700; padding: 2px 6px; border-radius: 4px;';

    const removeBtn = document.createElement('button');
    removeBtn.innerHTML = '×';
    removeBtn.className = 'btn btn-danger btn-small';
    removeBtn.style.cssText = 'position: absolute; top: 0; right: 0; padding: 2px 6px;';
    removeBtn.onclick = (e) => {
      e.preventDefault();
      currentImages.splice(index, 1);
      renderImagePreview();
    };

    if (currentImages.length > 1) {
      const arrows = document.createElement('div');
      arrows.style.cssText = 'display: flex; gap: 4px;';

      if (index > 0) {
        const leftBtn = document.createElement('button');
        leftBtn.innerHTML = '◀';
        leftBtn.style.cssText = 'background: rgba(0,0,0,0.6); border: none; color: white; font-size: 0.6rem; padding: 2px 5px; border-radius: 4px; cursor: pointer;';
        leftBtn.onclick = (e) => {
          e.preventDefault();
          [currentImages[index - 1], currentImages[index]] = [currentImages[index], currentImages[index - 1]];
          renderImagePreview();
        };
        arrows.appendChild(leftBtn);
      }

      if (index < currentImages.length - 1) {
        const rightBtn = document.createElement('button');
        rightBtn.innerHTML = '▶';
        rightBtn.style.cssText = 'background: rgba(0,0,0,0.6); border: none; color: white; font-size: 0.6rem; padding: 2px 5px; border-radius: 4px; cursor: pointer;';
        rightBtn.onclick = (e) => {
          e.preventDefault();
          [currentImages[index], currentImages[index + 1]] = [currentImages[index + 1], currentImages[index]];
          renderImagePreview();
        };
        arrows.appendChild(rightBtn);
      }

      wrapper.appendChild(arrows);
    }

    wrapper.appendChild(img);
    wrapper.appendChild(badge);
    wrapper.appendChild(removeBtn);
    grid.appendChild(wrapper);
  });

  previewContainer.appendChild(grid);
}

async function openFormModal(listingId = null) {
  if (!isLoggedIn()) return;
  const modal = document.getElementById('admin-form-modal');
  const form = document.getElementById('admin-form');
  const title = document.getElementById('admin-form-title');
  currentImages = [];

  if (form) form.reset();

  if (listingId) {
    if (title) title.textContent = 'İlanı Düzenle';
    form.setAttribute('data-editing-id', listingId);
    const listing = await window.Storage.getListing(listingId);
    if (listing) {
      document.getElementById('form-title').value = listing.title || '';
      document.getElementById('form-price').value = listing.price || '';
      document.getElementById('form-location').value = listing.location || '';
      document.getElementById('form-listing-type').value = listing.listingType || '';
      document.getElementById('form-property-type').value = listing.propertyType || '';
      document.getElementById('form-rooms').value = listing.rooms || '';
      document.getElementById('form-area').value = listing.area || '';
      document.getElementById('form-floor').value = listing.floor || '';
      document.getElementById('form-building-age').value = listing.buildingAge || '';
      document.getElementById('form-heating').value = listing.heatingType || '';
      if (document.getElementById('form-furnished')) {
        document.getElementById('form-furnished').value = listing.furnished || '';
      }
      if (document.getElementById('form-ada-parsel')) {
        document.getElementById('form-ada-parsel').value = listing.adaParsel || '';
      }
      if (document.getElementById('form-imar')) {
        document.getElementById('form-imar').value = listing.imarDurumu || '';
      }
      document.getElementById('form-description').value = listing.description || '';
      document.getElementById('form-video').value = listing.videoUrl || '';
      currentImages = listing.images ? [...listing.images] : [];
    }
  } else {
    if (title) title.textContent = 'Yeni İlan Ekle';
    form.removeAttribute('data-editing-id');
  }

  renderImagePreview();
  if (modal) modal.classList.remove('hidden');
}

function closeFormModal() {
  const modal = document.getElementById('admin-form-modal');
  const form = document.getElementById('admin-form');
  if (form) {
    form.reset();
    form.removeAttribute('data-editing-id');
  }
  currentImages = [];
  renderImagePreview();
  if (modal) modal.classList.add('hidden');
}

function notifyIndexNow(savedListing) {
  try {
    if (!savedListing || !savedListing.id) return;
    const origin = 'https://www.uludagemlakk.com';
    const detailUrl =
      window.App && window.App.getListingCanonicalUrl
        ? window.App.getListingCanonicalUrl(savedListing)
        : `${origin}/ilan/${savedListing.id}`;
    const catPath =
      window.App && window.App.getCategoryPathForListing
        ? window.App.getCategoryPathForListing(savedListing)
        : '';
    const urls = [`${origin}/`, detailUrl];
    if (catPath) urls.push(`${origin}${catPath}`);
    fetch('/api/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls }),
    }).catch(() => {});
  } catch {
    // Sessizce yoksay — admin akışını etkilemez
  }
}

async function toggleArchiveListing(id, shouldArchive) {
  if (!isLoggedIn()) return;
  try {
    let listingMeta = null;
    if (window.App && window.App.getCachedListingById) {
      listingMeta = window.App.getCachedListingById(id);
    }
    const ok = await window.Storage.setListingArchived(id, shouldArchive);
    if (!ok) {
      showToast('Arşiv işlemi başarısız!', 'error');
      return;
    }
    if (window.App) {
      if (window.App.invalidateCache) window.App.invalidateCache();
      await window.App.renderListings({ forceRefresh: true });
    }
    if (listingMeta) notifyIndexNow(listingMeta);
    showToast(shouldArchive ? 'İlan arşive taşındı' : 'İlan arşivden geri yüklendi');
  } catch (error) {
    console.error('Arşivleme hatası:', error);
    showToast('Arşiv işlemi başarısız!', 'error');
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Kaydediliyor...';
  }

  try {
    const titleVal = document.getElementById('form-title').value.trim();
    const priceVal = parseFloat(document.getElementById('form-price').value);
    if (!titleVal) {
      showToast('Lütfen ilan başlığı girin.', 'error');
      return;
    }
    if (isNaN(priceVal) || priceVal <= 0) {
      showToast('Lütfen geçerli bir fiyat girin.', 'error');
      return;
    }

    const fileInput = document.getElementById('form-images');
    if (fileInput && fileInput.files.length > 0) {
      const files = Array.from(fileInput.files);
      for (const file of files) {
        try {
          const compressed = await compressImage(file);
          currentImages.push(compressed);
        } catch (imgErr) {
          console.error('Fotoğraf sıkıştırma hatası:', imgErr);
        }
      }
    }

    const areaVal = parseFloat(document.getElementById('form-area').value);
    const data = {
      title: titleVal,
      price: priceVal,
      location: document.getElementById('form-location').value.trim(),
      listingType: document.getElementById('form-listing-type').value,
      propertyType: document.getElementById('form-property-type').value,
      rooms: document.getElementById('form-rooms').value,
      area: isNaN(areaVal) ? 0 : areaVal,
      floor: parseInt(document.getElementById('form-floor').value, 10) || 0,
      buildingAge: parseInt(document.getElementById('form-building-age').value, 10) || 0,
      heatingType: document.getElementById('form-heating').value,
      furnished: document.getElementById('form-furnished')?.value || '',
      adaParsel: document.getElementById('form-ada-parsel')?.value.trim() || '',
      imarDurumu: document.getElementById('form-imar')?.value.trim() || '',
      description: document.getElementById('form-description').value,
      images: currentImages,
      videoUrl: document.getElementById('form-video').value.trim() || null,
    };

    const form = document.getElementById('admin-form');
    const editingId = form.getAttribute('data-editing-id');

    let saved = null;
    if (editingId) {
      saved = await window.Storage.updateListing(editingId, data);
      showToast('İlan güncellendi');
    } else {
      saved = await window.Storage.addListing(data);
      showToast('Yeni ilan eklendi');
    }

    if (saved) notifyIndexNow(saved);
    closeFormModal();
    if (window.App) {
      if (window.App.invalidateCache) window.App.invalidateCache();
      await window.App.renderListings({ forceRefresh: true });
    }
  } catch (error) {
    console.error('Form kaydetme hatası:', error);
    showToast('Bir hata oluştu!', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kaydet';
    }
  }
}

async function confirmDelete(id) {
  if (!isLoggedIn()) return;
  const modal = document.getElementById('delete-modal');
  const confirmBtn = document.getElementById('delete-confirm');
  if (modal && confirmBtn) {
    modal.classList.remove('hidden');
    confirmBtn.onclick = async () => {
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Siliniyor...';
      try {
        await window.Storage.deleteListing(id);
        modal.classList.add('hidden');
        if (window.App) {
          if (window.App.invalidateCache) window.App.invalidateCache();
          await window.App.renderListings({ forceRefresh: true });
        }
        showToast('İlan silindi');
      } catch (error) {
        console.error('Silme hatası:', error);
        showToast('Silme işlemi başarısız!', 'error');
      } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Evet, Sil';
      }
    };
  }
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.className = `toast toast-${type}`;
  toast.style.position = 'fixed';
  toast.style.top = '20px';
  toast.style.right = '20px';
  toast.style.padding = '12px 24px';
  toast.style.background = type === 'success' ? '#28a745' : '#dc3545';
  toast.style.color = 'white';
  toast.style.borderRadius = '8px';
  toast.style.zIndex = '9999';
  toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  toast.style.transition = 'opacity 0.3s ease';

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function hasSecretAdminTrigger() {
  try {
    const hash = (window.location.hash || '').toLowerCase();
    const params = new URLSearchParams(window.location.search || '');
    return hash === '#yonetim' || hash === '#admin' || params.get('yonetim') === '1';
  } catch {
    return false;
  }
}

function stripSecretTriggerFromUrl() {
  try {
    if (hasSecretAdminTrigger() && window.history && window.history.replaceState) {
      const cleanParams = new URLSearchParams(window.location.search || '');
      cleanParams.delete('yonetim');
      const qs = cleanParams.toString();
      const cleanUrl = window.location.pathname + (qs ? `?${qs}` : '');
      window.history.replaceState(null, '', cleanUrl);
    }
  } catch {
    // URL temizleme başarısız olsa da akışı engelleme
  }
}

function setupAdminEvents() {
  const pwModal = document.getElementById('password-modal');
  const pwSubmit = document.getElementById('password-submit');
  const pwInput = document.getElementById('password-input');
  const pwError = document.getElementById('password-error');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const addBtn = document.getElementById('admin-add-btn');
  const form = document.getElementById('admin-form');
  const formCancel = document.getElementById('form-cancel');
  const deleteCancel = document.getElementById('delete-cancel');
  const imageInput = document.getElementById('form-images');

  let pendingAdminRouteTrigger = hasSecretAdminTrigger();
  if (pendingAdminRouteTrigger) {
    stripSecretTriggerFromUrl();
  }

  let authInitialized = false;
  let failedAttempts = 0;
  let lockoutUntil = 0;
  let secretTapCount = 0;
  let secretTapTimer = null;

  const openAdminLoginModal = () => {
    if (isLoggedIn()) {
      showToast('Yönetici modu aktif');
      const target = document.getElementById('listings-section');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (pwError) {
      pwError.textContent = 'Yanlış şifre. Lütfen tekrar deneyin.';
      pwError.classList.add('hidden');
    }
    if (pwInput) pwInput.value = '';
    if (pwModal) pwModal.classList.remove('hidden');
    if (pwInput) setTimeout(() => pwInput.focus(), 50);
  };

  const resetModalPasswordOnHide = () => {
    if (pwInput) pwInput.value = '';
    if (pwError) pwError.classList.add('hidden');
  };

  if (pwModal) {
    pwModal.querySelectorAll('.modal-close, .modal-overlay').forEach((el) => {
      el.addEventListener('click', resetModalPasswordOnHide);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pwModal && !pwModal.classList.contains('hidden')) {
      resetModalPasswordOnHide();
    }
  });

  const handleLogin = async () => {
    const now = Date.now();
    if (now < lockoutUntil) {
      const remaining = Math.ceil((lockoutUntil - now) / 1000);
      if (pwError) {
        pwError.textContent = `Çok fazla hatalı deneme. Lütfen ${remaining} saniye bekleyin.`;
        pwError.classList.remove('hidden');
      }
      return;
    }

    const password = pwInput ? pwInput.value : '';

    if (!password) {
      if (pwError) {
        pwError.textContent = 'Lütfen yönetici şifresini girin.';
        pwError.classList.remove('hidden');
      }
      return;
    }

    if (pwSubmit) {
      pwSubmit.disabled = true;
      pwSubmit.textContent = 'Giriş yapılıyor...';
    }

    try {
      await window.auth.signInWithEmailAndPassword(ADMIN_EMAIL, password);
      failedAttempts = 0;
      lockoutUntil = 0;
      showAdminUI();
      if (pwModal) pwModal.classList.add('hidden');
      if (pwError) pwError.classList.add('hidden');
      if (pwInput) pwInput.value = '';
      showToast('Giriş başarılı');
    } catch (error) {
      console.error('Giriş hatası:', error.code);
      failedAttempts += 1;
      if (failedAttempts >= 5) {
        lockoutUntil = Date.now() + 30000;
        failedAttempts = 0;
        if (pwError) {
          pwError.textContent = 'Çok fazla hatalı deneme. Güvenlik nedeniyle 30 saniye bekleyin.';
        }
      } else if (pwError) {
        pwError.textContent = 'Yanlış şifre. Lütfen tekrar deneyin.';
      }
      if (pwError) pwError.classList.remove('hidden');
      if (pwInput) pwInput.focus();
    } finally {
      if (pwSubmit) {
        pwSubmit.disabled = false;
        pwSubmit.textContent = 'Giriş Yap';
      }
    }
  };

  if (pwSubmit) pwSubmit.addEventListener('click', handleLogin);
  if (pwInput) {
    pwInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleLogin();
    });
  }

  window.addEventListener('hashchange', () => {
    if (hasSecretAdminTrigger()) {
      stripSecretTriggerFromUrl();
      openAdminLoginModal();
    }
  });

  const copyrightEl =
    document.getElementById('footer-copyright') || document.querySelector('.footer-bottom p');
  if (copyrightEl) {
    copyrightEl.addEventListener('click', () => {
      secretTapCount += 1;
      clearTimeout(secretTapTimer);
      if (secretTapCount >= 5) {
        secretTapCount = 0;
        openAdminLoginModal();
        return;
      }
      secretTapTimer = setTimeout(() => {
        secretTapCount = 0;
      }, 2000);
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logout();
      showToast('Çıkış yapıldı');
    });
  }

  window.auth.onAuthStateChanged((user) => {
    const isFirstCallback = !authInitialized;
    authInitialized = true;

    if (user) {
      showAdminUI();
      if (pwModal) pwModal.classList.add('hidden');
      if (pendingAdminRouteTrigger) {
        pendingAdminRouteTrigger = false;
        const target = document.getElementById('listings-section');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }
      if (window.App) {
        window.App.renderListings();
        window.App.renderTestimonials();
      }
    } else {
      hideAdminUI();
      if (isFirstCallback && pendingAdminRouteTrigger) {
        pendingAdminRouteTrigger = false;
        openAdminLoginModal();
      }
    }
  });

  if (addBtn) addBtn.addEventListener('click', () => openFormModal());
  if (form) form.addEventListener('submit', handleFormSubmit);
  if (formCancel) formCancel.addEventListener('click', closeFormModal);

  if (deleteCancel) {
    deleteCancel.addEventListener('click', () => {
      const modal = document.getElementById('delete-modal');
      if (modal) modal.classList.add('hidden');
    });
  }

  if (imageInput) {
    imageInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files);
      for (const file of files) {
        const compressed = await compressImage(file);
        currentImages.push(compressed);
      }
      renderImagePreview();
      e.target.value = '';
    });
  }

  const testimonialAddBtn = document.getElementById('testimonial-add-btn');
  const testimonialForm = document.getElementById('testimonial-form');
  const testimonialFormCancel = document.getElementById('testimonial-form-cancel');
  const testimonialDeleteCancel = document.getElementById('testimonial-delete-cancel');

  if (testimonialAddBtn) testimonialAddBtn.addEventListener('click', () => openTestimonialModal());
  if (testimonialForm) testimonialForm.addEventListener('submit', handleTestimonialSubmit);
  if (testimonialFormCancel) testimonialFormCancel.addEventListener('click', closeTestimonialModal);
  if (testimonialDeleteCancel) {
    testimonialDeleteCancel.addEventListener('click', () => {
      const modal = document.getElementById('testimonial-delete-modal');
      if (modal) modal.classList.add('hidden');
    });
  }
}

// ==================== TESTIMONIAL YÖNETİMİ ====================

let currentTestimonialImage = '';

async function openTestimonialModal(testimonialId = null) {
  if (!isLoggedIn()) return;
  const modal = document.getElementById('testimonial-form-modal');
  const form = document.getElementById('testimonial-form');
  const title = document.getElementById('testimonial-form-title');
  const imagePreview = document.getElementById('testimonial-image-preview');
  currentTestimonialImage = '';

  if (form) form.reset();
  if (imagePreview) imagePreview.innerHTML = '';

  if (testimonialId) {
    if (title) title.textContent = 'Yorumu Düzenle';
    form.setAttribute('data-editing-id', testimonialId);
    const testimonials = await window.Storage.getTestimonials();
    const testimonial = testimonials.find((t) => t.id === testimonialId);
    if (testimonial) {
      document.getElementById('testimonial-title').value = testimonial.title || '';
      document.getElementById('testimonial-description').value = testimonial.description || '';
      if (testimonial.image) {
        currentTestimonialImage = testimonial.image;
        renderTestimonialImagePreview();
      }
    }
  } else {
    if (title) title.textContent = 'Yeni Müşteri Yorumu Ekle';
    form.removeAttribute('data-editing-id');
  }

  if (modal) modal.classList.remove('hidden');
}

function closeTestimonialModal() {
  const modal = document.getElementById('testimonial-form-modal');
  const form = document.getElementById('testimonial-form');
  if (form) {
    form.reset();
    form.removeAttribute('data-editing-id');
  }
  currentTestimonialImage = '';
  const imagePreview = document.getElementById('testimonial-image-preview');
  if (imagePreview) imagePreview.innerHTML = '';
  if (modal) modal.classList.add('hidden');
}

function renderTestimonialImagePreview() {
  const previewContainer = document.getElementById('testimonial-image-preview');
  if (!previewContainer) return;
  previewContainer.innerHTML = '';
  if (currentTestimonialImage) {
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-block';
    wrapper.style.margin = '5px';

    const img = document.createElement('img');
    img.src = currentTestimonialImage;
    img.style.width = '100px';
    img.style.height = '100px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '50%';

    const removeBtn = document.createElement('button');
    removeBtn.innerHTML = '×';
    removeBtn.className = 'btn btn-danger btn-small';
    removeBtn.style.position = 'absolute';
    removeBtn.style.top = '0';
    removeBtn.style.right = '0';
    removeBtn.style.padding = '2px 6px';
    removeBtn.onclick = (e) => {
      e.preventDefault();
      currentTestimonialImage = '';
      renderTestimonialImagePreview();
    };

    wrapper.appendChild(img);
    wrapper.appendChild(removeBtn);
    previewContainer.appendChild(wrapper);
  }
}

async function handleTestimonialSubmit(e) {
  e.preventDefault();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Kaydediliyor...';
  }

  try {
    const fileInput = document.getElementById('testimonial-image-input');
    if (fileInput && fileInput.files.length > 0) {
      currentTestimonialImage = await compressImage(fileInput.files[0]);
    }

    const data = {
      title: document.getElementById('testimonial-title').value,
      description: document.getElementById('testimonial-description').value,
      image: currentTestimonialImage,
    };

    const form = document.getElementById('testimonial-form');
    const editingId = form.getAttribute('data-editing-id');

    if (editingId) {
      await window.Storage.updateTestimonial(editingId, data);
      showToast('Yorum güncellendi');
    } else {
      await window.Storage.addTestimonial(data);
      showToast('Yeni yorum eklendi');
    }

    closeTestimonialModal();
    if (window.App) {
      if (window.App.invalidateCache) window.App.invalidateCache();
      await window.App.renderTestimonials({ forceRefresh: true });
    }
  } catch (error) {
    console.error('Testimonial kaydetme hatası:', error);
    showToast('Bir hata oluştu!', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kaydet';
    }
  }
}

async function confirmDeleteTestimonial(id) {
  if (!isLoggedIn()) return;
  const modal = document.getElementById('testimonial-delete-modal');
  const confirmBtn = document.getElementById('testimonial-delete-confirm');
  if (modal && confirmBtn) {
    modal.classList.remove('hidden');
    confirmBtn.onclick = async () => {
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Siliniyor...';
      try {
        await window.Storage.deleteTestimonial(id);
        modal.classList.add('hidden');
        if (window.App) {
          if (window.App.invalidateCache) window.App.invalidateCache();
          await window.App.renderTestimonials({ forceRefresh: true });
        }
        showToast('Yorum silindi');
      } catch (error) {
        console.error('Testimonial silme hatası:', error);
        showToast('Silme işlemi başarısız!', 'error');
      } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Evet, Sil';
      }
    };
  }
}

window.Admin = {
  setupAdminEvents,
  logout,
  isLoggedIn,
  openFormModal,
  confirmDelete,
  toggleArchiveListing,
  showToast,
  openTestimonialModal,
  confirmDeleteTestimonial,
};
