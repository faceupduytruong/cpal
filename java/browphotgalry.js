let currentFolder = '';
let currentIndex = 0;
let panzoomInstance = null;

// Biến lưu trạng thái tìm kiếm theo tên ảnh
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

  // Reset trạng thái tìm kiếm mỗi khi mở folder mới
  lastSearchQuery = '';
  searchResults = [];
  searchCursor = 0;

  folders[folderName].forEach((filename, index) => {
    // Khung bọc ảnh + tên ảnh
    const card = document.createElement('div');
    card.classList.add('gallery-item');
    card.dataset.index = index;

    const img = document.createElement('img');
    img.src = `${baseURL}${folderName}/${filename}`;
    img.alt = filename;
    img.classList.add('thumbnail');
    img.dataset.index = index;

    // Thẻ hiển thị tên ảnh
    const caption = document.createElement('div');
    caption.classList.add('photo-name');
    caption.textContent = `${index + 1}. ${filename}`;
    caption.title = filename; // Rê chuột vào sẽ thấy đầy đủ tên nếu bị cắt

    card.appendChild(img);
    card.appendChild(caption);
    gallery.appendChild(card);

    // Zoom ảnh khi click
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

// 👉 Đóng popup zoom ảnh lớn
zoomPopup.addEventListener('click', (e) => {
  if (e.target === zoomPopup) {
    zoomPopup.style.display = 'none';
    zoomImg.classList.remove('rainbow-glow');
    zoomImg.classList.remove('zoomed');
    if (panzoomInstance) panzoomInstance.destroy();
    panzoomInstance = null;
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

// 👉 Hàm để Zoom Image (hiển thị kèm tên ảnh ở counter)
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
  const target = gallery.querySelector(`.gallery-item[data-index="${index}"]`);
  if (target) {
    target.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });

    // Highlight thẻ ảnh vừa cuộn tới
    target.classList.add('highlighted');
    setTimeout(() => {
      target.classList.remove('highlighted');
    }, 1500);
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

// 👉 Đóng khi nhấn nút Zoom Close
zoomCloseBtn.addEventListener('click', () => {
  zoomPopup.style.display = 'none';
  zoomImg.classList.remove('rainbow-glow');
  zoomImg.classList.remove('zoomed');
  zoomCloseBtn.style.display = 'none';
  if (panzoomInstance) panzoomInstance.destroy();
  panzoomInstance = null;
});

// 👉 Ấn Esc để thoát Zoom ảnh
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (zoomPopup.style.display === 'flex') {
      zoomPopup.style.display = 'none';
      zoomImg.classList.remove('rainbow-glow');
      zoomImg.classList.remove('zoomed');
      zoomCloseBtn.style.display = 'none';
      if (panzoomInstance) panzoomInstance.destroy();
      panzoomInstance = null;
    }
    if (popup.style.display === 'block') {
      popup.style.display = 'none';
    }
  }
});

// 👉 Nút "See Photo": tìm theo SỐ THỨ TỰ hoặc TÊN ẢNH (bấm lần lượt để nhảy qua các kết quả)
document.getElementById('scroll-to-photo-btn').addEventListener('click', () => {
  if (!currentFolder) return;
  const inputEl = document.getElementById('photo-index-input');
  const query = inputEl.value.trim();

  if (!query) {
    alert('Vui lòng nhập số thứ tự hoặc tên ảnh cần tìm.');
    return;
  }

  // Trường hợp 1: Nhập toàn số -> nhảy tới đúng số thứ tự
  if (/^\d+$/.test(query)) {
    const index = parseInt(query, 10) - 1;
    if (index >= 0 && index < folders[currentFolder].length) {
      scrollToPhotoByIndex(index);
    } else {
      alert(`Số thứ tự không hợp lệ. Folder "${currentFolder}" có ${folders[currentFolder].length} ảnh.`);
    }
    return;
  }

  // Trường hợp 2: Nhập tên ảnh / từ khóa -> duyệt tuần tự từng kết quả khớp
  const normalizedQuery = query.toLowerCase();

  // Nếu đổi từ khóa mới thì lọc lại danh sách kết quả
  if (normalizedQuery !== lastSearchQuery) {
    lastSearchQuery = normalizedQuery;
    searchResults = [];
    searchCursor = 0;

    folders[currentFolder].forEach((filename, idx) => {
      if (filename.toLowerCase().includes(normalizedQuery)) {
        searchResults.push(idx);
      }
    });
  }

  if (searchResults.length === 0) {
    alert(`Không tìm thấy ảnh nào chứa "${query}" trong folder "${currentFolder}".`);
    return;
  }

  // Cuộn tới kết quả hiện tại và tăng con trỏ cho lần bấm tiếp theo
  const targetIndex = searchResults[searchCursor];
  scrollToPhotoByIndex(targetIndex);
  searchCursor = (searchCursor + 1) % searchResults.length;
});

// 👉 Xử lý các folderLinks, click vào sẽ mở Popup
const grid = document.getElementById('folder-grid');

Object.entries(folderLinks).forEach(([name, data]) => {
  const folderItem = document.createElement('div');
  folderItem.className = 'folder-item';
  folderItem.onclick = () => openRightHalfPopup(data.url, name, window.innerWidth, 745);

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
