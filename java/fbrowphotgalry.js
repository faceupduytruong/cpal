let currentFolder = '';
let currentIndex = 0;
let panzoomInstance = null;

// Trạng thái tìm kiếm tuần tự theo tên ảnh
let lastSearchQuery = '';
let searchResults = [];
let searchCursor = 0;

// 👉 Đường dẫn gốc tới Netlify
const baseURL = document.getElementById('base-url').value;
const folderGrid = document.getElementById('folder-grid');
const popup = document.getElementById('popup');
const gallery = document.getElementById('gallery');
const closeBtn = document.querySelector('.close');
const zoomPopup = document.getElementById('zoom-popup');
const zoomImg = document.getElementById('zoom-img');
const zoomCloseBtn = document.getElementById('zoom-close');

function closeZoomPopup() {
  zoomPopup.style.display = 'none';
  zoomImg.classList.remove('rainbow-glow');
  zoomImg.classList.remove('zoomed');
  zoomCloseBtn.style.display = 'none';
  if (panzoomInstance) {
    panzoomInstance.destroy();
    panzoomInstance = null;
  }
}

// 👉 Hiển thị hình đại diện cho mỗi folder
for (const folderName in folders) {
  const previewImg = customThumbnails[folderName] || folders[folderName][0];
  const item = document.createElement('div');
  item.classList.add('folder-item');
  const img = document.createElement('img');
  img.src = previewImg.startsWith('http') ? previewImg : `${baseURL}${folderName}/${previewImg}`;
  img.alt = folderName;
  const label = document.createElement('div');
  label.classList.add('folder-name');
  label.textContent = folderName;
  item.appendChild(img);
  item.appendChild(label);
  folderGrid.appendChild(item);
  item.addEventListener('click', () => {
    openFolderPopup(folderName);
  });
}

// 👉 Mở popup hiển thị toàn bộ ảnh trong folder (kèm tên ảnh)
function openFolderPopup(folderName) {
  gallery.innerHTML = '';
  currentFolder = folderName;

  // Reset bộ nhớ tìm kiếm khi đổi folder
  lastSearchQuery = '';
  searchResults = [];
  searchCursor = 0;

  folders[folderName].forEach((filename, index) => {
    const card = document.createElement('div');
    card.classList.add('gallery-item');
    card.dataset.index = index;

    const img = document.createElement('img');
    img.src = `${baseURL}${folderName}/${filename}`;
    img.alt = filename;
    img.classList.add('thumbnail');
    img.dataset.index = index;

    const nameEl = document.createElement('div');
    nameEl.classList.add('photo-name');
    nameEl.textContent = `${index + 1}. ${filename}`;
    nameEl.title = filename;

    card.appendChild(img);
    card.appendChild(nameEl);
    gallery.appendChild(card);

    // Zoom ảnh khi click (giữ nguyên)
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      currentIndex = index;
      updateZoomImage();
      zoomImg.classList.add('rainbow-glow');
      zoomPopup.style.display = 'flex';
      zoomCloseBtn.style.display = 'block';
    });
  });
  popup.style.display = 'block';
}

// 👉 Đóng popup gallery
closeBtn.addEventListener('click', () => {
  popup.style.display = 'none';
});

// 👉 Đóng popup khi click ra ngoài vùng ảnh
popup.addEventListener('click', (e) => {
  if (e.target === popup) {
    popup.style.display = 'none';
  }
});

// 👉 Đóng popup zoom ảnh lớn khi click ra ngoài
zoomPopup.addEventListener('click', (e) => {
  if (e.target === zoomPopup) {
    closeZoomPopup();
    currentFolder = '';
    currentIndex = 0;
  }
});

// 👉 Double click vào hình thì Zoom hình
zoomImg.addEventListener('dblclick', () => {
  if (!panzoomInstance) return;
  zoomImg.classList.toggle('zoomed');
  panzoomInstance.zoomIn();
});

// 👉 Click vào hình thì nút Zoom Close hiện ra
zoomImg.addEventListener('click', () => {
  zoomCloseBtn.style.display = 'block';
});

// 👉 Nút Zoom Close
zoomCloseBtn.addEventListener('click', () => {
  closeZoomPopup();
});

// 👉 Hàm để Zoom Image
function updateZoomImage() {
  const filename = folders[currentFolder][currentIndex];
  const newSrc = `${baseURL}${currentFolder}/${filename}`;
  zoomImg.classList.add('fade-out');
  setTimeout(() => {
    zoomImg.src = newSrc;
    zoomImg.classList.remove('fade-out');
    zoomImg.classList.remove('zoomed');
    zoomImg.classList.remove('rainbow-glow');
    zoomImg.classList.add('rainbow-glow');
    document.getElementById('image-counter').textContent =
      `Photo ${currentIndex + 1} / ${folders[currentFolder].length} — ${filename}`;

    if (panzoomInstance) panzoomInstance.destroy();
    panzoomInstance = Panzoom(zoomImg, {
      maxScale: 5,
      contain: 'outside'
    });

    panzoomInstance.setTransform({ scale: 1, x: 0, y: 0 });
    zoomCloseBtn.style.display = 'block';
  }, 200);
}

// 👉 Hàm xử lý cuộn đến hình có index nhập vào
function scrollToPhotoByIndex(index) {
  const target = gallery.querySelector(`.gallery-item[data-index="${index}"]`)
    || gallery.querySelector(`img[data-index="${index}"]`);
  if (target) {
    target.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });

    target.classList.add('highlighted');
    setTimeout(() => {
      target.classList.remove('highlighted');
    }, 1200);
  }
}

// 👉 Click nút Next để di chuyển ảnh kế tiếp
document.getElementById('next-btn').addEventListener('click', () => {
  if (currentFolder) {
    currentIndex = (currentIndex + 1) % folders[currentFolder].length;
    updateZoomImage();
  }
});

// 👉 Click nút Prev để di chuyển ảnh trước
document.getElementById('prev-btn').addEventListener('click', () => {
  if (currentFolder) {
    currentIndex = (currentIndex - 1 + folders[currentFolder].length) % folders[currentFolder].length;
    updateZoomImage();
  }
});

// 👉 Ấn Esc để thoát Zoom ảnh / Gallery
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (zoomPopup.style.display === 'flex') {
      closeZoomPopup();
    }
    if (popup.style.display === 'block') {
      popup.style.display = 'none';
    }
  }
});

// 👉 Nút "See Photo": tìm theo số thứ tự HOẶC tên ảnh (bấm lần lượt để nhảy qua từng kết quả)
document.getElementById('scroll-to-photo-btn').addEventListener('click', () => {
  if (!currentFolder) {
    alert('Hãy mở một folder trước khi tìm ảnh.');
    return;
  }

  const input = document.getElementById('photo-index-input').value.trim();
  if (!input) {
    alert('Vui lòng nhập số thứ tự hoặc tên ảnh.');
    return;
  }

  // Nếu nhập số nguyên dương -> cuộn thẳng tới số thứ tự đó
  if (/^\d+$/.test(input)) {
    const index = parseInt(input, 10) - 1;
    if (index >= 0 && index < folders[currentFolder].length) {
      scrollToPhotoByIndex(index);
    } else {
      alert(`Số thứ tự không hợp lệ. Folder "${currentFolder}" có ${folders[currentFolder].length} ảnh.`);
    }
    return;
  }

  // Nếu nhập tên ảnh / từ khóa -> duyệt tuần tự từng kết quả khớp
  const normalizedQuery = input.toLowerCase();
  const cacheKey = `${currentFolder}::${normalizedQuery}`;

  if (cacheKey !== lastSearchQuery) {
    lastSearchQuery = cacheKey;
    searchResults = [];
    searchCursor = 0;

    folders[currentFolder].forEach((filename, idx) => {
      if (filename.toLowerCase().includes(normalizedQuery)) {
        searchResults.push(idx);
      }
    });
  }

  if (searchResults.length === 0) {
    alert(`Không tìm thấy ảnh nào có tên chứa "${input}" trong folder "${currentFolder}".`);
    return;
  }

  const targetIndex = searchResults[searchCursor];
  scrollToPhotoByIndex(targetIndex);
  searchCursor = (searchCursor + 1) % searchResults.length;
});

// 👉 Xử lý các folderLinks, click vào sẽ mở Popup
const grid = document.getElementById('folder-grid');

Object.entries(folderLinks).forEach(([name, data]) => {
  const folderItem = document.createElement('div');
  folderItem.className = 'folder-item';
  folderItem.onclick = () => openRightHalfPopup(data.url, name, window.innerWidth*2+45, 745);

  const img = document.createElement('img');
  img.src = data.thumbnail;
  img.alt = name;
  folderItem.appendChild(img);

  const folderName = document.createElement('div');
  folderName.className = 'folder-name';
  folderName.textContent = name;

  folderItem.appendChild(folderName);
  grid.appendChild(folderItem);
});
