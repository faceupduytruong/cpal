const customThumbnails = {
   'Bất đẳng thức': 'https://www.dropbox.com/scl/fi/rd4b7oqa7is9flq3rvz9z/B-t-ng-th-c.jpg?rlkey=lvujqjjkq8z24mpr6hpt7p24c&st=g5cy0y6s&raw=1',
   'Chuỗi số': 'https://www.dropbox.com/scl/fi/n5hlv9d21bc1tffrrw0kj/Chu-i-s.jpg?rlkey=dkx4uej2ofhyvkvr01rip422r&st=pgs0mt7i&raw=1',
   'Giải phương trình': 'https://www.dropbox.com/scl/fi/9dxjn23hpocnwnrja2pc5/Gi-i-ph-ng-tr-nh.webp?rlkey=3vsavzi4es8eswqoff7aigyap&st=iguaw3ii&raw=1',
   'Giới hạn': 'https://www.dropbox.com/scl/fi/2uv9nogojtrctz2hnhz87/Gi-i-h-n.jpg?rlkey=4l87q4hgjp0kjtv96y70492dl&st=jgdx60mj&raw=1',
   'Hàm số': 'https://www.dropbox.com/scl/fi/rxytqn1kfi49n0nz480kv/Function.webp?rlkey=8zmfz2tndgqjifhwgumtuagu8&st=njmd77uv&raw=1',
   'Lượng giác': 'https://www.dropbox.com/scl/fi/wip9zsbx50rfmxn8gwthh/L-ng-gi-c.jpeg?rlkey=jjeby05ggp6fkltngclttuodo&st=6ncjb8of&raw=1',
   'Số nguyên': 'https://www.dropbox.com/scl/fi/e205t3mi73kh4q015vcjb/Integer.png?rlkey=d2clzsyh3ikao314yn6kambc7&st=e6bnhuta&raw=1',
   'Vector': 'https://www.dropbox.com/scl/fi/55wwh7eqh4w2xtj0g7189/Vector.jpg?rlkey=fgfmd4m46vnfdfja264vjuqd2&st=3594jubd&raw=1',
   'Xác suất': 'https://www.dropbox.com/scl/fi/bwrkn63ndnzgcvelht6ru/Probability.jpg?rlkey=i6dg8g0iyd8gn4nyulwvgom1n&st=4ue8j96f&raw=1',
   // thêm các mục khác nếu cần
};

// Danh sách thư mục và số lượng ảnh trong mỗi thư mục
const folders = {
   'Bất đẳng thức': ['Bất đẳng thức Bunhiacopxki.webp', 'Chứng minh bất đẳng thức Young bằng Định lý giá trị trung bình Lagrange.webp', 'Tìm giá trị nhỏ nhất của biểu thức dùng BĐT.webp'],
   'Chuỗi số': ['Chỉnh hợp chập k-n.png', 'Chứng minh chuỗi số lớn hơn một số nào đó.png', 'Chứng minh dãy là một cấp số nhân.webp', 'Dãy đơn điệu giảm và đơn điệu tăng.webp', 'Số nguyên tố, số nguyên và số tự nhiên.webp', 'Tách phân số.webp', 'Tính tổng biểu thức chứa lũy thừa.webp', 'Tổng cấp số cộng và cấp số nhân.png', 'Xác định số hạng tổng quát.png'],
   'Giải phương trình': ['Chứng minh phương trình có hai nghiệm phân biệt.webp', 'Giải hệ phương trình nhiều ẩn số.webp', 'Rút gọn biểu thức, Giải phương trình.webp', 'Toán chuyển động siêu hay.webp', 'Tìm nghiệm của biểu thức phức tạp.webp', 'Tìm nhiều ẩn số chỉ với 1 phương trình.webp', 'Đinh lý Vi-ét.webp'],
   'Giới hạn': ['Tính lim khi x tiến tới vô cực.png'],
   'Hàm số': ['Biết đặc tính của hàm f(x) để tìm hàm f(x).webp', 'Giải phương trình bằng vẽ hàm số đạo hàm.webp', 'Tìm số thực để lim tồn tại hữu hạn.webp', 'Đạo hàm của hàm hợp.webp'],
   'Lượng giác': ['Phương trình lượng giác sinX = sinY.webp', 'Tính tích phân của một đa thức lượng giác.webp'],
   'Số nguyên': ['Chứng minh một số là số nguyên tố.webp', 'Số nguyên tố cùng nhau.webp', 'Tính bình phương và căn bậc hai nhanh không cần máy tính.webp'],
   'Vector': ['Tâm tỉ cự.webp'],
   'Xác suất': ['Tổ hợp chập k-n.webp'],
   // thêm các mục khác nếu cần
};

const folderLinks = {
  'Sách kể chuyện': {
    url: 'https://lighthearted-mediafire-ebook-d0d92e.netlify.app/Story/index.htm',
    thumbnail: 'https://www.dropbox.com/scl/fi/mzn88e97lpg5o4wgqw3cx/S-ch-K-Chuy-n.webp?rlkey=71udzkkrr0jw2plf77s72ebxg&st=zbnf1h9g&raw=1',
  },
  'Google Translate': {
    url: 'https://translate.google.com.vn/?lfhs=2&sl=en&tl=vi&op=translate',
    thumbnail: 'https://www.dropbox.com/scl/fi/6686b8zwwloagxpcjanql/Google-Translate.jpg?rlkey=62s6qak72385hqbiod8414f1b&st=suqz7c3v&raw=1',
  },
  'Giáo viên Việt Nam': {
    url: 'https://giaovienvietnam.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/h8hrtgso1byfkfsn1rz0t/Gi-o-vi-n-Vi-t-Nam.jpeg?rlkey=7lbbcmy6lu37xlnrtd5cuy1zk&st=wh91cwm3&raw=1',
  },
  'Gamem bài tập 365': {
    url: 'https://gamem.baitap365.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/f296brmypve1yyr7andqq/Gamem-b-i-t-p-365.jpg?rlkey=4gb47t28dnnd5j8vhked951kz&st=pk2ksybj&raw=1',
  },
  'Bamedonghanh (Web)': {
    url: 'https://bamedonghanh.pro.vn/',
    thumbnail: 'https://www.dropbox.com/scl/fi/nhh7lwr919qxl4w34hm9j/Bamedonghanh-Web.jpg?rlkey=0vtmksfrqv9bhcv7ydvt06m7a&st=or7tpqyd&raw=1',
  },
  'Ba mẹ đồng hành (Facebook)': {
    url: 'https://www.facebook.com/profile.php?id=61596719128095',
    thumbnail: 'https://www.dropbox.com/scl/fi/8ntwwn6uj11tmnhk0uvt2/Ba-m-ng-h-nh-Facebook.jpg?rlkey=2hkhhmv0dd6jey83xvkyxna2c&st=manrmbn6&raw=1',
  },
  'Đăng Huy Education': {
    url: 'https://www.facebook.com/danghuyeducation',
    thumbnail: 'https://www.dropbox.com/scl/fi/6vyup848judvxu569wxav/ng-Huy-Education.png?rlkey=8tq5mhwnzb1wdlj23y7c40b92&st=dcoab3mi&raw=1',
  },
  'VietJack THPT Official': {
    url: 'https://www.youtube.com/@vietjackthptofficial5597/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/t6it61b6fujtsgz7ix1t3/VietJack-THPT-Official.gif?rlkey=an1il9lgnsmxrz7mfhw169ydx&st=gbqgfm0t&raw=1'
  },
  'Ôn luyện': {
    url: 'https://www.facebook.com/onluyen.vn',
    thumbnail: 'https://www.dropbox.com/scl/fi/ibicltd5uis166uvdium1/n-luy-n.jpg?rlkey=5n2qe5fef10hr5vvz86zmjxea&st=9sbphx55&raw=1',
  },
  'Cổng luyện thi tiểu học (Toán - Anh)': {
    url: 'https://thitong.io.vn/',
    thumbnail: 'https://www.dropbox.com/scl/fi/pnyvke7f43frjakumsbku/C-ng-luy-n-thi-ti-u-h-c.jpg?rlkey=b1bmj98rblj5zxl4iexsulk0c&st=til9dga5&raw=1',
  },
  'Thiên Minh (Cổng luyện thi tiểu học)': {
    url: 'https://www.facebook.com/qinmoon.tm/',
    thumbnail: 'https://www.dropbox.com/scl/fi/ynxxrcbef0dge6wjuy463/Thi-n-Minh-C-ng-luy-n-thi-ti-u-h-c.jpg?rlkey=x1ml2z4w8hghuqfxid8rfbldz&st=jv8aifmn&raw=1',
  },
  'Yoobook.vn (Web)': {
    url: 'https://yoobook.vn/kho-hoc-lieu',
    thumbnail: 'https://www.dropbox.com/scl/fi/kbw3l2kietugzwa2h84r6/Yoobook.vn.png?rlkey=f77uq8fielx05jrkqc71t8n9u&st=8s0mvcyi&raw=1',
  },
  'Siêu Nhân Học Tập (web)': {
    url: 'https://sieunhandayhoc.pages.dev/',
    thumbnail: 'https://www.dropbox.com/scl/fi/1ul2ix4rhbrgx4e5awre7/Si-u-Nh-n-H-c-T-p-web.png?rlkey=0zdag3s2xko8xymdu8x7hz9ko&st=1gyz2k27&raw=1',
  },
  'Accounting Thanh (Facebook)': {
    url: 'https://www.facebook.com/people/Accounting-Thanh/61593183331540/',
    thumbnail: 'https://www.dropbox.com/scl/fi/yvyquzax5c3zjkixzwswt/Accounting-Thanh-Facebook.webp?rlkey=lu77yezf1u6bl1any7br4opyf&st=kgcww2b4&raw=1',
  },
  'Đường lên đỉnh Olympia (Wiki)': {
    url: 'https://duong-len-dinh-olympia.fandom.com/vi/wiki/%C4%90%C6%B0%E1%BB%9Dng_l%C3%AAn_%C4%91%E1%BB%89nh_Olympia_Wiki',
    thumbnail: 'https://www.dropbox.com/scl/fi/33dcezjrsckbnmpth96ga/ng-l-n-nh-Olympia-Wiki.webp?rlkey=8o85bd1178gkflfg61qlxowdm&st=htral0v2&raw=1',
  },
  'Đường lên đỉnh Olympia (Dup)': {
    url: 'https://duong-len-dinh-olympia.fandom.com/vi/wiki/Danh_s%C3%A1ch_c%C3%A2u_h%E1%BB%8Fi_tr%C3%B9ng_l%E1%BA%B7p_trong_%C4%90%C6%B0%E1%BB%9Dng_l%C3%AAn_%C4%91%E1%BB%89nh_Olympia',
    thumbnail: 'https://www.dropbox.com/scl/fi/l8c4v8bf16l49moly232l/ng-l-n-nh-Olympia-Duplicate.png?rlkey=aopzyw7qdb9tp8st3h9dzha8e&st=uuoa1jci&raw=1',
  },
  // thêm các mục khác nếu cần
};
