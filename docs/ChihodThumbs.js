const customThumbnails = {
   Kids: 'https://www.dropbox.com/scl/fi/be1qp5onxtocme5sigdc0/Kids.webp?rlkey=orv830o72g911dg1erfl3l59b&st=jlq8wout&raw=1',
   // thêm các mục khác nếu cần
};

// Danh sách thư mục và số lượng ảnh trong mỗi thư mục
const folders = {
  'Kids': ['16.jpg', '54087230077_fefdb44966_o.jpg', '54105660157_6a252542eb_o.jpg', '54106528541_eb1390a0a7_o.jpg', '54106854519_7ca8b893c7_o.jpg', 'Beach.png', 'FB_IMG_1730377198004.jpg', 'FB_IMG_1730377200567.jpg', 'FB_IMG_1730377202864.jpg', 'FB_IMG_1730377205059.jpg', 'FB_IMG_1730377208249.jpg', 'FB_IMG_1730377210952.jpg', 'FB_IMG_1730377212910.jpg', 'Fruit in English.jpg', 'ht-save-2024-08-22 14_04_52.jpg', 'Học cách gọi động vật qua hình (1).png', 'Học cách gọi động vật qua hình (2).png', 'Học cách gọi động vật qua hình (3).png', 'IMG_20250902_212452_543.jpg', 'IMG_20250902_212455_800.jpg', 'IMG_20250902_212458_217.jpg', 'talkin_image_1729480708138.jpg', 'talkin_image_1729481051215.jpg', 'talkin_image_1729481149566.jpg', 'talkin_image_1729510066336.jpg', 'talkin_image_1729510288710.jpg', 'talkin_image_1729561395894.jpg', 'talkin_image_1729561415437.jpg', 'talkin_image_1729561425626.jpg', 'talkin_image_1729825390460.jpg', 'talkin_image_1729908568924.jpg', 'talkin_image_1729922528127.jpg', 'talkin_image_1730092587171.jpg', 'talkin_image_1730092663007.jpg', 'talkin_image_1730347838913.jpg', 'talkin_image_1730347897395.jpg', 'talkin_image_1730347901372.jpg', 'talkin_image_1730347905651.jpg', 'talkin_image_1730454927213.jpg', 'talkin_image_1730454928914.jpg', 'talkin_image_1730454931771.jpg', 'talkin_image_1730454934507.jpg', 'talkin_image_1730454939425.jpg', 'talkin_image_1730454940849.jpg', 'talkin_image_1730454943821.jpg', 'talkin_image_1730454945923.jpg', 'talkin_image_1731647889959.jpg', 'talkin_image_1731654471618.jpg', 'talkin_image_1731654474102.jpg', 'talkin_image_1731654476714.jpg', 'talkin_image_1731673105475.jpg', 'talkin_image_1731673106971.jpg', 'talkin_image_1731673109484.jpg', 'talkin_image_1731673112044.jpg', 'talkin_image_1732064698659.jpg', 'talkin_image_1732064701641.jpg', 'talkin_image_1732064714173.jpg', 'talkin_image_1732064717001.jpg', 'talkin_image_1732064719564.jpg', 'talkin_image_1733140120284.jpg', 'talkin_image_1735554141564.jpg', 'talkin_image_1735636045832.jpg', 'talkin_image_1735636516609.jpg', 'talkin_image_1735636538331.jpg', 'talkin_image_1735636987417.jpg', 'talkin_image_1735636996013.jpg', 'talkin_image_1735637034667.jpg', 'talkin_image_1735637087831.jpg', 'talkin_image_1735637119863.jpg', 'talkin_image_1735644721700.jpg', 'talkin_image_1735897454903.jpg', 'talkin_image_1737030067756.jpg', 'talkin_image_1737030259614.jpg', 'talkin_image_1740374477885.jpg', 'talkin_image_1740374505319.jpg', 'talkin_image_1740374510694.jpg', 'talkin_image_1740837516030.jpg', 'talkin_image_1740877217366.jpg', 'talkin_image_1740988524051.jpg', 'talkin_image_1741296458638.jpg', 'talkin_image_1741296467275.jpg', 'talkin_image_1741338928084.jpg', 'talkin_image_1741349918563.jpg', 'talkin_image_1741387082037.jpg', 'talkin_image_1741496758148.jpg', 'talkin_image_1741496759930.jpg', 'talkin_image_1741514497783.jpg', 'talkin_image_1742698651274.jpg', 'talkin_image_1742698659224.jpg', 'talkin_image_1752933806920.jpg', 'talkin_image_1752933808321.jpg', 'talkin_image_1756777622249.jpg', 'talkin_image_1756777629920.jpg', 'talkin_image_1756777729054.jpg', 'talkin_image_1757316133865.jpg', 'talkin_image_1757316594147.jpg', 'talkin_image_1760070348014.jpg', 'talkin_image_1760070353200.jpg', 'talkin_image_1760184470088.jpg', 'talkin_image_1760184471487.jpg', 'talkin_image_1760184524284.jpg', 'Vegetables.jpg'],
  // thêm các mục khác nếu cần
};

const folderLinks = {
  'Sách Kể Chuyện': {
    url: 'https://lighthearted-mediafire-ebook-d0d92e.netlify.app/Story/index.htm',
    thumbnail: 'https://www.dropbox.com/scl/fi/mzn88e97lpg5o4wgqw3cx/S-ch-K-Chuy-n.webp?rlkey=71udzkkrr0jw2plf77s72ebxg&st=zbnf1h9g&raw=1',
  },
  'Google Translate': {
    url: 'https://translate.google.com.vn/?lfhs=2&sl=en&tl=vi&op=translate',
    thumbnail: 'https://www.dropbox.com/scl/fi/6686b8zwwloagxpcjanql/Google-Translate.jpg?rlkey=62s6qak72385hqbiod8414f1b&st=suqz7c3v&raw=1'
  },
  'Aquakids': {
    url: 'https://www.facebook.com/aquakidsvietnam',
    thumbnail: 'https://www.dropbox.com/scl/fi/8i6phy3w13q8ycbsxepv3/Aquakids.jpg?rlkey=ccwt4byd5ovixau7urxbq35j2&st=vyxtpios&raw=1',
  },
  'Nourish - Làm cha mẹ': {
    url: 'https://www.facebook.com/nourishparents',
    thumbnail: 'https://www.dropbox.com/scl/fi/0u1gn92rfiivkfy7im0zm/Nourish-L-m-cha-m.jpg?rlkey=hfboixq88doftx4xki82zyphf&st=l04eoh3t&raw=1',
  },
  'Đi Cùng Con': {
    url: 'https://www.facebook.com/dicungcon.official',
    thumbnail: 'https://www.dropbox.com/scl/fi/kwsmchjvg4168vbx7mrx9/i-C-ng-Con.jpg?rlkey=9ofem2ljl3jlf7iyr1uiu141x&st=t2813j7h&raw=1',
  },
  'Tâm Tình Của Cha Mẹ': {
    url: 'https://www.facebook.com/profile.php?id=61593747398941',
    thumbnail: 'https://www.dropbox.com/scl/fi/apjtyucmyu2x9rf90txpr/T-m-T-nh-C-a-Cha-M.jpg?rlkey=3z6bkkssek1jyhb06dkkutr5a&st=apobukfv&raw=1',
  },
  'Giữa Muôn Lời': {
    url: 'https://www.facebook.com/profile.php?id=61590689675120&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/tw5vx9kk9oewxmbz0desi/Gi-a-Mu-n-L-i.jpg?rlkey=nwvhy6nmkutfmyc48fiwzxrr8&st=vsbkfuia&raw=1',
  },
  'Kidsup': {
    url: 'https://www.kidsup.net/blog/ba-me-nuoi-day-con/',
    thumbnail: 'https://www.dropbox.com/scl/fi/wb6dg5qo4ud5cmo6sm56u/Kidsup.jpeg?rlkey=xqor04ecikgcees1g2hp653yf&st=6wj00a35&raw=1',
  },
  'HYPPO Kids': {
    url: 'https://www.facebook.com/HYPPOforkids',
    thumbnail: 'https://www.dropbox.com/scl/fi/fb7u0djjfehak1cj9e4gj/HYPPO-Kids.png?rlkey=jvoxgy2xkycjd28qh3wsue8ye&st=9rm1vyd3&raw=1',
  },
  'The Joy Map': {
    url: 'https://www.facebook.com/TheJoyMapp',
    thumbnail: 'https://www.dropbox.com/scl/fi/ntx3v8ee0bmcsq21ht5eo/The-Joy-Map.jpg?rlkey=5vl3uzxk34dy4b6ebqikvkzvq&st=ua4hzbcc&raw=1',
  },
  'Drisla Vietnam': {
    url: 'https://www.facebook.com/DrislaVietnam',
    thumbnail: 'https://www.dropbox.com/scl/fi/sd8t2ssqnpsiy257mex4b/Drisla-Vietnam.jpg?rlkey=565msszwjerpq3n8gluidjcrl&st=duzmas6d&raw=1',
  },
  'Dinh dưỡng học đường': {
    url: 'https://www.facebook.com/profile.php?id=61590448148362',
    thumbnail: 'https://www.dropbox.com/scl/fi/ttlba45bq2if03yq7udxq/Dinh-d-ng-h-c-ng.jpg?rlkey=nu8nq6b155k2nt2wmr6xuw5lz&st=segkxod7&raw=1',
  },
  'Mẹ Chọn Cho Con': {
    url: 'https://www.facebook.com/profile.php?id=61586032916334',
    thumbnail: 'https://www.dropbox.com/scl/fi/60alfx7ywjiu3dv8b8ckp/M-Ch-n-Cho-Con.jpg?rlkey=emi81h7p1oa3cpck1ukee9nx4&st=rzqbm47j&raw=1',
  },
  'Cùng con học tiểu học (371,4k)': {
    url: 'https://www.facebook.com/groups/574496647195306/',
    thumbnail: 'https://www.dropbox.com/scl/fi/cvj6wldribxi36oa5slm1/C-ng-con-h-c-ti-u-h-c.jpg?rlkey=q6lrers5jhxyw9xmssse7sx6x&st=29om82i2&raw=1',
  },
  'Cùng con học tiểu học (27,2k)': {
    url: 'https://www.facebook.com/groups/492085980474866/',
    thumbnail: 'https://www.dropbox.com/scl/fi/86ynt6pn75fmayiao3cux/C-ng-con-h-c-ti-u-h-c-27-2k.gif?rlkey=t1gk9oaso86aox7igkfxpmxbh&st=34gy8bj0&raw=1',
  },
  'Bố Đạt - Đi cùng Mía': {
    url: 'https://www.facebook.com/Conlamia10/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/nkwaziqyhio1io4harx8z/B-t-i-c-ng-M-a.webp?rlkey=xrtzadiauxxncqq9io07a5de8&st=oplvq234&raw=1'
  },
  'Wiki chăm con': {
    url: 'https://www.facebook.com/groups/1742372216254449/',
    thumbnail: 'https://www.dropbox.com/scl/fi/q2q3k3aj886aooza45fly/WIKI-CH-M-CON-by-Quynh-Anh-Pham.jpg?rlkey=c7asmtn5mnkzyl1bkukzvu5yx&st=nuk3q3wo&raw=1',
  },
  'Nam Khánh': {
    url: 'https://www.facebook.com/namkhanh1003asd/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/4bx4scdl908i34ghbxzbc/Nam-Kh-nh.gif?rlkey=x1gypfs00jg8ngotnu49gj1ah&st=f64u4fbt&raw=1'
  },
 'Nguyệt Moon': {
    url: 'https://www.facebook.com/MoonlyNguyet/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/nhz295ozka62xs2300qo4/Nguy-t-Moon.webp?rlkey=lul7xbb7wchdhpmujaddr0ruk&st=krw2n1u3&raw=1'
  },
  'Phạm Ngọc': {
    url: 'https://www.facebook.com/KenhPhuNuPhamNgoc/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/uibt8yvfg1uav75omxo7v/Ph-m-Ng-c.jpg?rlkey=pinpbjl7clls25u8tz6ouv7jb&st=7y2ovna5&raw=1',
  },
  'Vũ Thị Thủy': {
    url: 'https://www.facebook.com/Tulip1988/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/esoftyun8bx644sh2rkkn/V-Th-Th-y.jpg?rlkey=gyrzsg1ms2pvf0dnqznblk4c0&st=b5jw2tng&raw=1',
  },
 'Trần Quốc Phúc': {
    url: 'https://www.facebook.com/tranquocphuc.taovang/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/4svtcowh2tl67861sfpe0/Tr-n-Qu-c-Ph-c.jpg?rlkey=qlv6xyteubpp51n9gygqsl9os&st=qmw91ws9&raw=1'
  },
  'Minh Ho': {
    url: 'https://www.facebook.com/minh.ho.16121/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/t4xsfstlkymcyipsf2nge/Minh-Ho.gif?rlkey=09dbpy7prreynuv6sifp1bhaf&st=0vux69yb&raw=1',
  },
  'Mai Mai': {
    url: 'https://www.facebook.com/quynhmaialex/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/xw4ztp4t06nutr5ugdofc/Mai-Mai.png?rlkey=x1ipxt8ytn2oozafa7yeniben&st=m477bykl&raw=1',
  },
  'Lê Văn Thịnh': {
    url: 'https://www.facebook.com/lethinh.dt',
    thumbnail: 'https://www.dropbox.com/scl/fi/vqws00bhmrw9xy4fwe8h5/L-V-n-Th-nh.gif?rlkey=h446897vmd093jafa6qpcliuy&st=9g8riner&raw=1',
  },
  'ChillDino (Đồng hành cùng con)': {
    url: 'https://www.facebook.com/chilldino.vn/',
    thumbnail: 'https://www.dropbox.com/scl/fi/0z7fuf2dgh4h6jb2e2uzy/ChillDino-ng-h-nh-c-ng-con.webp?rlkey=gbsjlngaj5p5hhte7fig35kmw&st=2obi0jh2&raw=1',
  },
 'Future Me': {
    url: 'https://www.facebook.com/futuremeV/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/bv2eqs9zbuo49fx1giu6k/Future-Me.png?rlkey=xjyb7413oa4vbfj7wkp6t4qgt&st=1w20jca3&raw=1'
  },
  'Mẹ Bơ - Giáo dục não phải': {
    url: 'https://www.facebook.com/giaoducnaophai/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/j8toyzb0km4gjf7dkho4o/M-B-Gi-o-d-c-n-o-ph-i.png?rlkey=57ngtkd48llliec3zlymz6zmx&st=hp803psa&raw=1',
  },
  'Sách Cha Mẹ - Thái Hà Books': {
    url: 'https://www.facebook.com/wikichamethb/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/9mdjkiulyevtxy8924opb/S-ch-Cha-M-Th-i-H-Books.png?rlkey=k3z1xhw2bt3z83npf16ttj3vb&st=ku7w4pi7&raw=1'
  },
  'Trịnh Việt Trinh (Lâm Bình Yên)': {
    url: 'https://www.facebook.com/trinh.viet.trinh.265984/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/smsq7va4ee4gcnfrqxget/Tr-nh-Vi-t-Trinh.jpg?rlkey=5lsqdyqtxfir65hol8xzrljdv&st=pxetvhrg&raw=1',
  },
  'Mẹ Yêu Bé Khỏe': {
    url: 'https://www.facebook.com/meyeubekhoe2026',
    thumbnail: 'https://www.dropbox.com/scl/fi/7m06xobefsl5bfzdouh77/M-Y-u-B-Kh-e.png?rlkey=o62c4u644znt3d3npi6gq1vxb&st=8amrq9a4&raw=1',
  },
 'Sức khỏe học đường': {
    url: 'https://www.facebook.com/suckhoehocduong/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/2sfnmarujjctojj4ktp4t/S-c-kh-e-h-c-ng.jpg?rlkey=fq6trymkn1eyxib4l1k6aw62j&st=f7ygmgca&raw=1'
  },
 'Dược Sĩ Đại Minh': {
    url: 'https://www.youtube.com/@dsdaiminh88/videos',
    thumbnail: 'https://www.dropbox.com/scl/fi/gn0edpxb5zk7pl10rkqrw/D-c-S-i-Minh.jpg?rlkey=0hyzegspdwupvccy0sfw9bmxq&st=eo91n1z5&raw=1'
  },
 'Sức khỏe Tinh thần Vinmec': {
    url: 'https://www.facebook.com/ttsuckhoetinhthantichhopvinmec/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/v38c70lqn85ov9pdtx4w0/Vinmec-Integrated-Mental-Health-Center-S-c-kh-e-Tinh-th-n-T-ch-h-p-Vinmec.jpg?rlkey=g9us95xdamnv8gc4bv8b6wamh&st=5915v0w2&raw=1'
  },
 'Bác sĩ Nguyên': {
    url: 'https://www.youtube.com/c/B%C3%A1cs%C4%A9Nguy%C3%AAn/shorts/',
    thumbnail: 'https://www.dropbox.com/scl/fi/07auwwumwi30mqd3peoel/B-c-s-Nguy-n.jpg?rlkey=y17bhgvp5zd3a08gpgp8hqu9j&st=bawcbqnr&raw=1'
  },
 'Sách Cha Mẹ - Thái Hà Books': {
    url: 'https://www.facebook.com/wikichamethb/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/8rzuqdkfhtwlxu99ak3wk/Einstein-Books-S-ch-hay-cho-gia-nh.jpg?rlkey=dauy6rn27qcricg5ovbczlrlv&st=vyk1n2fh&raw=1'
  },
 'Kim Đồng Kids': {
    url: 'https://www.facebook.com/kimdongforkids/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/dkg6xpp1c3h6quo16ecwb/Kim-ng-Kids.jpg?rlkey=b0xiuy00uvizkgwavmncabggi&st=q8tudkqh&raw=1'
  },
  'Trạm Đọc Mộng Mơ': {
    url: 'https://www.facebook.com/Tramdocmongmo/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/6a02wuwxo1luk3gngbclv/Tr-m-c-M-ng-M.webp?rlkey=6wheuz1ddotvvovunf41m5o3f&st=5uu0rv7i&raw=1',
  },
 'Tiệm sách Những vì sao': {
    url: 'https://www.facebook.com/TiemSachNhungvisao/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/4fiq8sk8f3dex5y7ju66t/Ti-m-S-ch-Nh-ng-V-Sao.jpg?rlkey=6rx2xvqtam04c6rbpoi9k47p1&st=k053ls29&raw=1'
  },
  'Đinh Tị Books': {
    url: 'https://www.facebook.com/dinhtibooks.vn/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/1zyk8a2c68uw6v8lenzm0/inh-T-Books.jpg?rlkey=ve8cu0a03gdw6h6z3zj47cz0f&st=l24nabqg&raw=1',
  },
  'Đinh Tị - Sách thông minh': {
    url: 'https://www.facebook.com/Sachtuongtacthongminh/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/xklw7mqa00o9i2q1uwgyc/inh-T-S-ch-th-ng-minh.png?rlkey=8mubahnc9u8ecwk5yjqqfrfmh&st=movgra0a&raw=1',
  },
  'Bunny Kidbooks - Sách thiếu nhi': {
    url: 'https://www.facebook.com/bunnykidbooks/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/noimnbdwevmb533b0y7yl/Bunny-Kidbooks-S-ch-thi-u-nhi-thu-n-Vi-t.png?rlkey=as3mhvxo1xdf63rhvd9cns4ik&st=c3ge8di4&raw=1',
  },
  'Tân Việt - Đồng hành cùng con': {
    url: 'https://www.facebook.com/tanvietbookshn/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/35ra27giupnf963frxkzy/T-n-Vi-t-Books-ng-h-nh-c-ng-con-tr-n-h-nh-tr-nh-tr-ng-th-nh.jpg?rlkey=xhh971bs16bwcdkukvvqh7jur&st=pcsllnvz&raw=1',
  },
  'Tiệm sách song ngữ thiếu nhi': {
    url: 'https://www.facebook.com/HGBooksShop/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/vajv8eh3cnj6c3svt67wa/HG-Books-Ti-m-s-ch-song-ng-thi-u-nhi.png?rlkey=loh4qwuqfoxo8vdxk1yedgy1y&st=0q2i0l2e&raw=1',
  },
  'BerryBooks': {
    url: 'https://www.facebook.com/BerryBooks.az/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/a9oyii9uc769gr3lg73ni/BerryBooks.jpg?rlkey=8i6claszqxu6ilthl6pis5lqd&st=6p86ana2&raw=1'
  },
 'Tiệm sách Mèo nhỏ': {
    url: 'https://www.facebook.com/profile.php?id=61554016051268&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/0wxkmd2pcwo9a48su8ydk/Kitten-Loves-Books-Ti-m-s-ch-M-o-nh.jpg?rlkey=9fbv7dcr1c6oqhv2zc8k2699l&st=vdefr5at&raw=1'
  },
 'Con Mèo Lèo': {
    url: 'https://www.facebook.com/conmeoleo/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/34hzn6qnktwghedj0uq80/Con-M-o-L-o.jpg?rlkey=el7mrqxu4ajqsopbeg9v71p4z&st=2wh0klta&raw=1'
  },
 'Méo Cào & Còn Đan': {
    url: 'https://www.facebook.com/profile.php?id=61593352114877',
    thumbnail: 'https://www.dropbox.com/scl/fi/75el566t7jifczw10sgbe/M-o-C-o-C-n-an.png?rlkey=vgp3byo8ep8pd6cyj3pe2xwju&st=ldehyu05&raw=1'
  },
 'Lão Lâm': {
    url: 'https://www.facebook.com/profile.php?id=61560981701482',
    thumbnail: 'https://www.dropbox.com/scl/fi/focxbvcfuf5s11xs8u8u0/L-o-L-m.png?rlkey=w3hu4azpcz20q59c12fdxq45l&st=wa7bb8p2&raw=1'
  },
 'Bánh Mì Phô Mai': {
    url: 'https://www.facebook.com/banhmiphomai050604',
    thumbnail: 'https://www.dropbox.com/scl/fi/ae0prc2tmq077u04v4cvi/B-nh-M-Ph-Mai.png?rlkey=w6utut6q3ny5tf4q2ch0surou&st=00oxkpqd&raw=1'
  },
 'Ehomebooks': {
    url: 'https://www.facebook.com/ehomebooks/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/yv9ugaf3tare6er4s2swr/Ehomebooks.png?rlkey=g6ezei11150m1bzvqobtlu6ka&st=sbjt624f&raw=1'
  },
 'Quỳnh Chẫu - Cùng Con Độc Lập': {
    url: 'https://www.facebook.com/cungcondoclap/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/4ze216b7mswgu1amn3mdj/Qu-nh-Ch-u-C-ng-Con-c-L-p.jpg?rlkey=nf2x484u4uqib1w5ivnr41f3t&st=mtcdwxfe&raw=1'
  },
 'Einstein Books - Sách cho gia đình': {
    url: 'https://www.facebook.com/einstein.sachhaychomevabe/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/8rzuqdkfhtwlxu99ak3wk/Einstein-Books-S-ch-hay-cho-gia-nh.jpg?rlkey=dauy6rn27qcricg5ovbczlrlv&st=yuqix6u3&raw=1'
  },
 'Quản Trị Mạng (Học nhanh)': {
    url: 'https://quantrimang.com/cuoc-song/giao-duc-hoc-tap',
    thumbnail: 'https://www.dropbox.com/scl/fi/xxsmae1ulapbv267o48ze/H-c-nhanh-nh-l-u.jpg?rlkey=gnelwypsu35316dt94orn40v5&st=lhfgjcv9&raw=1'
  },
 'TKBooks (Các Môn Học)': {
    url: 'https://www.facebook.com/TKBooks.vn/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/2xfs6mszfzta4v277h2ci/TKBooks-C-c-M-n-H-c.jpg?rlkey=yf9cv58ink6uj46ht41puzrtm&st=9owsvd48&raw=1'
  },
 'Nuôi dạy con thông minh': {
    url: 'https://www.facebook.com/profile.php?id=61594208521278',
    thumbnail: 'https://www.dropbox.com/scl/fi/09z27gwo3du228j88jdxc/Nu-i-d-y-con-th-ng-minh.jpg?rlkey=f2du95y6nn8svlv3whfarh2ae&st=ue5l2zj8&raw=1'
  },
 'Rì Viu Sách Hay Cho Bé': {
    url: 'https://www.facebook.com/profile.php?id=61574636025868&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/nrhcgpwb3la4e7cop7jp4/R-Viu-S-ch-Hay-Cho-B.png?rlkey=kjadg24y9wbxmc9ysk40ntsgy&st=ywng6i0q&raw=1'
  },
 'I Can Read HN': {
    url: 'https://www.facebook.com/icanread.edu.hanoi/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/r9xbk1jqvhbky6vahzx1i/I-Can-Read-HN.jpg?rlkey=vxaif541ldfeiekld1yhh4pbh&st=73zaddfm&raw=1'
  },
  'Trí Đức Education': {
    url: 'https://www.facebook.com/profile.php?id=61570498768064&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/40e3hp0u7j5dldkqjy1tw/Tr-c-Education.jpg?rlkey=onmmqahhhyst4sckkp9b8ql4f&st=uk01btzd&raw=1'
  },
 'Zenbooks': {
    url: 'https://www.facebook.com/zenbooks.vn/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/9a8m9c5nfto8mk64ndo29/Zenbooks.jpg?rlkey=erwd3q6b08zjei324j4nnpini&st=4udsqiyx&raw=1'
  },
 'Fims.org.pk': {
    url: 'https://p44.fims.org.pk/archives/category/kids-books/',
    thumbnail: 'https://www.dropbox.com/scl/fi/repdulntc6hq04e69wrrh/Fims.org.tk.webp?rlkey=07spepfyzmx3d08uj7ekd5a3m&st=g20zicr0&raw=1'
  },
 'Artbook (Sáng Tạo)': {
    url: 'https://www.facebook.com/Artbookvn/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/leem6eu0sxezlboytvnxz/Artbook.jpg?rlkey=ug9fj4vbdt215hjbova1dbuqo&st=63th0fs4&raw=1'
  },
 'Picassia': {
    url: 'https://www.facebook.com/picassia.vn/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/p30tgobtk5f7a80tkdt00/Picassia.jpg?rlkey=d6tvogdw9gzkrdvei7g025626&st=qlmzvhrf&raw=1'
  },
 'Lanvu Gallery': {
    url: 'https://www.facebook.com/lanvugallery123/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/pdshpcz6gny2b95kncw87/Lanvu-Gallery.jpg?rlkey=alqwyrujv1tjkng5sxt1ypldq&st=dr4k97eh&raw=1'
  },
 'Kids Story (Đồ Chơi)': {
    url: 'https://www.facebook.com/profile.php?id=61583464679809',
    thumbnail: 'https://www.dropbox.com/scl/fi/j5nkiy6o1sogpi19zt9xf/Kids-Story.png?rlkey=nhupswcggk5tz96qani55bp0m&st=29880fh9&raw=1'
  },
 'Mẹ & Bé Chính Hãng': {
    url: 'https://www.facebook.com/MeBeChinhHang01',
    thumbnail: 'https://www.dropbox.com/scl/fi/wil45vryzvik4opvdemog/M-B-Ch-nh-H-ng.jpg?rlkey=j0qhey9dbi60pdw5c6k5l8mbn&st=d8ixumvy&raw=1'
  },
 'DunoKids - Đồ chơi cho bé': {
    url: 'https://www.facebook.com/profile.php?id=61591636784094&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/znhi5r917gfgsvgxhqkil/DunoKids-ch-i-th-ng-minh-cho-b.jpg?rlkey=hnqiafbm7k7rq43kokh4t92o0&st=ofk2qhwo&raw=1'
  },
 'Máy Tính Bảng Thông Minh': {
    url: 'https://www.facebook.com/profile.php?id=61563897182619&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/xv2qtjegvmlpv0cb7wleh/Winny-M-y-T-nh-B-ng-Th-ng-Minh.jpg?rlkey=2lqft2ibyoq7fif6sgmnwo41v&st=t6iz3wxm&raw=1'
  },
 'Winny - Thế Giới Mẹ Và Bé': {
    url: 'https://www.facebook.com/profile.php?id=61564147461946&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/xcrjxnrbfpvonzvbu0685/Winny-Th-Gi-i-M-V-B.png?rlkey=sswsa3uqamgk2c3tlma16si7v&st=h62i8pba&raw=1'
  },
 'Bàn học thông minh BSUC': {
    url: 'https://www.facebook.com/BSUCDOSON/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/zv8jdhz16byll3c882i3v/B-n-h-c-th-ng-minh-BSUC-H-i-Ph-ng.gif?rlkey=kuiqsw88unx1lxx711hwvetv8&st=fkbqj4nq&raw=1'
  },
 'Học liệu mẹ Tiền - Phương Okuda': {
    url: 'https://www.facebook.com/PhuongOkuda/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/gjo4dolzvcrirlp2wimbk/H-c-li-u-m-Ti-n-Ph-ng-Okuda.gif?rlkey=w9w6jqw2znas1ea4p2h9vv5d3&st=eee7c8gz&raw=1'
  },
 'Ba bà cháu nhà Bo': {
    url: 'https://www.facebook.com/profile.php?id=61587013716220',
    thumbnail: 'https://www.dropbox.com/scl/fi/1x1yskuritiwypwqisckk/Ba-b-ch-u-nh-Bo.gif?rlkey=ovj6b9rpapdl7jz3sglb3rn19&st=f275i4wn&raw=1'
  },
 'Bé Toàn Diện (Facebook)': {
    url: 'https://www.facebook.com/profile.php?id=100093335229764',
    thumbnail: 'https://www.dropbox.com/scl/fi/i50yl83ye06eox4cqb7fp/B-To-n-Di-n-Facebook.png?rlkey=ikyd9oq1zludhrlv76k0kw71v&st=nglyahtr&raw=1'
  },
 'Bé toàn diện (Web)': {
    url: 'https://betoandien.com/eduapp/',
    thumbnail: 'https://www.dropbox.com/scl/fi/9t62t7m2k1nr0yhclb4de/B-to-n-di-n-Web.gif?rlkey=hvxhot89jblim7lo9mr4ufq42&st=4pr9cd4y&raw=1'
  },
 'American Study (Du học Mỹ)': {
    url: 'https://www.facebook.com/americanstudy.vietnam',
    thumbnail: 'https://www.dropbox.com/scl/fi/z5p412vcbizdsd3peovxy/American-Study-Du-h-c-M.avif?rlkey=1kuah55kiqqyzm4ma2yilx7nz&st=10mguy4n&raw=1'
  },
 'Việt Nam hiếu học': {
    url: 'https://vietnamhieuhoc.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/jp3bupzb6rhvy3c611f6i/Vi-t-Nam-hi-u-h-c.jpg?rlkey=wkcjo016n0dt9wba2xy9qmvxl&st=0d2u9as2&raw=1'
  },
  // thêm các mục khác nếu cần
};
