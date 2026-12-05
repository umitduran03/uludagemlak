// Firestore-based Storage Layer - Uludağ Emlak
const COLLECTION_NAME = 'listings';
const IMAGES_SUBCOLLECTION = 'images';
const MAX_CHUNK_BYTES = 800000; // 800KB per chunk document
const listingDetailCache = new Map();
const inflightDetailMap = new Map();

function parseRestField(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map(parseRestField);
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = val.mapValue.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = parseRestField(v);
    }
    return out;
  }
  return null;
}

function parseRestDoc(doc) {
  if (!doc || !doc.name) return null;
  const id = doc.name.split('/').pop();
  const fields = doc.fields || {};
  const obj = { id };
  for (const [k, v] of Object.entries(fields)) {
    obj[k] = parseRestField(v);
  }
  obj.archived = Boolean(obj.archived);
  obj.archivedAt = obj.archivedAt || null;
  obj.createdAt = obj.createdAt || doc.createTime || null;
  obj.updatedAt = obj.updatedAt || doc.updateTime || obj.createdAt || null;
  return obj;
}

function clearStorageCaches(id) {
  if (id) {
    listingDetailCache.delete(id);
    inflightDetailMap.delete(id);
  } else {
    listingDetailCache.clear();
    inflightDetailMap.clear();
  }
  try {
    sessionStorage.removeItem('uludag_listings_swr_v2');
    sessionStorage.removeItem('uludag_testimonials_swr_v2');
  } catch {
    // ignore storage errors
  }
}

// ==================== IMAGE CHUNKING ====================

// Fotoğrafları boyut bazlı chunk'lara ayır
function chunkImages(images) {
  const chunks = [];
  let currentChunk = [];
  let currentSize = 0;
  
  for (const img of images) {
    const imgSize = new Blob([img]).size;
    
    // Eğer tek bir fotoğraf bile 800KB'den büyükse kendi chunk'ına koy
    if (imgSize >= MAX_CHUNK_BYTES) {
      if (currentChunk.length > 0) {
        chunks.push(currentChunk);
        currentChunk = [];
        currentSize = 0;
      }
      chunks.push([img]);
      continue;
    }
    
    // Mevcut chunk'a sığıyorsa ekle
    if (currentSize + imgSize < MAX_CHUNK_BYTES) {
      currentChunk.push(img);
      currentSize += imgSize;
    } else {
      // Sığmıyorsa mevcut chunk'ı kaydet, yeni chunk başlat
      chunks.push(currentChunk);
      currentChunk = [img];
      currentSize = imgSize;
    }
  }
  
  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }
  
  return chunks;
}

// Subcollection'a fotoğraf chunk'larını kaydet
async function saveImageChunks(listingId, images) {
  const chunks = chunkImages(images);
  const batch = window.db.batch();
  const imagesRef = window.db.collection(COLLECTION_NAME).doc(listingId).collection(IMAGES_SUBCOLLECTION);
  
  for (let i = 0; i < chunks.length; i++) {
    const chunkDoc = imagesRef.doc(`chunk_${i}`);
    batch.set(chunkDoc, {
      images: chunks[i],
      order: i
    });
  }
  
  await batch.commit();
}

// Subcollection'dan tüm fotoğrafları yükle (sıralı)
async function loadImageChunks(listingId) {
  try {
    const snapshot = await window.db.collection(COLLECTION_NAME)
      .doc(listingId)
      .collection(IMAGES_SUBCOLLECTION)
      .orderBy('order', 'asc')
      .get();
    
    let allImages = [];
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.images && Array.isArray(data.images)) {
        allImages = allImages.concat(data.images);
      }
    });
    
    return allImages;
  } catch (e) {
    console.error('Fotoğraf yükleme hatası:', e);
    return [];
  }
}

// Subcollection'daki tüm fotoğraf chunk'larını sil
async function deleteImageChunks(listingId) {
  try {
    const snapshot = await window.db.collection(COLLECTION_NAME)
      .doc(listingId)
      .collection(IMAGES_SUBCOLLECTION)
      .get();
    
    const batch = window.db.batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    
    if (snapshot.docs.length > 0) {
      await batch.commit();
    }
  } catch (e) {
    console.error('Fotoğraf silme hatası:', e);
  }
}

// ==================== LISTINGS ====================

async function getListings() {
  try {
    if (window.__EARLY_BOOT__ && window.__EARLY_BOOT__.listings) {
      const earlyPromise = window.__EARLY_BOOT__.listings;
      window.__EARLY_BOOT__.listings = null;
      const json = await earlyPromise;
      if (json && Array.isArray(json.documents)) {
        const parsed = json.documents.map(parseRestDoc).filter(Boolean);
        parsed.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        return parsed;
      }
    }

    const snapshot = await window.db.collection(COLLECTION_NAME)
      .orderBy('createdAt', 'desc')
      .get();
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      archived: Boolean(doc.data().archived),
      archivedAt: doc.data().archivedAt?.toDate?.() ? doc.data().archivedAt.toDate().toISOString() : (doc.data().archivedAt || null),
      createdAt: doc.data().createdAt?.toDate?.() ? doc.data().createdAt.toDate().toISOString() : doc.data().createdAt,
      updatedAt: doc.data().updatedAt?.toDate?.() ? doc.data().updatedAt.toDate().toISOString() : doc.data().updatedAt
    }));
  } catch (e) {
    console.error('Firestore getListings hatası:', e);
    return [];
  }
}

async function addListing(data) {
  try {
    // Fotoğrafları ayır
    const images = data.images || [];
    const thumbnail = images.length > 0 ? images[0] : null;
    
    // Ana doküman: fotoğrafsız (sadece thumbnail)
    const listingData = {
      ...data,
      images: [], // Artık ana dokümanda tutulmayacak
      thumbnail: thumbnail,
      imageCount: images.length,
      archived: Boolean(data.archived),
      archivedAt: null,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    const docRef = await window.db.collection(COLLECTION_NAME).add(listingData);
    
    // Fotoğrafları subcollection'a kaydet
    if (images.length > 0) {
      await saveImageChunks(docRef.id, images);
    }
    
    clearStorageCaches(docRef.id);
    return { ...listingData, id: docRef.id, images: images };
  } catch (e) {
    console.error('Firestore addListing hatası:', e);
    return null;
  }
}

async function updateListing(id, data) {
  try {
    // Fotoğrafları ayır
    const images = data.images || [];
    const thumbnail = images.length > 0 ? images[0] : null;
    
    // Ana doküman: fotoğrafsız (sadece thumbnail)
    const updateData = {
      ...data,
      images: [], // Artık ana dokümanda tutulmayacak
      thumbnail: thumbnail,
      imageCount: images.length,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    await window.db.collection(COLLECTION_NAME).doc(id).update(updateData);
    
    // Eski fotoğraf chunk'larını sil, yenilerini kaydet
    await deleteImageChunks(id);
    if (images.length > 0) {
      await saveImageChunks(id, images);
    }
    
    clearStorageCaches(id);
    return { id, ...updateData, images: images };
  } catch (e) {
    console.error('Firestore updateListing hatası:', e);
    return null;
  }
}

async function deleteListing(id) {
  try {
    // Önce fotoğraf chunk'larını sil
    await deleteImageChunks(id);
    // Sonra ana dokümanı sil
    await window.db.collection(COLLECTION_NAME).doc(id).delete();
    clearStorageCaches(id);
    return true;
  } catch (e) {
    console.error('Firestore deleteListing hatası:', e);
    return false;
  }
}

async function setListingArchived(id, archived) {
  try {
    const isArchived = Boolean(archived);
    await window.db.collection(COLLECTION_NAME).doc(id).update({
      archived: isArchived,
      archivedAt: isArchived ? firebase.firestore.FieldValue.serverTimestamp() : null,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    clearStorageCaches(id);
    return true;
  } catch (e) {
    console.error('Firestore setListingArchived hatası:', e);
    return false;
  }
}

async function getListing(id) {
  if (!id) return null;
  if (listingDetailCache.has(id)) {
    return listingDetailCache.get(id);
  }
  if (inflightDetailMap.has(id)) {
    return inflightDetailMap.get(id);
  }
  const promise = (async () => {
    try {
      const [doc, images] = await Promise.all([
        window.db.collection(COLLECTION_NAME).doc(id).get(),
        loadImageChunks(id)
      ]);
      if (doc.exists) {
        const data = doc.data();
        // Eğer subcollection boşsa ama ana dokümanda eski images varsa (geriye uyumluluk)
        const finalImages = images.length > 0 ? images : (data.images || []);
        const listing = {
          id: doc.id,
          ...data,
          archived: Boolean(data.archived),
          archivedAt: data.archivedAt?.toDate?.() ? data.archivedAt.toDate().toISOString() : (data.archivedAt || null),
          images: finalImages,
          createdAt: data.createdAt?.toDate?.() ? data.createdAt.toDate().toISOString() : data.createdAt,
          updatedAt: data.updatedAt?.toDate?.() ? data.updatedAt.toDate().toISOString() : data.updatedAt
        };
        listingDetailCache.set(id, listing);
        return listing;
      }
      return null;
    } catch (e) {
      console.error('Firestore getListing hatası:', e);
      return null;
    } finally {
      inflightDetailMap.delete(id);
    }
  })();
  inflightDetailMap.set(id, promise);
  return promise;
}

function prefetchListing(id) {
  if (!id || listingDetailCache.has(id) || inflightDetailMap.has(id)) return;
  getListing(id).catch(() => {});
}

async function getListingThumbnail(id) {
  if (!id) return '';
  try {
    if (listingDetailCache.has(id)) {
      const cached = listingDetailCache.get(id);
      if (cached && cached.thumbnail) return cached.thumbnail;
      if (cached && Array.isArray(cached.images) && cached.images[0]) return cached.images[0];
    }
    const doc = await window.db.collection(COLLECTION_NAME).doc(id).get();
    if (!doc.exists) return '';
    const data = doc.data();
    if (data && data.thumbnail) return data.thumbnail;
    const chunkSnap = await window.db.collection(COLLECTION_NAME)
      .doc(id)
      .collection(IMAGES_SUBCOLLECTION)
      .orderBy('order', 'asc')
      .limit(1)
      .get();
    if (!chunkSnap.empty) {
      const first = chunkSnap.docs[0].data();
      if (first && Array.isArray(first.images) && first.images[0]) {
        return first.images[0];
      }
    }
    return '';
  } catch (e) {
    console.error('Firestore getListingThumbnail hatası:', e);
    return '';
  }
}

// ==================== TESTIMONIALS ====================
const TESTIMONIALS_COLLECTION = 'testimonials';

async function getTestimonials() {
  try {
    if (window.__EARLY_BOOT__ && window.__EARLY_BOOT__.testimonials) {
      const earlyPromise = window.__EARLY_BOOT__.testimonials;
      window.__EARLY_BOOT__.testimonials = null;
      const json = await earlyPromise;
      if (json && Array.isArray(json.documents)) {
        const parsed = json.documents.map(parseRestDoc).filter(Boolean);
        parsed.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        return parsed;
      }
    }

    const snapshot = await window.db.collection(TESTIMONIALS_COLLECTION)
      .orderBy('createdAt', 'desc')
      .get();
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      archived: Boolean(doc.data().archived),
      archivedAt: doc.data().archivedAt?.toDate?.() ? doc.data().archivedAt.toDate().toISOString() : (doc.data().archivedAt || null),
      createdAt: doc.data().createdAt?.toDate?.() ? doc.data().createdAt.toDate().toISOString() : doc.data().createdAt,
      updatedAt: doc.data().updatedAt?.toDate?.() ? doc.data().updatedAt.toDate().toISOString() : doc.data().updatedAt
    }));
  } catch (e) {
    console.error('Firestore getTestimonials hatası:', e);
    return [];
  }
}

async function addTestimonial(data) {
  try {
    const newItem = {
      ...data,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    const docRef = await window.db.collection(TESTIMONIALS_COLLECTION).add(newItem);
    clearStorageCaches();
    return { ...newItem, id: docRef.id };
  } catch (e) {
    console.error('Firestore addTestimonial hatası:', e);
    return null;
  }
}

async function updateTestimonial(id, data) {
  try {
    const updateData = {
      ...data,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    await window.db.collection(TESTIMONIALS_COLLECTION).doc(id).update(updateData);
    clearStorageCaches();
    return { id, ...updateData };
  } catch (e) {
    console.error('Firestore updateTestimonial hatası:', e);
    return null;
  }
}

async function deleteTestimonial(id) {
  try {
    await window.db.collection(TESTIMONIALS_COLLECTION).doc(id).delete();
    clearStorageCaches();
    return true;
  } catch (e) {
    console.error('Firestore deleteTestimonial hatası:', e);
    return false;
  }
}

window.Storage = { 
  getListings, 
  addListing, 
  updateListing, 
  deleteListing,
  setListingArchived,
  getListing,
  prefetchListing,
  getListingThumbnail,
  getTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial
};
