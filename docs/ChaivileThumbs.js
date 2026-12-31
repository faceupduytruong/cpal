const customThumbnails = {
  'Code': 'https://www.dropbox.com/scl/fi/o9yii9k5qbfcuvu7kg3ne/Chinese-Language.jpg?rlkey=77s9qqwz9m29d8yzbsdg0pnb1&st=uy6ilei0&raw=1',
  'Word': 'https://www.dropbox.com/scl/fi/yoo7azv4awmqnv9amomnu/Chinese-Language-Word.webp?rlkey=az3yp1j6gjc3gc71xjmnnvi3l&st=ihpw0ddo&raw=1',
  // thêm các mục khác nếu cần
};

// Danh sách thư mục và số lượng ảnh trong mỗi thư mục
const folders = {
  'Code': ['talkin_image_1753443307198.jpg', 'talkin_image_1753443308595.jpg', 'talkin_image_1753443310857.jpg', 'talkin_image_1753443313432.jpg'],
  'Word': ['talkin_image_1758770495797.jpg'],
  // thêm các mục khác nếu cần
};

const folderLinks = {
  'Sách Lịch Sử': {
    url: 'https://lighthearted-mediafire-ebook-d0d92e.netlify.app/History/index.htm',
    thumbnail: 'https://www.dropbox.com/scl/fi/ybgtg02gxchlop3d1rand/S-ch-L-ch-S.jpg?rlkey=4r9nh42kl2dlcbken1b01th5u&st=2ewx2xp4&raw=1'
  },
  'Google Translate': {
    url: 'https://translate.google.com.vn/?lfhs=2&sl=en&tl=vi&op=translate',
    thumbnail: 'https://www.dropbox.com/scl/fi/ghr6z9a8jq4v62ir7e9yo/Google-Translate.webp?rlkey=akonaabgl62h1tcovkfduh9ie&st=fd0zik9q&raw=1'
  },
  '5 phút mỗi ngày': {
    url: 'https://www.facebook.com/profile.php?id=61590322652352&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/82mi4lctjgjut6dkrsjwj/5-ph-t-m-i-ng-y.png?rlkey=nmbq90pkdovzjxgbe3k1ehwdb&st=gji6jgta&raw=1'
  },
  'Tiểu Bảo': {
    url: 'https://www.facebook.com/profile.php?id=61591222604133&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/s66rlw7j7r34aojs7tdh4/Ti-u-B-o.png?rlkey=5wyh8gqvxmqbb6qog54rkrtjy&st=nj3s2s2w&raw=1'
  },
  'Tiếng Trung Cùng Bé': {
    url: 'https://www.facebook.com/profile.php?id=61592723755158&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/0jcrwtzvmzoab7l91hnqj/Ti-ng-Trung-C-ng-B.jpg?rlkey=n4gi1dmq6uvlxjdsjcnmxdbug&st=eiaou97l&raw=1'
  },
  'Học Tiếng Trung cùng Bé': {
    url: 'https://www.facebook.com/profile.php?id=61587670097125&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/bc48m7hpxbbn7h0euqkas/H-c-Ti-ng-Trung-c-ng-B.jpg?rlkey=kl677iah18v0ksepliw1gxmfb&st=h69imwld&raw=1'
  },
  'Học Tiếng Trung Cùng Nhà Bé 2D': {
    url: 'https://www.facebook.com/hoctiengtrung2d',
    thumbnail: 'https://www.dropbox.com/scl/fi/57eada9huu79feasl6lzo/H-c-Ti-ng-Trung-C-ng-Nh-B-2D.png?rlkey=ezychj3zykqja956dl5u02gt1&st=bs2kq1w9&raw=1'
  },
  'Tiếng Trung Cấp Tốc': {
    url: 'https://www.facebook.com/profile.php?id=61591229341822&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/agbteeha5c6giuk1wnqkr/Ti-ng-Trung-C-p-T-c.jpg?rlkey=b2flmp95j2wc8mfnoiozh3mql&st=0aiqifb5&raw=1'
  },
  'Tiếng Trung Ánh Dương': {
    url: 'https://www.facebook.com/tiengtrunganhduong',
    thumbnail: 'https://www.dropbox.com/scl/fi/fkbumtqk0h0f6u471ojyh/Ti-ng-Trung-nh-D-ng.jpg?rlkey=rv06r0k3ls36kwmbxdfo5h7e3&st=49p92ydv&raw=1'
  },
  'ISC - Tiếng Trung Ứng Dụng': {
    url: 'https://www.facebook.com/profile.php?id=61574824210657',
    thumbnail: 'https://www.dropbox.com/scl/fi/8s13a4xd7t429heyv7vuv/ISC-Ti-ng-Trung-ng-D-ng.jpg?rlkey=tyqf199hnkfxg6mq077jngs2w&st=ciwhuz55&raw=1'
  },
  'Tiếng Trung thú vị': {
    url: 'https://www.facebook.com/profile.php?id=100063744480387&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/h9ac0gv8mb0wuc8a5y1wn/Ti-ng-Trung-th-v.jpg?rlkey=g1ga5cvmntzor0mhxr195s33y&st=qnk34zqe&raw=1'
  },
  'Nhung nói tiếng Trung': {
    url: 'https://www.facebook.com/nhungnoitiengtrung/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/4ys8aqwtmrbu8r4fypfa5/Nhung-n-i-ti-ng-Trung.jpg?rlkey=oi3645ifiynyflhm1aukkvmb7&st=7lnnfvuw&raw=1'
  },
  'Thảo nói tiếng zhong': {
    url: 'https://www.facebook.com/Thaotq85/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/c484vssn2xornjas9d4bh/Th-o-n-i-ti-ng-zhong.png?rlkey=uwdua670vos183yx3pmknwbp6&st=y73ac6ao&raw=1'
  },
  'Zane Yang': {
    url: 'https://www.facebook.com/profile.php?id=100082233734551&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/3rhmut7v0b3pfg3oz03wz/Zane-Yang.jpg?rlkey=51agse73jurv6g8p47yyj06xj&st=zrqauedo&raw=1'
  },
  'Rougai Chinese Education': {
    url: 'https://www.facebook.com/rougaichinese',
    thumbnail: 'https://www.dropbox.com/scl/fi/t3hm8mo846r0mbwr0lg8e/Rougai-Chinese-Education.jpg?rlkey=4f26m8wg8y8u1bvx1ert9avvb&st=labt29vb&raw=1'
  },
  'Tự học tiếng Trung': {
    url: 'https://www.facebook.com/tuhoctiengtrungcaptoc/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/4czup6mjv5zcg9sv8mm6q/T-h-c-ti-ng-Trung.jpg?rlkey=5f1ungkhqcmyf72ajf21ftf70&st=prvo1nr1&raw=1'
  },
  'Trung Tâm Hoa Ngữ Hoa Lạc': {
    url: 'https://www.facebook.com/hoalac.edu.vn/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/ppna05jcpmsc99jk0qsqi/Trung-T-m-Hoa-Ng-Hoa-L-c.jpg?rlkey=xpzflurizq6c3lusgniw19tyw&st=icy3tk46&raw=1'
  },
  'Tiếng Trung Long Vũ': {
    url: 'https://www.facebook.com/profile.php?id=61579962517312&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/d1cdrvlt1ndq49h978s96/Ti-ng-Trung-Long-V.png?rlkey=74fttctvfy8woe4h6934yg3ks&st=i0j5f7er&raw=1'
  },
  'Tiếng Trung Kim Oanh': {
    url: 'https://www.facebook.com/tiengtrungkimoanh/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/zyxl2rof4933uvk5w1ae1/Ti-ng-Trung-Kim-Oanh.png?rlkey=pu8n4eo6wb6tsm31b1fl5t5mm&st=chuvhw2u&raw=1'
  },
  'Tiếng Trung Giao Tiếp - Molii FM': {
    url: 'https://www.facebook.com/HocTiengTrungCungCoMolii/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/9e4e60d16bt85uhsyr1q5/Ti-ng-Trung-Molii-FM-Ti-ng-Trung-Giao-Ti-p.png?rlkey=zajond9b9fqld1tkfp610ojb8&st=7emafd73&raw=1'
  },
  'Học Tiếng Trung Quốc Mỗi Ngày': {
    url: 'https://www.facebook.com/profile.php?id=61563355705752&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/p57rkvpnpd8rwjiqtaghe/H-c-Ti-ng-Trung-M-i-Ng-y.jpg?rlkey=hlr73i8r08bf98md6a0qnkqgq&st=dp3ave3f&raw=1'
  },
  'Học Tiếng Trung Cùng MCBooks': {
    url: 'https://www.facebook.com/mcbookshoctiengtrung/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/9jv5cjfypc10ya3mfkxtt/H-c-Ti-ng-Trung-C-ng-MCBooks.jpg?rlkey=gm30t4uyfyoqc4lmov27yj6j7&st=is4md033&raw=1'
  },
  'ChineseRd - Trực Tuyến Tại Nhà': {
    url: 'https://www.facebook.com/TiengTrungGiaoTiepTrucTuyen/photos/',
    thumbnail: 'https://www.dropbox.com/scl/fi/8xqorca93zn4wclbys21b/ChineseRd-Ti-ng-Trung-Tr-c-Tuy-n-T-i-Nh.jpg?rlkey=uxwcyp5ycqnk2knwp6wctuv0l&st=dtd233la&raw=1'
  },
  'Tiếng Trung CTI HSK TP.HCM': {
    url: 'https://www.facebook.com/ctihsktphcm/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/0cnzzcnty6c24db47csb4/Ti-ng-Trung-CTI-HSK-TP.HCM.jpg?rlkey=mum5uta7bamxz9zksflpy0ese&st=54ezx2ch&raw=1'
  },
  'Learn Chinese': {
    url: 'https://www.facebook.com/crilearnchinese/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/q6k9vrbj14hj6jhaa3ndy/Learn-Chinese.jpg?rlkey=2yx24sgs4d1clw72ecbmfdb9y&st=hf0p0f4u&raw=1'
  },
  'Tiếng Trung Chao Hanyu': {
    url: 'https://www.facebook.com/loptiengtrungchaohanyu/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/98tswgzyznnvqubrpgsn0/Ti-ng-Trung-Chao-Hanyu.jpg?rlkey=mel37iyumlk8ruzf6aw5p0a6e&st=8kcvx9zw&raw=1'
  },
  'Hoa Ngữ Đắc Nhân': {
    url: 'https://www.facebook.com/dacnhanhoangu/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/nkro54xhp7zr9gbuxm705/Hoa-Ng-c-Nh-n.webp?rlkey=je35ivpdg6rw223zey9yng1g6&st=vm5xvy39&raw=1'
  },
  'Hoa Ngữ NiHao Xin Chào': {
    url: 'https://www.facebook.com/tiengtrungxinchaovn/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/umwk4y6pqwnvfmt2stvqb/Ti-ng-Trung-Xin-Ch-o-Hoa-Ng-NiHao.jpg?rlkey=4mw24y8d6gh1ihi59qehvltza&st=8h29dp1q&raw=1'
  },
  'Mcbooksvn (Học Tiếng Trung)': {
    url: 'https://www.facebook.com/mcbooksvn/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/uy5gswlcrq8gfpdwjwuzz/Mcbooksvn.jpg?rlkey=5094eeqsf5jaw4y3szlwz88wn&st=xfhlfajj&raw=1'
  },
  'Yixin - Tư duy phản xạ': {
    url: 'https://www.facebook.com/tiengtrungyixin/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/fciq8nvhpckw53kcpvs31/Ti-ng-Trung-Yixin-T-duy-ph-n-x.png?rlkey=t07c1rjerx78fjsean8b3eb3v&st=io0qzgpk&raw=1'
  },
  'Mandarin Learning Lab': {
    url: 'https://www.facebook.com/NiHaoMaVietnam/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/981695tjqa3dpfk9rggxf/Ni-Hao-Ma-Mandarin-Learning-Lab-Vietnam.jpg?rlkey=iuwcpggxqu57gyk96el6e9ek3&st=ki0sr564&raw=1'
  },
  'Tiếng Trung SHZ TP.HCM': {
    url: 'https://www.facebook.com/tiengtrungshztphcm/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/ypkf7lbpuyrxnh1vm3xyz/Ti-ng-Trung-SHZ-TP.HCM.png?rlkey=jzpza4y1dprkzzqzttl5ebl33&st=jai253l5&raw=1'
  },
  'Tiếng Trung Ni Hao': {
    url: 'https://www.facebook.com/tiengtrungnghenoinihao/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/lcrw3nq9a5iwp45kgfpv9/Ti-ng-Trung-Ni-Hao.jpg?rlkey=jmkruh1bz9nwk1lcabl6ys5i4&st=o4nrr3jm&raw=1'
  },
  'Chiết Tự Chữ Hán': {
    url: 'https://www.facebook.com/NhoHanTu/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/705b71kcuux49jeymc8uv/Nh-H-n-T-Th-ng-Qua-Chi-t-T-Ch-H-n.jpg?rlkey=1b1kow72uwv211py52ceavxz3&st=4p228lot&raw=1'
  },
  'Tiếng Trung 21 Ngày (396K)': {
    url: 'https://www.facebook.com/tiengtrung21ngay/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/nqvldquwbpzmm0h8xadd8/Ti-ng-Trung-21-Ng-y-396K.avif?rlkey=jgkguna634ph0czleqsr6w8nb&st=abplrhhi&raw=1'
  },
  'Tiếng Trung 21 Ngày (464K)': {
    url: 'https://www.facebook.com/tiengtrung21ngay1/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/kxscr65uknmtd4zp6xzq0/Ti-ng-Trung-21-Ng-y-464K.png?rlkey=87e80hjyqqihxbmsa1tju6ght&st=utu296t9&raw=1'
  },
  'Tiếng Trung 30 Ngày': {
    url: 'https://www.facebook.com/profile.php?id=61583718543870&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/plakuh5ech632pa2rh567/Ti-ng-Trung-30-Ng-y.jpg?rlkey=6iy4arpwhvh31sfexg8ztejic&st=b36zx7hm&raw=1'
  },
  'Tiếng Trung You Can - Quận 6': {
    url: 'https://www.facebook.com/trungtamtiengtrungquan6/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/v35q408zpp6yq3v72bdg9/Ti-ng-Trung-You-Can-Qu-n-6.png?rlkey=lpxodd08jatqyhu2f9nziwlcq&st=whqw7r7a&raw=1'
  },
  'Tiếng Trung Tâm Tâm': {
    url: 'https://www.facebook.com/tiengtrungtamtamxx/photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/di9arkgg0euuu95qqf0kh/Ti-ng-Trung-T-m-T-m.png?rlkey=jabo8f5mbkpie2ynxpg6j8jor&st=nr2rs1g3&raw=1'
  },
  'Vũ Chinese': {
    url: 'https://www.facebook.com/vuchinese1990/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/ypo0mvnx17hhiggo1stko/V-Chinese.jpeg?rlkey=9cqzi769ardr68tqs06w4umil&st=rwr6wde0&raw=1'
  },
  'Nhung học tiếng Trung': {
    url: 'https://www.facebook.com/profile.php?id=61559953618926&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/xyeneuzo525dyzh30zguj/Nhung-h-c-ti-ng-Trung.webp?rlkey=7me5dis4eckkj5uw1s5tnozar&st=0ujncdic&raw=1'
  },
  'Mỗi ngày vài câu tiếng Trung': {
    url: 'https://www.facebook.com/nh.hu1990/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/gxuyuwcfzzuiissirj33h/M-i-Ng-y-V-i-C-u-Ti-ng-Trung.jpg?rlkey=tpwavewf9npp28alrec0ny8gf&st=7s6y55bx&raw=1'
  },
  'Vương Tuấn Chinese': {
    url: 'https://www.facebook.com/lai.wong.chun.2025/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/36qkntbxiwi0k50xr6qv2/V-ng-Tu-n-Chinese.jpg?rlkey=qun4hd62psb3ogjo3wg4krkky&st=f6rrake5&raw=1'
  },
  'Tiếng Trung theo chủ đề': {
    url: 'https://www.facebook.com/profile.php?id=61576422743593&sk=photos',
    thumbnail: 'https://www.dropbox.com/scl/fi/xwb4slcy1mg2bzl53s3v6/Ti-ng-Trung-theo-ch.png?rlkey=81kufzyispoonchobdipiajco&st=fpciubns&raw=1'
  },
  'Tiếng Trung - XinLaoshi': {
    url: 'https://www.facebook.com/profile.php?id=61590907081326&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/fm7ril9w6eqzwpmbso14s/XinLaoshi-Ti-ng-Trung-n-Gi-n-cho-ng-i-Vi-t.jpg?rlkey=fnubzq65p5r2i1lgva1m6p8uf&st=waz5v3p1&raw=1'
  },
  'CAS Chinese - tiếng Trung quận 7': {
    url: 'https://www.facebook.com/caschinese',
    thumbnail: 'https://www.dropbox.com/scl/fi/0j5bjd6t1fvl3kd49mj8i/CAS-Chinese-ti-ng-Trung-qu-n-7.jpg?rlkey=b16tk3qbkp8512lzhrkc3phh3&st=fszyu9vp&raw=1'
  },
  'Tiếng Trung Minh Việt': {
    url: 'https://www.facebook.com/tiengtrungminhviet/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/ysq6g60b8wgp5fz8knm4c/Ti-ng-Trung-Minh-Vi-t.png?rlkey=30ljsbp89gzd5tix0gwt8wjty&st=ecmc5d73&raw=1'
  },
  'Học Tiếng Trung Miễn Phí': {
    url: 'https://www.facebook.com/groups/358562858431257/media',
    thumbnail: 'https://www.dropbox.com/scl/fi/h8a65yqoattlk6h804aow/H-c-Ti-ng-Trung-Mi-n-Ph.jpg?rlkey=h8qn2qandoq1nvyfhz0ytamfo&st=3kzofd3f&raw=1'
  },
  'Học tiếng Trung cùng Shanzhu': {
    url: 'https://www.facebook.com/profile.php?id=61592413448744',
    thumbnail: 'https://www.dropbox.com/scl/fi/vpd9uhwi16braox5v56lo/H-c-ti-ng-Trung-c-ng-Shanzhu.jpg?rlkey=ra0oi0b0pe0fyptwva326jigq&st=zv075jmc&raw=1'
  },
  'Hán Ngữ Yuzhou': {
    url: 'https://www.facebook.com/hannguYuZhou/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/ygcmbwp06yl1rlslbvtat/H-n-Ng-Yuzhou.png?rlkey=inq7pfk2d56rdywtsoglyk1zz&st=5z4vqc9n&raw=1'
  },
  'Tiếng Trung SongSong-松松课': {
    url: 'https://www.facebook.com/profile.php?id=61593061277244',
    thumbnail: 'https://www.dropbox.com/scl/fi/oyfx30q9ha9skf5m9g0vc/Ti-ng-Trung-SongSong.png?rlkey=s8rica85vjc5jeiuijjozhgon&st=6jm4lv7c&raw=1'
  },
  'Tiếng Trung Cho Người Đi Làm': {
    url: 'https://www.facebook.com/profile.php?id=61578690981785&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/liegdnm0el1c82wbsi8v8/Ti-ng-Trung-Cho-Ng-i-i-L-m.jpg?rlkey=djg3wipfxlaw3r46quyk5d63o&st=whdt79cv&raw=1'
  },
  'Hán ngữ Hóng Yīn': {
    url: 'https://www.facebook.com/profile.php?id=61574291655914',
    thumbnail: 'https://www.dropbox.com/scl/fi/772m350j9fck0lx66p1rc/H-n-ng-H-ng-Y-n.png?rlkey=q2rr4i9mhyx36g7ntjqbnx8ur&st=u63336sj&raw=1'
  },
  'Tiếng Trung Toki': {
    url: 'https://www.facebook.com/tiengtrungtoki/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/ppnwa47o8zd69hegknebd/Ti-ng-Trung-Toki.jpg?rlkey=jj8nmlep81hxa5fosj3f0p5j6&st=s7ucwe7d&raw=1'
  },
  'Tiếng Trung Hán Tinh': {
    url: 'https://www.facebook.com/profile.php?id=61580813669542&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/uke1j5w8gb3z5f0vcta1r/Ti-ng-Trung-H-n-Tinh.jpg?rlkey=ilvwwouu8ipi8nspqnsbdzo1e&st=idmss9sx&raw=1'
  },
  'Hsk tiếng Trung': {
    url: 'https://www.facebook.com/profile.php?id=61593050194921&sk=reels_tab',
    thumbnail: 'https://www.dropbox.com/scl/fi/jn6z26aqgvt9gktby1nwn/Hsk-ti-ng-trung.jpg?rlkey=zzx3ltltoai7lzzusm6wnoasy&st=botlcdth&raw=1'
  },
  'Tiếng Trung Hà Thanh': {
    url: 'https://www.facebook.com/hoctiengtrungmoingay68/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/2py7xoz1e6z6sgprv769o/Ti-ng-Trung-H-Thanh.png?rlkey=dp7pj8radutbflg8yyfmxzdfb&st=sx1o27oy&raw=1'
  },
  'Tiếng Trung Thượng Hải': {
    url: 'https://tiengtrungthuonghai.vn/tuhoc_mucluc/tu-vung-tieng-trung/',
    thumbnail: 'https://www.dropbox.com/scl/fi/hv2f1fcjajyqf2jnsmq78/Ti-ng-Trung-Th-ng-H-i.jpg?rlkey=tfhcb730924cvhrnylgq9v296&st=s6qpsvcu&raw=1'
  },
  'HuaMei Chinese (Web)': {
    url: 'https://hoctrung.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/synrju7gms9nic1ro1ow2/Hoctrung.com.webp?rlkey=apychhnvo3pu6r1629nvam0z5&st=2rgb6ai6&raw=1'
  },
  'HuaMei Chinese (Facebook)': {
    url: 'https://www.facebook.com/profile.php?id=61592109802092',
    thumbnail: 'https://www.dropbox.com/scl/fi/0ahewjq5nc40qeci4id25/HuaMei-Chinese.jpg?rlkey=5dx6m21cn21qif7y0wurylmod&st=wozn6ge6&raw=1'
  },
  'Hack Não 3000 Chữ Hán': {
    url: 'https://www.facebook.com/hacknao3000chuhan/reels/',
    thumbnail: 'https://www.dropbox.com/scl/fi/a6yh7vm9dg9ykcc0owc1i/Hack-N-o-3000-Ch-H-n.jpg?rlkey=hg9p24nxribgona365cqtl5yj&st=ptdf6so5&raw=1'
  },
  'Mê Tiếng Trung': {
    url: 'https://www.facebook.com/Metiengtrung212',
    thumbnail: 'https://www.dropbox.com/scl/fi/73123ll1ic6gznexly53m/M-Ti-ng-Trung.jpg?rlkey=5mggv449znpcer2u1io9t03nu&st=67qrdiv3&raw=1'
  },
  'Diamondhsk - Luyện thi HSK 3.0': {
    url: 'https://www.facebook.com/profile.php?id=61596681609420',
    thumbnail: 'https://www.dropbox.com/scl/fi/w4mj6s7wde7h0zp1cvuwv/Diamondhsk-Luy-n-thi-HSK-3.0.png?rlkey=g3hsn7vh31neqa84kae8k25s5&st=5za7wjzq&raw=1'
  },
  'Tâm HSK (Web)': {
    url: 'https://hsk.kassertam.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/aufzlexpaksts4bn7c7xv/T-m-HSK-Web.jpg?rlkey=gc0xjcou53hptugc8v56hczqx&st=bxn7iezb&raw=1'
  },
  'Yêu tiếng Trung Prepedu (Web)': {
    url: 'https://trungtiengyeu.prepedu.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/y9az3t6i32ariennvnt67/Y-u-ti-ng-Trung-Prepedu-Web.jpg?rlkey=lrnl1xhfbwhdj0yaz37bvrxxq&st=eg7jfh1z&raw=1'
  },
  'Yuenanren (Web)': {
    url: 'https://yuenanren.com/home',
    thumbnail: 'https://www.dropbox.com/scl/fi/owt6doao6zzb2rv3zc38f/Yuenanren.jpg?rlkey=mudkshd3ubngdodw4l4k5lgyk&st=xm1pdr8w&raw=1'
  },
  'Hanbeego (Web)': {
    url: 'https://hanbeego.com/video/f-THLbSEZ4Y',
    thumbnail: 'https://www.dropbox.com/scl/fi/2d2ha1lat6ws7id0tiksr/Hanbeego-Web.avif?rlkey=fbdfjodyzgcr97zw01qw4pcky&st=egk5ysi5&raw=1'
  },
  'Dragontest AI (Web)': {
    url: 'https://dragontest.ai/home',
    thumbnail: 'https://www.dropbox.com/scl/fi/a56abjdme1j4rsntamgf0/Dragontest-AI-Web.jpg?rlkey=n12p8ckeihy1fb68yau72jg6o&st=s6ei8el3&raw=1'
  },
  'Phố Tàu Làm Giàu (Web)': {
    url: 'https://photaulamgiau.prepedu.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/ba7mctbrh6slwpwz0ekil/Ph-T-u-L-m-Gi-u-Web.png?rlkey=j9h5dtbokqc8zb24op18wif7v&st=0kp4qbn6&raw=1'
  },
  'Mandarintemple (Web)': {
    url: 'https://mandarintemple.com/learn',
    thumbnail: 'https://www.dropbox.com/scl/fi/pl3w17vawo7st4wbcj2o6/Mandarintemple-Web.jpg?rlkey=t5gj3hcelcquwadhg8kqp9obv&st=8wno3nck&raw=1'
  },
  'Vocapy (Tiếng Trung-Nhật-Hàn)': {
    url: 'https://vocapy.com/home',
    thumbnail: 'https://www.dropbox.com/scl/fi/qw1lg41dtaeoxdqb8iwnq/Vocapy.com.png?rlkey=nlfd9bz67obq259qg7nyekkdq&st=lqa50ual&raw=1'
  },
  'Wovia.net (Web)': {
    url: 'https://wovia.net/',
    thumbnail: 'https://www.dropbox.com/scl/fi/3kyzxkwagskzkevzbcqzn/Wovia.net-Web.jpg?rlkey=l6u5hk69gr7gt934yi39do6no&st=k3xp17yc&raw=1'
  },
  'Du Hoa Ký (Web)': {
    url: 'https://duhoaky.itiengtrung.com/play',
    thumbnail: 'https://www.dropbox.com/scl/fi/s4gagxm8osicns9svm386/Du-Hoa-K-Web.jpg?rlkey=lko25joot4cjnn2wnqxzle7m3&st=em563ugm&raw=1'
  },
  'Cô Tuyết Tiếng Trung (Web)': {
    url: 'https://cotuyet.itiengtrung.com/',
    thumbnail: 'https://www.dropbox.com/scl/fi/yry2zqi5urq01xx76xqjn/C-Tuy-t-Ti-ng-Trung-Web.webp?rlkey=kkehs2tv3zexfdcqbu5f5cf2l&st=z1jyn2x9&raw=1'
  },
  'Cô Tuyết 映雪老师 (Facebook)': {
    url: 'https://www.facebook.com/profile.php?id=61596256052670',
    thumbnail: 'https://www.dropbox.com/scl/fi/nhbuoyrz1ybewzpmzu1mx/C-Tuy-t-Facebook.jpg?rlkey=1hojn9gj6ce5lvory5k6w3j5j&st=jlxa71n1&raw=1'
  },
  // thêm các mục khác nếu cần
};
