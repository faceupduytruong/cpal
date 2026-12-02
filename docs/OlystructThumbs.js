const customThumbnails = {
  'Bê tông cốt thép': 'https://www.dropbox.com/scl/fi/cx4rbp4j3sb598t3ahhtb/B-t-ng-c-t-th-p.jpg?rlkey=ykold6e3s7t3dl7slrzlhxnor&st=x9c23lu3&raw=1',
  'Cơ học kết cấu': 'https://www.dropbox.com/scl/fi/hc3kk2aekxq2h5fecakv3/C-h-c-k-t-c-u.png?rlkey=3ncmfp8nusjuohnb3jqclweax&st=07nr6osw&raw=1',
  'Cơ học đất': 'https://www.dropbox.com/scl/fi/dc0q3khztecf8zrw3n2z8/C-h-c-t.png?rlkey=75gg6ilpqnxe2xfjj94mo48f0&st=11c48z7b&raw=1',
  'Cơ lý thuyết': 'https://www.dropbox.com/scl/fi/aur6rvlfwokic8xsmehps/C-l-thuy-t.jpg?rlkey=jfgnxy4trypp90waux2or1w9f&st=ajxs4kjh&raw=1',
  'SAP2000':'https://www.dropbox.com/scl/fi/cogy2bdcbmcxwknoh32ve/SAP2000.jpeg?rlkey=lbnj8iaajgmc3tuv69vazcepv&st=fg490uut&raw=1',
  'Sức bền vật liệu': 'https://www.dropbox.com/scl/fi/frkkofntaej4d8lbfhecp/S-c-b-n-v-t-li-u.PNG?rlkey=mkahbwuh748416txdjhhbi3le&st=i4v1xhz8&raw=1',
  // thêm các mục khác nếu cần
};

// Danh sách thư mục và số lượng ảnh trong mỗi thư mục
const folders = {
  'Bê tông cốt thép': ['Tính cốt thép As cho dầm.webp', 'Tính nhanh nội lực của dầm nhiều nhịp liên tục theo tiêu chuẩn Mỹ ACI 318.webp', 'Vẽ biểu đồ bao mô ment của dầm nhiều nhịp liên tục.webp'],
  'Cơ học kết cấu': ['Nội lực hệ khung 3 khớp.webp'],
  'Cơ học đất': ['Tính các đại lượng vật lý của một mẫu đất ngoài hiện trường.webp', 'Tính lún của nền đất dưới đáy móng.webp', 'Vẽ biểu đồ ứng suất nén của đất và móng.webp', 'Đánh giá trạng thái lớp đất đó.webp'],
  'Cơ lý thuyết': ['Tính toán mômen lực dựa vào phương trình cân bằng.webp'],
  'SAP2000': ['Các lệnh tắt chính trong ETABS.png', 'Các lệnh tắt chính trong SAP2000.png', 'Kiến thức tổng quát về kết cấu.webp', 'Mô hình 3D khung không gian bằng SAP2000.webp', 'Vẽ BĐNL dầm siêu tĩnh có khớp ở giữa bằng SAP2000.webp', 'Vẽ BĐNL dầm siêu tĩnh có kể TLBT bằng SAP2000.webp', 'Vẽ BĐNL dầm siêu tĩnh không kể TLBT bằng SAP2000.webp', 'Xuất kết quả phân tích trong SAP2000.png'],
  'Sức bền vật liệu': ['Biểu đồ momen uốn có tiếp tuyến nằm ngang.webp', 'Dầm có thể tích nhỏ nhất.webp'],
  // thêm các mục khác nếu cần
};

const folderLinks = {
  'Sách Khám Phá Bí Ẩn': {
    url: 'https://lighthearted-mediafire-ebook-d0d92e.netlify.app/Traveling/index.htm',
    thumbnail: 'https://www.dropbox.com/scl/fi/ri7ard0iy4hyu9n987n7o/S-ch-Kh-m-Ph-B-n.jpg?rlkey=ln731vw27wb0m97w71wy9nf3z&st=q59bg052&raw=1'
  },
  'Google Translate': {
    url: 'https://translate.google.com.vn/?lfhs=2&sl=en&tl=vi&op=translate',
    thumbnail: 'https://www.dropbox.com/scl/fi/gk8w85hcfp28onhadww0l/Google-Translate.jpg?rlkey=c6h4rivear25k3rmp38unrw6e&st=2t2xzydd&raw=1',
  },
  'Lê Quang Tiếp (Đại cương)': {
    url: 'https://www.youtube.com/@L%C3%AAQuangTi%E1%BA%BFp-v8z/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/u91k9fu6gpgek9u3q4ho3/L-Quang-Ti-p-i-c-ng.jpg?rlkey=x4lv761zs19m6y16dp1eoyjzg&st=bgfocxfy&raw=1',
  },
  'Lê Bảo Quỳnh (SBVL)': {
    url: 'https://www.youtube.com/@QuynhLeBao/courses',
    thumbnail: 'https://www.dropbox.com/scl/fi/ntzc73ms8hiqpyeevqese/L-B-o-Qu-nh-S-c-b-n-v-t-li-u.jpg?rlkey=a0rjnrbaqx7hu9ziubvb45trg&st=ysn95rhc&raw=1',
  },
  'HD xây dựng (Cơ học kết cấu)': {
    url: 'https://www.youtube.com/@Lamkhaimtu/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/pmmwwv1lezp008htxg63u/H-ng-d-n-X-y-d-ng.png?rlkey=cdkp4yp7qli2q92km5rwq9bmu&st=rwqffl1w&raw=1',
  },
  'Khải Nguyễn (Cơ học kết cấu)': {
    url: 'https://www.youtube.com/@KhaiNguyen55252/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/6xliyhvl0gdqrxja4o2c5/Kh-i-Nguy-n-C-h-c-k-t-c-u.png?rlkey=juui2fhtzp9g882hvy317q8oj&st=upi44oyc&raw=1',
  },
  'NPT Training Center (BTCT)': {
    url: 'https://www.youtube.com/@NPTTrainingCenter/courses',
    thumbnail: 'https://www.dropbox.com/scl/fi/siicirqbcn4eyvtkft382/NPT-Training-Center.jpg?rlkey=fbexm6zzrvkqozclpu2pei28i&st=ejubin57&raw=1',
  },
  'Đỗ Thị Kim Oanh (BTCT)': {
    url: 'https://www.youtube.com/@dothikimoanh86/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/k6wh352mba2ejme6lqxnj/Th-Kim-Oanh-BTCT.jpg?rlkey=c956g5l61zruex1b7n3wkjyqd&st=m3if61t3&raw=1',
  },
  'Leo Phạm Official (BTCT)': {
    url: 'https://www.youtube.com/@leophamofficial2512/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/nbzfqcoiomdd6lsz3suty/Leo-Ph-m-Official.jpg?rlkey=2ux5gb9ru78lf2hw7xyg1p79j&st=x251alb2&raw=1',
  },
  'Kết cấu Blue (BTCT)': {
    url: 'https://www.youtube.com/@K%E1%BA%BETC%E1%BA%A4UBLUE/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/sox383vs18bxhp5sg4vrf/K-t-c-u-Blue.webp?rlkey=5yilctylno991aqo1twz8vo7y&st=tw5fux34&raw=1',
  },
  'HCMUTE (Kết cấu thép)': {
    url: 'https://www.youtube.com/@HuynhThanhHuy-HCMUTE/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/7qjrj1nu42fa5syaieb36/K-t-C-u-Th-p-HCMUTE.png?rlkey=z24hfg8cu5pufgxjxgqhmlg6s&st=9jrqss81&raw=1',
  },
  'HatteSale (Kết cấu thép)': {
    url: 'https://www.youtube.com/@Hattesale/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/1rtpddzmmo3q2om50ws84/HatteSale-K-t-c-u-th-p.jpg?rlkey=bkp6kx7h9w6wit7c0y4j94zq8&st=a19lhne4&raw=1',
  },
  'Teacher Leo (Kết cấu thép)': {
    url: 'https://www.youtube.com/@teacherleo2024/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/yuxgnaj1fnh1rdkxsuh2u/Teacher-Leo-K-t-c-u-th-p.jpg?rlkey=zap8j5b44js8g9zozlfujqbj3&st=qsyvwkn6&raw=1',
  },
  'PLP BIM (Kết cấu thép)': {
    url: 'https://www.youtube.com/@plpbim6611/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/opdn99zq0gn0n85xwypyc/PLP-BIM-K-t-c-u-th-p.jpg?rlkey=q81c4r5liiyfcs8zq1p8ywjdq&st=9n34r1ot&raw=1',
  },
  'Đam Mê Kết Cấu (Kếu cấu thép)': {
    url: 'https://www.youtube.com/@dammeketcau/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/af4g55yqk2x28xmup3078/am-M-K-t-C-u-K-u-c-u-th-p.png?rlkey=7feyssoeiyg95r04r9577v5q2&st=zoe2hrgt&raw=1',
  },
  'Hỗ Trợ Đồ Án Ngành KTXD': {
    url: 'https://www.youtube.com/@HotrodoankythuatxaydungKSV/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/vcxc0zk9sk6zm0uadx22z/H-Tr-DA-Ng-nh-K-Thu-t-X-y-D-ng-Trung-t-m-KSV.jpg?rlkey=hv1f9yljcsf4pf4wnzoao8w3p&st=zs35gwkv&raw=1',
  },
  'Le Tuan Tu 1915 (SAP2000)': {
    url: 'https://www.youtube.com/@letuantu1915/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/wge86lmy6gonxm2ovzeo2/Le-Tuan-Tu-1915-SAP2000.jpg?rlkey=2rqc4f0gosbwtqurjrmeux8ih&st=xv4rvfo3&raw=1',
  },
  'Lê Tuấn Tú (SAP2000)': {
    url: 'https://www.youtube.com/@letuantu1580/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/mdktpp6fxyre3spy6pkbz/L-Tu-n-T-SAP2000.jpg?rlkey=qcoa2papiookf03yf42ic5jd3&st=abv38e18&raw=1',
  },
  'Dang The Gia (SAP2000)': {
    url: 'https://www.youtube.com/@DangTheGia/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/pbz6hj0m1vk97p2jcmnme/Dang-The-Gia-SAP2000.png?rlkey=dj87soisj0jsy0buvvm1u57wu&st=nr49q1xb&raw=1',
  },
  'Đào Đắc Lý (SAP2000)': {
    url: 'https://www.youtube.com/@AOACLY/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/8a60h7t14374io5nmw24n/o-c-L.jpg?rlkey=rpvc743fc2cwcdnd5qf1p5jlw&st=fmnr7sui&raw=1',
  },
  'Nhà và cuộc sống (SAP2000)': {
    url: 'https://www.youtube.com/@nhavacuocsong7191/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/mrnb5ql48yn7qf4ia5i31/Nh-v-cu-c-s-ng.png?rlkey=qajv608jz5r0nvlnb2av4qx5i&st=cfmaxn1c&raw=1',
  },
  'eRSVN (SAP2000)': {
    url: 'https://www.youtube.com/@ersvnofficial/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/ln8jil7ukjnaubzles4hy/eRSVN-SAP2000.webp?rlkey=jdzd0gjfs30ytx177qv45s1vp&st=fyuw464j&raw=1',
  },
  'Thích Xây Dựng CT (ETABS)': {
    url: 'https://www.youtube.com/@THICHXAYDUNGCT/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/4mqty7jnzi0xqwkpl7fcd/Th-ch-X-y-D-ng-CT-ETABS.png?rlkey=2fct23rnoajubyij5c5hdgt1l&st=lrxli1yw&raw=1',
  },
  'Võ Bảo Toàn (ETABS)': {
    url: 'https://www.youtube.com/@vobaotoan9471/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/8g7kp1vqol74l5em9dfh1/V-B-o-To-n-ETABS.webp?rlkey=9itltj9qtpevdufuc93u0kus6&st=47j1nufb&raw=1',
  },
  'Kết cấu Blue (ETABS)': {
    url: 'https://www.youtube.com/@K%E1%BA%BETC%E1%BA%A4UBLUE/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/ktm0e4q857jlgatw82d6o/K-t-c-u-Blue-ETABS.webp?rlkey=4j3ecl40foirhpk27g7lvddkj&st=1vyzi61e&raw=1',
  },
  'MSc. Nguyễn Tổng (ETABS)': {
    url: 'https://www.youtube.com/@MSc.Nguy%E1%BB%85nT%E1%BB%95ng/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/mg5bgqngeosp3bei1fey4/MSc.-Nguy-n-T-ng.png?rlkey=pyh1ues4qwyig26mgebyrqwky&st=fvmr6vzi&raw=1',
  },
  'Cemcons (Robot Structure)': {
    url: 'https://www.youtube.com/@cemcons/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/913yfe3dppinnyg4cwrpr/Cemcons-Robot-Structure.jpg?rlkey=re5a5jbjph2dvnampwgcegmpa&st=ej4oax30&raw=1',
  },
  'Nguyễn Quốc Tới (NM - Plaxis)': {
    url: 'https://www.youtube.com/@NGUY%E1%BB%84NQU%E1%BB%90CT%E1%BB%9AI/playlists',
    thumbnail: 'https://www.dropbox.com/scl/fi/k43ou0ownztf3dsg398o6/Nguy-n-Qu-c-T-i-NM-Plaxis.png?rlkey=r16q471437ercu5q9cxcvqlyp&st=5iv1tm7r&raw=1',
  },
  'Xây Dựng Hay (Nhà Phố)': {
    url: 'https://www.youtube.com/@kysuxuankhoi/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/nmvp7shbyeadw6kgedfvc/X-y-D-ng-Hay.jpg?rlkey=h5ygiuoy1gjp6xba7fz5s25va&st=9mmwsznr&raw=1',
  },
  // thêm các mục khác nếu cần
};
