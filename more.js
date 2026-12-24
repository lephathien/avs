// Các bài học lấy từ giáo án Sheet 1 (IC3 Spark GS6 Level 1): Bài 1 → 13 và Bài 18 → 27
(function(){
const S=(p,list)=>list.map(x=>typeof x==='number'?{s:p+'-'+x}:Object.assign({},x,{s:p+'-'+x.n}));
const C=['linear-gradient(135deg,#ff9a5b,#ff5f8b)','linear-gradient(135deg,#5bc0ff,#6a7bff)','linear-gradient(135deg,#3ccf91,#1fa2a8)','linear-gradient(135deg,#ffc93c,#ff8a3c)','linear-gradient(135deg,#b06bff,#ff6bd5)','linear-gradient(135deg,#38c8e8,#3aa0ff)'];
const L=[];const SAY={};
function add(o,say){o.color=o.color||C[L.length%C.length];L.push(o);SAY[o.id]=say}

/* ===== BÀI 1-2: PHẦN CỨNG ===== */
add({id:'b01',o:1,n:'Bài 1–2',title:'Phần cứng máy tính',sub:'Phần cứng, thiết bị nhập, xuất, kết nối và thiết bị tích hợp',icon:'🖥️',
slides:S('01',[{n:1,q:1},{n:2,q:1},{n:3,w:12},{n:4,w:12},{n:5,w:12},6,7,{n:8,w:12},{n:9,w:12},10,11]),
quiz:[
 {t:'one',q:'Phần cứng (Hardware) là gì?',o:['Thiết bị em có thể cầm, nắm và nhìn thấy','Chương trình chạy trên máy tính','Trang Web trên Internet','Mật khẩu của em'],a:0},
 {t:'one',q:'Loại phần cứng nào gửi dữ liệu VÀO máy tính?',o:['Thiết bị xuất (Output)','Thiết bị nhập (Input)','Lưu trữ (Storage)','Màn hình (Monitor)'],a:1},
 {t:'multi',q:'Đâu là thiết bị NHẬP? (chọn 2)',o:['Bàn phím (Keyboard)','Loa (Speaker)','Chuột (Mouse)','Máy in (Printer)'],a:[0,2]},
 {t:'multi',q:'Đâu là thiết bị XUẤT? (chọn 2)',o:['Màn hình (Monitor)','Webcam','Máy in (Printer)','Microphone'],a:[0,2]},
 {t:'one',q:'Thiết bị nào có bàn di chuột (Touchpad) tích hợp để trỏ và nhấp?',o:['Laptop computer','Desktop computer','Tablet','Smartphone'],a:0},
 {t:'one',q:'Thiết bị nhập nào được tích hợp vào điện thoại thông minh?',o:['Màn hình cảm ứng (Touchscreen)','Bàn di chuột (Touchpad)','Tai nghe (Earbuds)','Bộ sạc pin (Charger)'],a:0},
 {t:'one',q:'Em cắm ổ đĩa Flash vào máy tính qua cổng nào?',o:['Cổng USB','Cổng HDMI','Cổng VGA','Cổng mạng'],a:0},
 {t:'one',q:'Cổng nào dùng để nối máy tính với màn hình, TV?',o:['Cổng HDMI','Cổng USB','Cổng mạng','Cổng sạc'],a:0},
 {t:'one',q:'Bộ tai nghe (Headset) tích hợp những gì?',o:['Loa và micro','Chuột và bàn phím','Màn hình và loa','Máy in và máy quét'],a:0},
 {t:'match',q:'Nối thiết bị với loại của nó.',p:[['Bàn phím','Thiết bị nhập'],['Loa','Thiết bị xuất'],['Cổng USB','Thiết bị kết nối']]},
 {t:'one',q:'Khi hỏi AI bằng giọng nói, em dùng thiết bị nhập nào?',o:['Micro','Loa','Máy in','Màn hình'],a:0}
]},[
 'Chào cả lớp! Cú Bông đây 🦉 Hôm nay mình làm quen với Phần cứng máy tính nha!',
 'Bài học có 5 phần nhỏ xinh: phần cứng, thiết bị nhập, xuất, kết nối và tích hợp. Đi thôi!',
 'Phần cứng là những thứ em cầm, nắm và nhìn thấy được: bàn phím, chuột, loa, màn hình… Em đếm thử có mấy món nào!',
 'Thiết bị nhập giúp em ĐƯA thông tin vào máy tính: bàn phím, chuột, webcam, micro, máy quét đó!',
 'Thiết bị xuất thì ĐƯA kết quả ra cho em: màn hình, máy in, loa, tai nghe. Dễ nhớ ghê!',
 'Muốn nối máy tính với màn hình hay TV, mình dùng cổng HDMI hoặc VGA nè!',
 'Nối mạng thì có 2 cách: cắm cáp mạng có dây, hoặc dùng Wifi không dây 📶',
 'Cổng USB siêu đa năng! Cắm máy in, ổ Flash, bàn phím, chuột… đều được hết!',
 'Nói chuyện với AI nè: em gõ hoặc nói để hỏi (nhập), AI trả lời trên màn hình hoặc qua loa (xuất)!',
 'Màn hình cảm ứng vừa xem vừa chạm được, vừa nhập vừa xuất luôn đó!',
 'Headset là tai nghe có gắn micro: nghe và nói cùng lúc. Giờ mình làm trắc nghiệm nha! 💪'
]);

/* ===== BÀI 3-4: PHẦN MỀM ===== */
add({id:'b03',o:3,n:'Bài 3–4',title:'Phần mềm máy tính',sub:'Phần mềm, các loại phần mềm, hệ điều hành',icon:'💿',
slides:S('03',[{n:1,q:1},{n:2,q:1},{n:3,w:12},{n:4,w:15},{n:5,w:12},6,{n:7,w:12},8]),
quiz:[
 {t:'one',q:'Phần mềm máy tính (Software) là gì?',o:['Chương trình do con người tạo ra để phục vụ công việc','Bàn phím và chuột','Dây cáp mạng','Màn hình cảm ứng'],a:0},
 {t:'one',q:'Phần mềm nào là phần mềm ứng dụng?',o:['iOS','Microsoft Word','Flash drive','Windows'],a:1},
 {t:'one',q:'Phần mềm nào là hệ điều hành?',o:['Google','Microsoft Windows','Apple iPad','Microsoft Word'],a:1},
 {t:'one',q:'Linux là loại phần mềm gì?',o:['Mã nguồn mở (Open Source)','Độc quyền (Proprietary)','Trò chơi','Trình duyệt Web'],a:0},
 {t:'one',q:'Microsoft Windows là loại phần mềm gì?',o:['Mã nguồn mở','Độc quyền (Proprietary)','Ứng dụng Web','Phần cứng'],a:1},
 {t:'one',q:'Phần mềm ứng dụng trên máy tính để bàn cần làm gì trước khi chạy?',o:['Phải được cài đặt trên máy tính','Phải kết nối Internet','Không cần gì cả','Phải in ra giấy'],a:0},
 {t:'multi',q:'Hệ điều hành nào dùng trên điện thoại? (chọn 2)',o:['Android','iOS','Microsoft Word','PowerPoint'],a:[0,1]},
 {t:'one',q:'Microsoft PowerPoint dùng để làm gì?',o:['Tạo bài trình chiếu','Xử lý văn bản','Tìm kiếm Internet','Chỉnh sửa ảnh'],a:0},
 {t:'match',q:'Nối thuật ngữ với nghĩa đúng.',p:[['App','Phiên bản nhẹ chạy trên điện thoại, máy tính bảng'],['Desktop Application','Phải cài đặt trên máy tính trước khi chạy'],['Application','Được thiết kế để thực hiện nhiều chức năng']]},
 {t:'multi',q:'Cách nào để THOÁT ứng dụng? (chọn 2)',o:['Nhấp nút X ở góc phải trên','Chuột phải trên Taskbar, chọn Close','Rút phích cắm màn hình'],a:[0,1]}
]},[
 'Xin chào! Hôm nay Bông dẫn em khám phá Phần mềm máy tính nè 💿',
 'Mình sẽ học: phần mềm là gì, các loại phần mềm và hệ điều hành. Sẵn sàng chưa?',
 'Phần mềm là chương trình con người tạo ra: Word để viết chữ, PowerPoint để trình chiếu, Chrome để lướt Web!',
 'Có phần mềm mã nguồn mở miễn phí như Linux, và phần mềm độc quyền như Windows, Office nha!',
 'Chương trình ứng dụng làm việc cụ thể như soạn thảo; ứng dụng Web thì chạy trên Internet đó!',
 'Nhìn nè: Word, Excel, PowerPoint, Photoshop… đều là chương trình ứng dụng trên máy tính!',
 'Hệ điều hành là "người quản lý": quản lý phần cứng và quản lý các tập tin trong máy.',
 'Máy tính có Windows, macOS, Linux; điện thoại có Android, iOS. Giờ làm bài thôi! 🎯'
]);

/* ===== BÀI 5-6: TẬP TIN VÀ THƯ MỤC ===== */
add({id:'b05',o:5,n:'Bài 5–6',title:'Tập tin và thư mục',sub:'Tên tập tin, các kiểu tập tin, thư mục và cây thư mục',icon:'📁',
slides:S('05',[{n:1,q:1},{n:2,q:1},{n:3,w:12},{n:4,w:15},5,6,7,8,9,{n:10,w:12},{n:11,w:15},12,{n:13,w:12},{n:14,w:12},{n:15,w:12},{n:16,w:12},{n:17,w:12}]),
quiz:[
 {t:'one',q:'Đâu là một tập tin (File)?',o:['Tài liệu chứa danh sách bài tập của em','Một thư mục ảnh','Buổi phát trực tiếp','Một liên kết trang Web'],a:0},
 {t:'one',q:'Trong tên "baitap.docx", phần mở rộng là gì?',o:['baitap','docx','dấu chấm','baitap.docx'],a:1},
 {t:'one',q:'Tên tập tin không được dài quá bao nhiêu kí tự?',o:['255','10','50','1000'],a:0},
 {t:'one',q:'Nên dùng chương trình nào để mở tập tin .pdf?',o:['Microsoft Access','Mozilla Firefox','Adobe Reader','Microsoft Word'],a:2},
 {t:'multi',q:'Tập tin nào là tập tin NÉN? (chọn 2)',o:['folder.rar','baitap.pptx','file.zip','archive.docx'],a:[0,2]},
 {t:'one',q:'Đổi phần mở rộng tập tin sai cách thì sao?',o:['Ứng dụng có thể không mở được tập tin nữa','Tập tin đẹp hơn','Máy tính chạy nhanh hơn','Không sao cả'],a:0},
 {t:'one',q:'Đuôi .mp3 là kiểu tập tin gì?',o:['Âm thanh','Video','Văn bản','Chương trình'],a:0},
 {t:'one',q:'Đuôi .mp4 là kiểu tập tin gì?',o:['Video','Âm thanh','Nén','Văn bản'],a:0},
 {t:'one',q:'Thư mục (Folder) dùng để làm gì?',o:['Chứa và sắp xếp các tập tin','Gõ chữ','Nghe nhạc','Kết nối Wifi'],a:0},
 {t:'one',q:'Thư mục trong đó không chứa gì gọi là gì?',o:['Thư mục rỗng','Thư mục gốc','Thư mục cha','Thư mục con'],a:0},
 {t:'one',q:'Phím tắt để đổi tên thư mục là gì?',o:['F2','F5','Enter','Esc'],a:0}
]},[
 'Hello! Bài này mình học về Tập tin và Thư mục nha 📁',
 'Hai phần thôi: Tập tin và Thư mục. Dễ ợt!',
 'Tập tin là sản phẩm em làm ra từ phần mềm, đặt tên rồi lưu vào máy. Nhớ đặt tên dễ tìm nha!',
 'Tên tập tin có 2 phần: tên và phần mở rộng, cách nhau bởi dấu chấm. Ví dụ baitap.docx! Không dùng kí tự \\ / : * ? " < > | nhé.',
 'Tập tin văn bản nè: .doc, .docx, .pdf, .rtf.',
 'Tập tin video: .mp4, .avi, .wmv, .mov 🎬',
 'Tập tin âm thanh: .mp3, .wav, .wma… nghe nhạc nè 🎵',
 'Tập tin nén .rar, .zip giúp giảm dung lượng lưu trữ đó!',
 'Tập tin chương trình: .exe, .com, .bat. Bấm vào là chạy!',
 'Thư mục giống cái ngăn kéo, chứa và sắp xếp tập tin. Biểu tượng thường màu vàng 📂',
 'Có thư mục gốc, thư mục cha, thư mục con và thư mục rỗng. Em nhìn sơ đồ nha!',
 'Các thư mục xếp theo dạng cây nên gọi là cây thư mục 🌳',
 'Xem nội dung thư mục: nhấp đúp, hoặc chọn rồi nhấn Enter!',
 'Tạo thư mục mới: chuột phải → New → Folder → đặt tên!',
 'Đổi tên: chuột phải chọn Rename, hoặc nhấn F2 nha!',
 'Xoá thư mục: chọn rồi nhấn Delete, hoặc chuột phải chọn Delete.',
 'Chọn nhiều: giữ Shift để chọn liền nhau, giữ Ctrl để chọn rời rạc. Làm bài nào! ✨'
]);

/* ===== BÀI 7: THIẾT BỊ DI ĐỘNG ===== */
add({id:'b07',o:7,n:'Bài 7',title:'Thiết bị di động',sub:'Thiết bị di động, cách sử dụng và sạc pin an toàn',icon:'📱',
slides:S('07',[{n:1,q:1},{n:2,q:1},{n:3,w:12},{n:4,w:12},{n:5,w:12}]),
quiz:[
 {t:'one',q:'Thiết bị nào là thiết bị di động?',o:['Smartphone','Máy in','Máy tính để bàn','Máy chiếu'],a:0},
 {t:'one',q:'Để phóng to ảnh trên điện thoại, em dùng mấy ngón tay?',o:['Ngón cái và ngón trỏ','Một ngón','Cả bàn tay','Không dùng tay'],a:0},
 {t:'one',q:'Cách an toàn nhất để sạc thiết bị di động?',o:['Đặt nơi an toàn, dùng cáp sạc đi kèm thiết bị','Đặt trên sàn, dùng cáp của máy khác','Phơi nắng ngoài trời khi sạc'],a:0},
 {t:'one',q:'Nơi tốt nhất để sạc điện thoại?',o:['Mặt phẳng, không có thức ăn, nước, nhiệt độ cao','Dưới chăn','Trên sàn với bộ sạc người lạ'],a:0},
 {t:'one',q:'An sạc điện thoại ban đêm. Đặt ở đâu là an toàn?',o:['Trên bàn làm việc','Dưới gối','Trên kệ phòng tắm','Trên sàn nhà'],a:0},
 {t:'one',q:'Pin quá nóng khi sạc thì em làm gì?',o:['Dừng sạc ngay','Sạc tiếp','Chơi game tiếp','Đắp chăn lên'],a:0},
 {t:'one',q:'Nên dùng pin và cục sạc loại nào?',o:['Chính hãng','Loại nào cũng được','Của người lạ','Bị hỏng dây'],a:0},
 {t:'one',q:'Sạc máy tính bảng hỏng trong giờ học, em nên làm gì?',o:['Báo cho giáo viên','Lấy sạc của bạn không xin phép','Bỏ học','Tháo pin ra'],a:0}
]},[
 'Chào em! Bài 7 nói về Thiết bị di động nè 📱',
 'Mình học: thiết bị di động, cách dùng và sạc pin an toàn nha!',
 'Thiết bị di động cầm tay được, có màn hình cảm ứng, máy ảnh, gọi điện, nhắn tin: smartphone, tablet, laptop!',
 'Chạm để mở ứng dụng, chạm giữ để di chuyển, hai ngón để phóng to thu nhỏ, gõ bàn phím ảo để nhập chữ!',
 'Sạc an toàn: pin nóng thì dừng, sạc nơi thoáng mát, dùng sạc chính hãng, hạn chế vừa sạc vừa dùng. Làm bài thôi! 🔋'
]);

/* ===== BÀI 8: MẠNG VÀ INTERNET ===== */
add({id:'b08',o:8,n:'Bài 8',title:'Mạng và Internet',sub:'Mạng là gì, Internet, kết nối máy tính và điện thoại với Internet',icon:'🌍',
slides:S('07',[{n:6,q:1},{n:7,q:1},{n:8,w:12},{n:9,w:12},10,11,{n:12,w:12},13]),
quiz:[
 {t:'one',q:'Mạng là gì?',o:['Hệ thống để di chuyển thông tin','Một loại bàn phím','Một phần mềm vẽ','Một tập tin nén'],a:0},
 {t:'one',q:'Internet là gì?',o:['Mạng lưới toàn cầu liên kết nhiều máy tính','Một chiếc máy in','Một thư mục','Một trò chơi'],a:0},
 {t:'one',q:'Kết nối máy tính bảng với Internet thì dùng gì?',o:['Wifi','Cáp máy in','Cáp màn hình','Bluetooth'],a:0},
 {t:'multi',q:'Điện thoại kết nối Internet bằng cách nào? (chọn 2)',o:['Wifi','Gói dữ liệu di động','Ethernet','USB'],a:[0,1]},
 {t:'multi',q:'Máy tính bảng kết nối Internet bằng cách nào? (chọn 2)',o:['Wifi công cộng','Gói dữ liệu di động','Cáp Ethernet cắm tường'],a:[0,1]},
 {t:'one',q:'Thiết bị nào giúp phát Wifi trong nhà?',o:['Router','Máy in','Loa','Bàn phím'],a:0},
 {t:'one',q:'Ảnh đã đăng lên Internet thì sao?',o:['Rất khó xoá vĩnh viễn vì Internet công khai','Xoá dễ dàng','Tự biến mất','Chỉ mình em thấy'],a:0},
 {t:'one',q:'Kết nối có dây cho máy tính để bàn dùng gì?',o:['Cáp mạng (LAN)','Wifi','Bluetooth','Loa'],a:0}
]},[
 'Bài 8 rồi! Cùng Bông khám phá Mạng và Internet nha 🌍',
 'Mình học: mạng là gì, Internet là gì, và cách kết nối máy tính, điện thoại với Internet!',
 'Mạng là hệ thống di chuyển thông tin. Có mạng di động, mạng điện thoại, Internet…',
 'Thiết bị mạng như card mạng, switch, router, modem giúp máy tính kết nối và truy cập Internet!',
 'Ngoài sách báo, em còn tìm thông tin trên Internet siêu nhanh nữa nè!',
 'Internet là mạng lưới toàn cầu nối rất nhiều máy tính với nhau 🌐',
 'Máy bàn hay dùng dây cáp mạng; laptop thì dùng Wifi không dây cho tiện!',
 'Điện thoại, máy tính bảng kết nối qua router Wifi. Giờ làm trắc nghiệm nha! 📶'
]);

/* ===== BÀI 9: AN TOÀN VÀ BẢO MẬT (TIẾT 1) ===== */
add({id:'b09',o:9,n:'Bài 9',title:'Bắt nạt trực tuyến & truyền thông',sub:'Bắt nạt trực tuyến, Digital Drama, phương tiện truyền thông',icon:'🛡️',
slides:S('09',[{n:1,q:1},{n:2,q:1},{n:3,w:15},{n:4,w:12},{n:5,w:12},{n:6,w:15}]),
quiz:[
 {t:'one',q:'Bắt nạt trực tuyến (Cyberbullying) là gì?',o:['Dùng công nghệ để quấy rối, đe doạ người khác','Gửi tin nhắn cho bạn mới quen','Chơi game với bạn'],a:0},
 {t:'one',q:'Bị bắt nạt trên mạng, em nên làm gì?',o:['Nói với cha mẹ hoặc thầy cô','Nhắn lại thật dữ','Giữ im lặng mãi','Đưa mật khẩu cho họ'],a:0},
 {t:'one',q:'Digital Drama là gì?',o:['Cãi nhau, tin đồn giữa bạn bè trên mạng','Một bộ phim','Một trò chơi','Một trình duyệt'],a:0},
 {t:'one',q:'Phương tiện truyền thông (Media) là gì?',o:['Công cụ truyền tải thông tin đến mọi người','Một loại chuột','Phần mềm diệt virus','Một thư mục'],a:0},
 {t:'one',q:'Cân bằng phương tiện (Media Balance) là gì?',o:['Dùng vừa phải, cân bằng với hoạt động khác','Dùng điện thoại cả ngày','Không bao giờ dùng'],a:0},
 {t:'multi',q:'Đâu là phương tiện truyền thông? (chọn 2)',o:['Báo, tivi','Internet, mạng xã hội','Cái bàn','Cây bút chì'],a:[0,1]},
 {t:'one',q:'Thấy bạn bị bắt nạt trên mạng, em nên?',o:['Không chia sẻ tiếp, báo người lớn','Bấm thích và chia sẻ','Cười đùa theo'],a:0}
]},[
 'Chào em! Bài 9 mở đầu chủ đề An toàn và Bảo mật 🛡️',
 'Có 3 phần: Bắt nạt trực tuyến, Digital Drama và Phương tiện truyền thông.',
 'Bắt nạt trực tuyến là gửi nội dung làm người khác sợ, buồn trên mạng. Gặp chuyện này hãy báo người lớn nha!',
 'Digital Drama là cãi nhau, tin đồn, ảnh chế giữa bạn bè trên mạng. Mình đừng tham gia nhé!',
 'Phương tiện truyền thông là công cụ đưa thông tin đến mọi người: báo, đài, tivi, Internet, mạng xã hội.',
 'Dùng thiết bị vừa phải, chơi với bạn bè, gia đình nữa: đó là cân bằng truyền thông! Làm bài nha ⚖️'
]);

/* ===== BÀI 10: MẬT KHẨU & DỮ LIỆU CÁ NHÂN ===== */
add({id:'b10',o:10,n:'Bài 10',title:'Mật khẩu & dữ liệu cá nhân',sub:'Mật khẩu an toàn, dữ liệu cá nhân, ứng xử trực tuyến',icon:'🔑',
slides:S('09',[{n:7,q:1},{n:8,q:1},{n:9,w:12},{n:10,w:12},11,{n:12,w:15},{n:13,w:12}]),
quiz:[
 {t:'one',q:'Mật khẩu an toàn là gì?',o:['Mật khẩu khó đoán','Toàn số 123456','Mật khẩu bạn cho em'],a:0},
 {t:'one',q:'Mật khẩu nào MẠNH nhất?',o:['W3*ud28x','1234567890','abc','tenem'],a:0},
 {t:'one',q:'Mật khẩu an toàn nên dài ít nhất mấy kí tự?',o:['8','2','4','1'],a:0},
 {t:'multi',q:'Thông tin nào KHÔNG nên chia sẻ trên mạng? (chọn 3)',o:['Ngày sinh','Địa chỉ nhà','Bài hát em thích','Tuổi'],a:[0,1,3]},
 {t:'one',q:'Thông tin nào AN TOÀN để chia sẻ?',o:['Màu sắc yêu thích','Địa chỉ nhà','Số điện thoại','Mật khẩu'],a:0},
 {t:'one',q:'Khi nào được nói chuyện với người lạ trên mạng?',o:['Không bao giờ','Bất cứ lúc nào','Cuối tuần'],a:0},
 {t:'one',q:'Người quen trên mạng hỏi địa chỉ nhà để mời sinh nhật?',o:['Từ chối cung cấp','Đưa tên và địa chỉ','Chỉ đưa địa chỉ'],a:0},
 {t:'one',q:'Ai là bạn trực tuyến phù hợp?',o:['Người em biết ngoài đời thật','Người lạ gặp trong game','Người giao hàng'],a:0}
]},[
 'Bài 10 nè! Hôm nay học cách giữ an toàn với mật khẩu 🔑',
 '3 phần: mật khẩu an toàn, dữ liệu cá nhân và ứng xử trực tuyến phù hợp!',
 'Mật khẩu là chuỗi kí tự bí mật. Mật khẩu xịn có ít nhất 8 kí tự, có số, chữ thường, chữ IN và kí tự đặc biệt!',
 'Ví dụ nè: IC#gs6l3v3l! có đủ chữ thường, chữ in, số và kí tự đặc biệt. Mạnh ghê! 💪',
 'Em thử đoán: mật khẩu nào mạnh, mật khẩu nào yếu? "123456abc" là yếu đó nha!',
 'Dữ liệu cá nhân là tên, ngày sinh, địa chỉ, số điện thoại… Phải giữ kín để kẻ xấu không lợi dụng!',
 'Nên chọn bạn bè trên mạng là người em biết ngoài đời. Không đưa thông tin cho người lạ nha! Làm bài thôi 🎯'
]);

/* ===== BÀI 11: BẢO MẬT & SỬ DỤNG THIẾT BỊ AN TOÀN ===== */
add({id:'b11',o:11,n:'Bài 11',title:'Bảo mật & dùng thiết bị an toàn',sub:'Bảo mật máy tính, bảo mật mật khẩu, sử dụng thiết bị an toàn',icon:'🔒',
slides:S('09',[{n:14,q:1},{n:15,q:1},{n:16,w:12},{n:17,w:12},{n:18,w:15},{n:19,w:15}]),
quiz:[
 {t:'one',q:'Bảo mật máy tính giúp em điều gì?',o:['Tránh phần mềm độc hại, giữ thông tin cá nhân','Máy chạy chậm hơn','Xoá hết tập tin','Tắt Internet'],a:0},
 {t:'multi',q:'Thực hành bảo mật tốt là gì? (chọn 2)',o:['Không chia sẻ mật khẩu','Dùng mật khẩu khác nhau cho mỗi tài khoản','Dùng 1 mật khẩu cho mọi tài khoản','Dán mật khẩu lên màn hình'],a:[0,1]},
 {t:'one',q:'Có nên dùng tên thú cưng làm mật khẩu?',o:['Không, dễ bị đoán','Có, dễ nhớ','Có, càng ngắn càng tốt'],a:0},
 {t:'one',q:'Đặt laptop ở đâu khi dùng?',o:['Trên bàn, vị trí cố định','Trên đệm giường','Gần ly nước','Nơi bụi bẩn'],a:0},
 {t:'one',q:'Trước khi mang máy tính đi, em nên?',o:['Tắt máy','Để máy đang chạy','Đổ nước lau máy'],a:0},
 {t:'one',q:'Vì sao không để đồ nặng lên thiết bị di động?',o:['Có thể làm nứt, vỡ màn hình','Để máy chạy nhanh','Để pin đầy hơn'],a:0},
 {t:'one',q:'Mang laptop đi xa nên dùng gì?',o:['Túi chống nước, chống sốc','Túi ni lông mỏng','Cầm tay không'],a:0},
 {t:'one',q:'Email lạ báo em trúng thưởng, hỏi địa chỉ, số điện thoại?',o:['Báo người lớn, không trả lời','Gửi thông tin ngay','Gửi cho bạn bè'],a:0}
]},[
 'Bài 11 đây! Mình học cách bảo mật và dùng thiết bị an toàn nha 🔒',
 '3 phần: bảo mật máy tính, bảo mật mật khẩu và sử dụng thiết bị an toàn.',
 'Bảo mật giúp em tránh phần mềm độc hại, chống tấn công và không mất thông tin cá nhân!',
 'Giữ mật khẩu: không dùng chung, không chia sẻ, ghi chép cẩn thận, đừng dùng thông tin cá nhân làm mật khẩu!',
 'Đặt máy trên bàn cố định, không để trên đệm, tránh bụi, nước và đồ ăn gần máy nha!',
 'Không vừa sạc vừa dùng, tắt máy trước khi mang đi, dùng balo chống sốc, vệ sinh máy thường xuyên. Làm bài nào! 🧹'
]);

/* ===== BÀI 12: MÁY TÍNH VÀ SỨC KHOẺ ===== */
add({id:'b12',o:12,n:'Bài 12',title:'Máy tính và sức khoẻ',sub:'Bảo vệ sức khoẻ khi dùng máy tính, công thái học',icon:'💪',
slides:S('12',[{n:1,q:1},{n:2,q:1},{n:3,w:12},{n:4,w:12},5,{n:6,w:15},{n:7,w:12},{n:8,w:12}]),
quiz:[
 {t:'one',q:'Lưng mẹ đau khi ngồi máy tính. Lời khuyên đúng?',o:['Ngồi thẳng lưng, chân đặt phẳng trên sàn','Nghiêng sát màn hình','Bắt chéo chân, ngả ra sau','Nâng màn hình cao quá đầu'],a:0},
 {t:'one',q:'Vì sao nên che bàn phím khi không dùng?',o:['Bảo vệ khỏi bụi','Bảo vệ khỏi lạnh','Bảo vệ khỏi nắng','Bảo vệ khỏi ấm'],a:0},
 {t:'one',q:'Thời gian xem TV, chơi game, nhắn tin gọi là gì?',o:['Thời gian sử dụng thiết bị (Screen time)','Thời gian tập trung','Tương tác trực tuyến','Giờ ngủ'],a:0},
 {t:'one',q:'Làm máy tính 60 phút thì nên nghỉ bao lâu?',o:['5 phút','Không nghỉ','1 giây','3 tiếng'],a:0},
 {t:'one',q:'Công thái học (Ergonomics) là gì?',o:['Khoa học thiết kế giúp làm việc an toàn','Một trò chơi','Một hệ điều hành','Một trình duyệt'],a:0},
 {t:'multi',q:'Điều gì giúp bảo vệ sức khoẻ? (chọn 2)',o:['Ngồi đúng khoảng cách với màn hình','Giảm thời gian nhìn màn hình','Chơi game suốt đêm','Ngồi cong lưng'],a:[0,1]},
 {t:'one',q:'Laptop có được giữ trong xe khi trời nóng không?',o:['Không, nhiệt độ cao làm hỏng máy','Có, rất tốt','Có, giúp máy mát'],a:0},
 {t:'one',q:'Dụng cụ nào giúp chống đau tay khi dùng máy?',o:['Chuột, bàn phím công thái học','Ghế không lưng tựa','Màn hình rất nhỏ'],a:0}
]},[
 'Bài 12! Hôm nay Bông chỉ em dùng máy tính mà vẫn khoẻ re nha 💪',
 '2 phần: Máy tính và sức khoẻ, và Công thái học.',
 'Dùng máy quá lâu có thể đau tay, đau lưng, đau cổ, thậm chí nghiện Internet đó!',
 'Nhớ nè: dùng đúng giờ, giảm thời gian nhìn màn hình, ngồi đúng khoảng cách với máy!',
 'Em nhìn tư thế ngồi chuẩn: lưng thẳng, chân đặt phẳng, mắt ngang màn hình!',
 'Công thái học là khoa học thiết kế giúp làm việc an toàn, chống hội chứng RSI đau cổ tay, vai, cổ.',
 'Ngồi đúng tư thế và dùng bàn phím công thái học giúp tay đỡ mỏi nha!',
 'Dùng chuột công thái học, và cứ 60 phút thì nghỉ 5 phút vận động! Làm bài thôi 🏃'
]);

/* ===== BÀI 13: THÔNG TIN TRỰC TUYẾN ===== */
add({id:'b13',o:13,n:'Bài 13',title:'Thông tin trực tuyến',sub:'Website, Webpage, nghiên cứu và công cụ tìm kiếm',icon:'🔎',
slides:S('13',[{n:1,q:1},{n:2,q:1},{n:3,w:12},4,{n:5,w:12},{n:6,w:12},{n:7,w:12},{n:8,w:12},{n:9,w:12}]),
quiz:[
 {t:'one',q:'Website là gì?',o:['Tập hợp các trang thông tin trên Internet','Một chiếc máy tính','Một tập tin nén','Một bàn phím'],a:0},
 {t:'one',q:'Mỗi trang thông tin trong Website gọi là gì?',o:['Webpage','Tab','Folder','App'],a:0},
 {t:'one',q:'Một Website có thể có bao nhiêu Webpage?',o:['Nhiều Webpage','Chỉ 1','Không có','Đúng 2'],a:0},
 {t:'one',q:'Nghiên cứu (Research) là gì?',o:['Tìm kiếm thông tin để hiểu rõ một vấn đề','Chơi game','Xoá tập tin','Tắt máy'],a:0},
 {t:'multi',q:'Đâu là công cụ tìm kiếm? (chọn 2)',o:['Google','Bing','Microsoft Word','Máy in'],a:[0,1]},
 {t:'one',q:'Gõ từ khoá xong, em nhấn phím gì để tìm?',o:['Enter','Esc','Shift','Tab'],a:0},
 {t:'one',q:'Công cụ tìm kiếm (Search Engine) dùng để?',o:['Tìm thông tin trên Internet','Vẽ tranh','Soạn thư','Nghe nhạc'],a:0},
 {t:'match',q:'Nối thuật ngữ với nghĩa đúng.',p:[['Website','Tập hợp các trang Web chung một tên miền'],['Công cụ tìm kiếm','Phần mềm dùng để tìm thông tin'],['Trình duyệt Web','Phần mềm để xem trang Web']]}
]},[
 'Bài 13! Mình cùng tìm hiểu Thông tin trực tuyến nha 🔎',
 '4 phần: Website, Webpage, Nghiên cứu và Công cụ tìm kiếm!',
 'Website là tập hợp trang thông tin có chữ, hình, âm thanh, video, truy cập qua Internet. Ví dụ avstinhoc.com!',
 'Đố em: Webpage là gì nhỉ? 🤔',
 'Mỗi trang thông tin là một Webpage. Một Website có thể có rất nhiều Webpage đó!',
 'Nghiên cứu là tìm thông tin để hiểu rõ một vấn đề, ví dụ tìm hiểu về Trái Đất nè!',
 'Các bước nghiên cứu: xác định vấn đề, tìm thông tin, ghi chép, đánh giá rồi trình bày kết quả!',
 'Công cụ tìm kiếm giúp tìm thông tin trên Internet: Google, Bing, Yahoo, Cốc Cốc…',
 'Mở trình duyệt, vào trang tìm kiếm, gõ từ khoá rồi nhấn Enter là xong! Làm bài nha 🚀'
]);


/* ===== Thử tay cho Bài 18 ===== */
const snd=k=>{try{beep(k)}catch(e){}};
const q1=x=>document.querySelector(x);
const WICON=`<svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true"><rect x="10" y="6" width="32" height="36" rx="5" fill="#41a5ee"/><rect x="10" y="6" width="32" height="12" rx="5" fill="#2b7cd3"/><rect x="4" y="14" width="22" height="22" rx="4" fill="#185abd"/><text x="15" y="31" font-size="15" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial">W</text></svg>`;
const T18A={h:'Thử tay: mở Word và tạo tài liệu mới',html:`<p>Nhấp <b>2 lần</b> vào biểu tượng Word, rồi chọn <b>Blank document</b> nhé!</p><div class="mw" id="mwA"></div><div class="say" id="mwAsay">Bắt đầu: nhấp đúp vào Word trên màn hình nền!</div>`,init:initOpenWord};
function initOpenWord(){const box=q1('#mwA'),say=q1('#mwAsay');
 const desk=()=>{box.innerHTML=`<div class="mw-desk"><button class="mw-ico" id="mwIco">${WICON}<span>Word</span></button></div>`;const b=q1('#mwIco');
  let t0=0,opened=false;const open=()=>{if(opened)return;opened=true;snd('ok');say.textContent='Word đang khởi động…';box.innerHTML=`<div class="mw-splash">${WICON}<b>Word</b><i></i></div>`;setTimeout(()=>{if(document.body.contains(box))home()},1300)};
  b.onclick=()=>{const t=Date.now();if(t-t0<600)return open();t0=t;b.classList.add('sel');say.textContent='Nhấp 1 lần mới chọn thôi. Nhấp nhanh 2 lần nha!';snd('tap')};b.ondblclick=open};
 const home=()=>{box.innerHTML=`<div class="mw-win"><div class="mw-side"><b>Word</b><span class="on">🏠 Home</span><span>📄 New</span><span>📂 Open</span></div><div class="mw-main"><p class="mw-hi">Good morning</p><div class="mw-tiles"><button data-t="blank"><i class="pg"></i>Blank document</button><button data-t="tpl"><i class="pg tp"></i>Mẫu thiệp</button><button data-t="tpl"><i class="pg tp2"></i>Mẫu báo cáo</button></div></div></div>`;say.textContent='Word mở rồi! Giờ chọn Blank document (trang trắng).';
  box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(b.dataset.t==='tpl'){snd('tap');say.textContent='Đây là mẫu Templates, đẹp lắm! Nhưng thử chọn Blank document nha.';return}snd('win');doc()})};
 const doc=()=>{box.innerHTML=`<div class="mw-win doc"><div class="mw-rib"><span>File</span><span class="on">Home</span><span>Insert</span><span>Layout</span></div><div class="mw-page" contenteditable="true" spellcheck="false" id="mwPg"></div></div>`;say.textContent='Tuyệt! Trang trắng đã sẵn sàng. Gõ thử tên em vào trang nhé ✍️';const pg=q1('#mwPg');pg.focus();pg.oninput=()=>{say.textContent='Giỏi quá! Em vừa soạn thảo văn bản đầu tiên 🎉'}};
 desk()}
const T18B={h:'Thử tay: đặt tên và lưu tài liệu',html:`<p>Chọn hoặc gõ một <b>tên</b>, rồi bấm <b>💾 Lưu</b> (hoặc nhấn <kbd>Ctrl</kbd>+<kbd>S</kbd>).</p><div class="mw-save"><div class="mw-bar">💾 Save As</div><label class="mw-lb">Tên tài liệu<input id="mwName" maxlength="300" autocomplete="off" placeholder="Gõ tên ở đây"><span>.docx</span></label><div class="mw-chips"><button>IC3_gs6</button><button>IC3/gs6</button><button>Bai tap?</button><button>Thiep_sinh_nhat</button><button>"Lop 5"</button></div><button class="btn sun" id="mwSave">💾 Lưu</button><div class="mw-files" id="mwFiles"><b>📁 Đã lưu:</b> <span>chưa có</span></div></div><div class="say" id="mwBsay">Thử bấm một tên rồi bấm Lưu nào!</div>`,init:initSave};
function initSave(){const inp=q1('#mwName'),say=q1('#mwBsay'),files=q1('#mwFiles span'),got=[];
 document.querySelectorAll('.mw-chips button').forEach(b=>b.onclick=()=>{inp.value=b.textContent;snd('tap');inp.focus()});
 const save=()=>{let v=inp.value.trim().replace(/\.docx$/i,'');const bad=[...v].find(c=>'\\/:*?"<>|'.includes(c));
  if(!v){snd('bad');say.textContent='Chưa có tên! Gõ hoặc chọn một tên nha.';say.className='say no';return}
  if(v.length>255){snd('bad');say.textContent='Tên dài quá 255 kí tự rồi! Ngắn gọn thôi nha.';say.className='say no';return}
  if(bad){snd('bad');say.textContent=`Sai rồi! Tên có kí tự đặc biệt ${bad} nên không lưu được.`;say.className='say no';return}
  snd('ok');if(!got.includes(v))got.push(v);files.textContent=got.map(x=>x+'.docx').join(' · ');say.textContent=`Đúng rồi! Đã lưu ${v}.docx ✔`;say.className='say'};
 q1('#mwSave').onclick=save;inp.onkeydown=e=>{if(e.key==='Enter')save()};
 const key=e=>{if(!document.body.contains(inp))return document.removeEventListener('keydown',key);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}};document.addEventListener('keydown',key)}

/* ===== BÀI 18: LÀM QUEN MICROSOFT WORD ===== */
add({id:'b18',o:18,n:'Bài 18',title:'Làm quen Microsoft Word',sub:'Chức năng, khởi động Word, tạo, lưu, đặt tên và mở tài liệu',icon:'📝',
slides:[...S('18',[{n:1,q:1},{n:2,q:1},{n:3,w:12},{n:4,w:10},{n:5,w:12},{n:6,w:6},{n:7,w:15},{n:8,w:10},{n:9,w:12}]),T18A,...S('18',[{n:10,w:12},{n:11,w:15}]),T18B,...S('18',[{n:12,w:12},{n:13,w:10}])],
quiz:[
 {t:'one',q:'Microsoft Word dùng để làm gì?',o:['Tạo tài liệu và xử lý văn bản','Tạo bảng tính','Duyệt Web','Chỉnh sửa video'],a:0},
 {t:'multi',q:'MS Word giúp em làm những việc nào? (chọn 3)',o:['Soạn thảo văn bản','Chèn hình ảnh, bảng biểu','Lưu, in và chia sẻ tài liệu','Chơi game trực tuyến'],a:[0,1,2]},
 {t:'one',q:'Khởi động Word trên màn hình nền (Desktop) bằng cách nào?',o:['Nhấp đúp (2 lần) vào biểu tượng Word','Nhấp chuột phải 1 lần','Nhấn phím Esc','Kéo biểu tượng vào thùng rác'],a:0},
 {t:'order',q:'Sắp xếp các bước mở Word bằng thanh Taskbar.',o:['Nhấp vào khung tìm kiếm trên Taskbar','Gõ từ "Word"','Nhấp chuột trái vào Word trong kết quả','Cửa sổ Word mở ra']},
 {t:'one',q:'Muốn tạo một tài liệu mới, trắng tinh, em chọn gì?',o:['Blank document','Templates','Open','Save As'],a:0},
 {t:'one',q:'Những tài liệu thiết kế sẵn, đẹp mắt trong Word gọi là gì?',o:['Mẫu (Templates)','Thẻ (Tabs)','Thư mục (Folder)','Thanh Ribbon'],a:0},
 {t:'match',q:'Nối cho đúng nhé!',p:[['Ctrl + S','Lưu tài liệu'],['Ctrl + F12','Mở tài liệu'],['Blank document','Tài liệu trắng'],['Templates','Tài liệu mẫu']]},
 {t:'one',q:'Tên tài liệu nào ĐÚNG?',o:['IC3_gs6.docx','"IC3/gs6".docx','IC3?gs6.docx','IC3:gs6.docx'],a:0},
 {t:'one',q:'Tên tài liệu dài tối đa bao nhiêu kí tự?',o:['255 kí tự','10 kí tự','50 kí tự','Không giới hạn'],a:0},
 {t:'one',q:'Trong tên IC3_gs6.docx, phần ".docx" gọi là gì?',o:['Phần mở rộng','Phần tên','Thư mục','Phông chữ'],a:0},
 {t:'one',q:'Mở tài liệu cách 1: chọn File rồi chọn gì?',o:['Open','Save','Print','Close'],a:0},
 {t:'one',q:'Em hãy cho biết, cần sử dụng phần mềm ứng dụng nào để tạo ra các chữ cái tiêu chuẩn thay vì sử dụng máy đánh chữ?',o:['Một ứng dụng bảng tính','Một ứng dụng trình chiếu','Một ứng dụng CDA','Một ứng dụng xử lý văn bản'],a:3},
 {t:'one',q:'Em hãy cho biết, tài liệu điện tử có đặc điểm gì?',o:['Phải luôn được in','Không có điều nào ở trên','Là những tài liệu đã được in và phân phối','Giúp bảo vệ môi trường bằng cách giảm lãng phí giấy'],a:3},
 {t:'one',q:'Em hãy cho biết, đây là loại tập tin gì?',img:'doc-file',o:['Một tài liệu','Một trang tính','Một bài trình chiếu','Một trang web'],a:0}
]},[
 'Chào em! Hôm nay mình làm quen với Microsoft Word nha 📝',
 'Bài có 3 phần: Word làm được gì, cách mở Word, và tạo, lưu, đặt tên tài liệu!',
 'Word giúp em soạn thảo, định dạng chữ, chèn hình, bảng và in, chia sẻ tài liệu!',
 'Cách 1: nhấp đúp (2 lần) vào biểu tượng Word trên Desktop. Mở liền!',
 'Cách 2: gõ "Word" vào ô tìm kiếm trên Taskbar, rồi nhấp vào kết quả.',
 'Còn nhiều cách khác nữa đó, em thử khám phá nha 🔍',
 'Mở Word từ Start, File Explorer, Taskbar hoặc hộp Run cũng được!',
 'Tạo tài liệu mới: bấm Blank document là có trang trắng!',
 'Muốn đẹp nhanh? Chọn mẫu Templates rồi bấm Create nha!',
 'Tới lượt em! Nhấp đúp mở Word, rồi tạo trang trắng nhé 🖱️',
 'Lưu bài có 3 cách: File → Save, nút 💾, hoặc Ctrl + S!',
 'Tên ngắn gọn, không quá 255 kí tự, không có / : ? " < > nha!',
 'Thử đặt tên và lưu nào! Tên nào sai, Cú Bông sẽ nhắc 🦉',
 'Mở tài liệu: File → Open, rồi chọn Recent hoặc Browse!',
 'Hoặc nhấn Ctrl + F12 để mở nhanh. Giỏi lắm! Làm bài thôi ✍️'
]);

/* ===== BÀI 19: GIAO DIỆN WORD ===== */
add({id:'b19',o:19,n:'Bài 19',title:'Khám phá giao diện Word',sub:'Backstage view, các vùng màn hình, ScreenTips, Quick Access Toolbar',icon:'🪟',
slides:S('18',[{n:17,q:1},{n:18,q:1},{n:19,w:12},{n:20,w:15},{n:21,w:12},{n:22,w:12}]),
quiz:[
 {t:'one',q:'Nơi tạo, lưu, mở, in tài liệu gọi là gì?',o:['Chế độ xem hậu trường (Backstage view)','Thanh Ribbon','Thanh trạng thái','Thước kẻ'],a:0},
 {t:'one',q:'Thông báo hiện ra khi đưa chuột vào nút lệnh gọi là?',o:['ScreenTips','Templates','Tab','Placeholder'],a:0},
 {t:'one',q:'Thanh công cụ em tự thêm công cụ hay dùng?',o:['Quick Access Toolbar','Thanh tiêu đề','Thanh cuộn','Taskbar'],a:0},
 {t:'one',q:'Tên tài liệu hiển thị ở đâu?',o:['Thanh tiêu đề (Title)','Thanh Ribbon','Thước','Vùng soạn thảo'],a:0},
 {t:'one',q:'Vào Backstage view bằng cách nhấp thẻ nào?',o:['File','Home','Insert','View'],a:0},
 {t:'multi',q:'Nút nào nằm góc phải trên cửa sổ Word? (chọn 2)',o:['Thu nhỏ/Phóng to','Đóng (Close)','Bold','Font size'],a:[0,1]}
]},[
 'Bài 19! Mình đi tham quan giao diện Word nha 🪟',
 'Hôm nay có 4 điều thú vị: Backstage view, các vùng màn hình, ScreenTips và Quick Access Toolbar!',
 'Backstage view là "hậu trường": tạo mới, lưu, mở, in và chia sẻ tài liệu đều ở đây!',
 'Màn hình Word có thẻ File, thanh truy cập nhanh, thanh tiêu đề, thẻ Ribbon, vùng soạn thảo… Nhiều ghê!',
 'Đưa chuột vào nút lệnh sẽ hiện ScreenTip cho biết công dụng và phím tắt đó!',
 'Quick Access Toolbar giúp em chọn nhanh công cụ hay dùng. Làm bài nào! ⚡'
]);

/* ===== BÀI 20: CÁC NÚT LỆNH ===== */
add({id:'b20',o:20,n:'Bài 20',title:'Khám phá các nút lệnh',sub:'Thẻ Tab, Ribbon, nhóm lệnh và biểu tượng lệnh',icon:'🎛️',
slides:S('18',[{n:23,q:1},{n:24,q:1},{n:25,w:12},{n:26,w:12},{n:27,w:12},{n:28,w:12},{n:29,w:12},30,{n:31,w:12},{n:32,w:12}]),
quiz:[
 {t:'one',q:'File, Home, Insert, Layout… được gọi là gì?',o:['Các thẻ (Tab)','Các nhóm lệnh','Các tập tin','Các thư mục'],a:0},
 {t:'one',q:'Vùng chứa các icon lệnh ngay dưới các thẻ gọi là?',o:['Thanh Ribbon','Thanh tiêu đề','Thanh trạng thái','Taskbar'],a:0},
 {t:'one',q:'Các icon lệnh xếp chung theo chức năng gọi là?',o:['Nhóm lệnh (Group)','Thẻ (Tab)','Thư mục','Template'],a:0},
 {t:'one',q:'Mũi tên nhỏ ở góc dưới phải nhóm lệnh tên là?',o:['Dialog Box Launcher','More','ScreenTip','Backstage'],a:0},
 {t:'one',q:'Icon lệnh ĐANG được áp dụng trông thế nào?',o:['Có màu nền đậm hơn','Bị mất đi','Nhấp nháy','Màu đỏ'],a:0},
 {t:'multi',q:'Em có thể làm gì trong tài liệu văn bản? (chọn 2)',o:['Tăng cỡ chữ (Font size)','Làm nổi bật (Highlight) chữ','Đổi mật khẩu Email'],a:[0,1]},
 {t:'one',q:'Hình vẽ nhỏ đại diện cho một lệnh gọi là?',o:['Biểu tượng lệnh (Icon)','Tab','Ribbon','Font'],a:0}
]},[
 'Bài 20! Bông dẫn em khám phá các nút lệnh trong Word nha 🎛️',
 'Mục tiêu: biết thẻ Tab, thanh Ribbon, nhóm lệnh Group và biểu tượng lệnh Icon!',
 'Thẻ Tab nằm ngay dưới thanh tiêu đề: File, Home, Insert, Design, Layout…',
 'Thanh Ribbon nằm dưới các thẻ, chứa các icon lệnh của thẻ đó!',
 'Các icon lệnh giống nhau được gom thành nhóm lệnh (Group) nha!',
 'Mũi tên nhỏ góc dưới phải nhóm lệnh là Dialog Box Launcher, mở thêm hộp thoại!',
 'Nút More mở ra cửa sổ có nhiều lựa chọn hơn đó!',
 'Hình vẽ nhỏ đại diện cho lệnh gọi là biểu tượng lệnh (Icon).',
 'Icon đang được dùng sẽ có màu nền đậm hơn, ví dụ nút B in đậm!',
 'Icon có mũi tên: bấm icon để dùng ngay, bấm mũi tên để có thêm lựa chọn. Làm bài thôi! 🎯'
]);

/* ===== BÀI 21: NHẬP, CHỌN, TÌM KIẾM VĂN BẢN ===== */
add({id:'b21',o:21,n:'Bài 21',title:'Nhập, chọn và tìm kiếm văn bản',sub:'Các phím soạn thảo, thao tác chọn và tìm kiếm văn bản',icon:'⌨️',
slides:S('18',[{n:34,q:1},{n:35,q:1},36,{n:37,w:12},{n:38,w:12},39,40,41,42,43,{n:44,w:12},45,{n:46,w:12},{n:47,w:12},{n:48,w:12},{n:49,w:12},{n:50,w:12},51]),
quiz:[
 {t:'one',q:'Phím nào bắt đầu một đoạn mới?',o:['Backspace/Delete','Enter/Return','Tab','Esc'],a:1},
 {t:'one',q:'Thụt lề dòng đầu tiên của đoạn, nhấn phím gì?',o:['Shift','Alt','Tab','Caps Lock'],a:2},
 {t:'one',q:'Giữ phím nào để viết hoa một chữ cái?',o:['Shift','Alt','Caps Lock','Enter'],a:0},
 {t:'one',q:'Tổ hợp phím chọn TẤT CẢ văn bản?',o:['Ctrl + A','Shift + A','Alt + A','Tab + A'],a:0},
 {t:'one',q:'Phím Backspace xoá kí tự ở đâu?',o:['Bên trái con trỏ','Bên phải con trỏ','Cả dòng','Cả trang'],a:0},
 {t:'one',q:'Phím Delete xoá kí tự ở đâu?',o:['Bên phải con trỏ','Bên trái con trỏ','Cả tài liệu','Không xoá gì'],a:0},
 {t:'one',q:'Chọn một từ thì làm sao?',o:['Nhấp đúp vào từ đó','Nhấp 1 lần','Nhấn Enter','Nhấn Esc'],a:0},
 {t:'one',q:'Phím tắt để TÌM KIẾM văn bản?',o:['Ctrl + F','Ctrl + S','Ctrl + A','Ctrl + Z'],a:0},
 {t:'multi',q:'Đâu là định dạng văn bản? (chọn 2)',o:['In đậm văn bản','Đổi cỡ chữ và màu chữ','Xoá một phần đoạn văn'],a:[0,1]},
 {t:'match',q:'Nối phím với công dụng.',p:[['Caps Lock','Bật để gõ chữ IN HOA'],['Enter/Return','Xuống dòng, đoạn mới'],['Esc','Huỷ thao tác, thoát lệnh']]}
]},[
 'Bài 21! Học cách nhập, chọn và tìm kiếm văn bản nha ⌨️',
 '3 phần: nhập văn bản, chọn văn bản và tìm kiếm văn bản!',
 'Em nhập văn bản bằng cách nào ta? Đúng rồi, gõ bàn phím đó!',
 'Con trỏ soạn thảo là vạch đứng nhấp nháy, cho biết chữ sẽ hiện ở đâu!',
 'Con trỏ chuột có dạng chữ I trong vùng soạn thảo, ra ngoài thì thành mũi tên.',
 'Phím Tab để thụt lề đầu dòng nè!',
 'Phím Backspace xoá kí tự bên TRÁI con trỏ.',
 'Phím Delete xoá kí tự bên PHẢI con trỏ.',
 'Phím Enter để xuống dòng, bắt đầu đoạn mới!',
 'Trên máy Apple, phím Enter tên là Return đó 🍎',
 'Giờ học cách chọn văn bản: chọn từ, câu, đoạn, toàn bộ và liên tục!',
 'Chọn một từ: nhấp đúp vào từ đó.',
 'Chọn một câu: giữ Ctrl rồi nhấp chuột vào câu.',
 'Chọn một đoạn: nhấp 3 lần vào đoạn, hoặc nhấp đúp bên trái đoạn.',
 'Chọn toàn bộ: nhấn Ctrl + A, hoặc nhấp 3 lần bên lề trái!',
 'Chọn liên tục: đặt con trỏ, giữ Shift rồi nhấp cuối đoạn cần chọn.',
 'Tìm kiếm cách 1: thẻ Home → nhóm Editing → Find.',
 'Cách 2 nhanh hơn: Ctrl + F! Làm bài thôi 🔍'
]);

/* ===== BÀI 22: LÀM QUEN POWERPOINT ===== */
add({id:'b22',o:22,n:'Bài 22',title:'Làm quen PowerPoint',sub:'Bài trình chiếu điện tử, thiết bị trình chiếu, Slide và Placeholder',icon:'📊',
slides:S('22',[{n:1,q:1},{n:2,q:1},{n:3,w:12},{n:4,w:12},{n:5,w:15},{n:6,w:12},{n:7,w:12}]),
quiz:[
 {t:'one',q:'PowerPoint là phần mềm gì?',o:['Tạo bài trình chiếu điện tử','Soạn thư','Duyệt Web','Chỉnh ảnh'],a:0},
 {t:'one',q:'Khoe ảnh, video kỳ nghỉ cho cả lớp, dùng gì?',o:['Bài trình chiếu (Slide Presentation)','Tài liệu (Document)','Trang tính (Spreadsheet)','Áp phích (Poster)'],a:0},
 {t:'multi',q:'Thiết bị dùng để trình chiếu? (chọn 2)',o:['Máy chiếu (Projector)','Màn chiếu','Máy quét','Tai nghe'],a:[0,1]},
 {t:'one',q:'Tập tin PowerPoint được tạo từ các gì?',o:['Trang chiếu (Slide)','Thư mục','Trang tính','Email'],a:0},
 {t:'one',q:'Vùng nhập tiêu đề, nội dung trên Slide gọi là?',o:['Placeholder','Ribbon','Tab','Template'],a:0},
 {t:'one',q:'Mẫu Slide thiết kế sẵn gọi là gì?',o:['Template','Placeholder','Backstage','Font'],a:0}
]},[
 'Chào em! Mình làm quen phần mềm trình chiếu PowerPoint nha 📊',
 'Mục tiêu: biết bài trình chiếu, chức năng PowerPoint, thiết bị trình chiếu và màn hình làm việc!',
 'Bài trình chiếu điện tử là tập tin để thuyết trình một chủ đề. PowerPoint giúp em tạo nó!',
 'Để trình chiếu cần: máy tính, máy chiếu (Projector) và màn chiếu. 🎥',
 'Giống Word, mở PowerPoint em thấy Backstage View: bài trống, bài đã có và bài mẫu Template!',
 'Bài trình chiếu gồm nhiều Slide; mỗi Slide có tiêu đề và nội dung.',
 'Khung nhập tiêu đề và nội dung gọi là Placeholder. Làm bài thôi! ✨'
]);

/* ===== BÀI 23: BẮT ĐẦU BÀI TRÌNH CHIẾU MỚI ===== */
add({id:'b23',o:23,n:'Bài 23',title:'Bắt đầu bài trình chiếu mới',sub:'Tạo, lưu, đóng, thoát và mở bài trình chiếu',icon:'🆕',
slides:S('22',[{n:10,q:1},{n:11,q:1},{n:12,w:12},{n:13,w:12},{n:14,w:12},{n:15,w:12},{n:16,w:12},{n:17,w:12},18,19,{n:20,w:12},{n:21,w:12},{n:22,w:12},{n:23,w:12}]),
quiz:[
 {t:'one',q:'Phím tắt tạo bài trình chiếu mới?',o:['Ctrl + N','Ctrl + S','Ctrl + O','Alt + F4'],a:0},
 {t:'one',q:'Phím tắt để lưu bài trình chiếu?',o:['Ctrl + S','Ctrl + N','Ctrl + M','Ctrl + F4'],a:0},
 {t:'one',q:'Phím tắt đóng bài trình chiếu hiện tại?',o:['Ctrl + F4','Ctrl + N','Ctrl + S','Ctrl + A'],a:0},
 {t:'one',q:'Phím tắt THOÁT PowerPoint?',o:['Alt + F4','Ctrl + S','Ctrl + O','Tab'],a:0},
 {t:'one',q:'Phím tắt MỞ bài trình chiếu đã tạo?',o:['Ctrl + O','Ctrl + N','Ctrl + M','Ctrl + Z'],a:0},
 {t:'one',q:'Bài trình chiếu trống tên tiếng Anh là?',o:['Blank Presentation','Template','Slide Sorter','Placeholder'],a:0},
 {t:'one',q:'Bài trình chiếu mở gần đây nằm ở mục nào?',o:['Recent','Insert','Design','Review'],a:0}
]},[
 'Bài 23! Mình bắt đầu một bài trình chiếu mới nha 🆕',
 'Hôm nay học: tạo bài trống, lưu, đóng, thoát và mở lại bài trình chiếu!',
 'Cách 1: mở PowerPoint → Backstage View → chọn Blank Presentation!',
 'Cách 2: đang làm thì chọn File → Blank Presentation, hoặc nhấn Ctrl + N!',
 'Lưu bài cách 1: File → Save hoặc Save As.',
 'Lưu cách 2: nút Save trên Quick Access Toolbar hoặc Ctrl + S!',
 'Chọn Browse để chọn nơi lưu, nhập tên rồi bấm Save. Nhớ không dùng kí tự đặc biệt nha!',
 'Đóng bài: File → Close.',
 'Hoặc nhấn Ctrl + F4 cho nhanh!',
 'Thoát hẳn PowerPoint: nút Close X hoặc Alt + F4.',
 'Mở bài cũ: Backstage View → Recent → chọn bài cần mở!',
 'Đang làm thì File → Home, hoặc Ctrl + O để mở nha!',
 'Rồi chọn Recent và chọn bài như cách 1 là xong!',
 'Cách 3: Open → Browse → tìm thư mục → chọn tập tin → Open. Làm bài thôi! 🎯'
]);

/* ===== BÀI 24: CẤU TRÚC BÀI TRÌNH CHIẾU ===== */
add({id:'b24',o:24,n:'Bài 24',title:'Cấu trúc bài trình chiếu',sub:'Các loại Slide cơ bản và lưu ý khi tạo bài trình chiếu',icon:'🧱',
slides:S('22',[{n:25,q:1},{n:26,q:1},{n:27,w:15},{n:28,w:12},{n:29,w:12},{n:30,w:12},{n:31,w:12},{n:32,w:12}]),
quiz:[
 {t:'one',q:'Slide mở đầu giới thiệu chủ đề gọi là?',o:['Title Slide','Agenda Slide','Summary Slide','Support Slide'],a:0},
 {t:'one',q:'Slide liệt kê tiêu đề các Slide gọi là?',o:['Agenda Slide','Title Slide','Summary Slide','Blank Slide'],a:0},
 {t:'one',q:'Slide củng cố thông điệp chính ở cuối gọi là?',o:['Summary Slide','Title Slide','Agenda Slide','Template'],a:0},
 {t:'one',q:'Khi nào bài trình chiếu hữu ích nhất?',o:['Phát biểu trước khán giả','Viết bài luận','Gửi tin nhắn'],a:0},
 {t:'one',q:'Cỡ chữ nhỏ nhất thường dùng trên Slide?',o:['28','8','10','100'],a:0},
 {t:'one',q:'Số lượng màu trên Slide nên thế nào?',o:['Ở mức tối thiểu','Càng nhiều càng tốt','Mỗi chữ một màu'],a:0}
]},[
 'Bài 24! Cùng tìm hiểu cấu trúc một bài trình chiếu nha 🧱',
 '2 phần: cấu trúc cơ bản và những lưu ý khi tạo bài trình chiếu!',
 'Title Slide giới thiệu chủ đề và tên người trình bày; Agenda Slide liệt kê tiêu đề các Slide.',
 'Title and Content Slide có tiêu đề và các ý chính; Support Content Slide trình bày nội dung chi tiết.',
 'Summary Slide ở cuối: củng cố thông điệp chính và thông tin liên hệ!',
 'Chọn phông chữ hợp nội dung, ít màu thôi, cỡ chữ nhỏ nhất thường là 28 nha!',
 'Slide mở đầu thật ấn tượng giúp em khởi đầu tốt!',
 'Slide kết thúc độc đáo giúp người xem nhớ mãi. Làm bài nào! 🌟'
]);

/* ===== BÀI 25: QUẢN LÝ TRANG CHIẾU ===== */
add({id:'b25',o:25,n:'Bài 25',title:'Quản lý các trang chiếu',sub:'Thêm, xoá và sắp xếp Slide',icon:'🗃️',
slides:S('22',[{n:35,q:1},{n:36,q:1},{n:37,w:12},{n:38,w:12},{n:39,w:12},{n:40,w:15},{n:41,w:15}]),
quiz:[
 {t:'one',q:'Phím tắt thêm Slide mới?',o:['Ctrl + M','Ctrl + N','Ctrl + S','Ctrl + O'],a:0},
 {t:'one',q:'Nút New Slide nằm ở thẻ nào?',o:['Home','View','File','Review'],a:0},
 {t:'one',q:'Chọn nhiều Slide LIỀN KỀ, giữ phím gì?',o:['Shift','Ctrl','Alt','Tab'],a:0},
 {t:'one',q:'Chọn nhiều Slide KHÔNG liền kề, giữ phím gì?',o:['Ctrl','Shift','Alt','Esc'],a:0},
 {t:'one',q:'Xoá Slide đã chọn, nhấn phím gì?',o:['Delete hoặc Backspace','Enter','Tab','Caps Lock'],a:0},
 {t:'one',q:'Chế độ xem để sắp xếp Slide dễ dàng?',o:['Slide Sorter','Backstage','Template','Placeholder'],a:0}
]},[
 'Bài 25! Học cách quản lý các trang chiếu nha 🗃️',
 '3 việc: thêm Slide, xoá Slide và sắp xếp Slide!',
 'Thêm Slide cách 1: thẻ Home → nhấp New Slide.',
 'Cách 2: nhấn Ctrl + M. Nhanh ghê!',
 'Xoá Slide: chọn Slide ở khung bên trái, chuột phải chọn Delete Slide, hoặc nhấn Delete.',
 'Giữ Shift để chọn Slide liền kề, giữ Ctrl để chọn Slide rời rạc nha!',
 'Sắp xếp: kéo thả Slide đến chỗ mới, hoặc dùng View → Slide Sorter. Làm bài thôi! 🎯'
]);

/* ===== BÀI 26: TẠO NỘI DUNG ===== */
add({id:'b26',o:26,n:'Bài 26',title:'Tạo nội dung bài trình chiếu',sub:'Chèn hình ảnh vào trang chiếu',icon:'🖼️',
slides:S('22',[{n:43,q:1},{n:44,q:1},{n:45,w:15},{n:46,w:12}]),
quiz:[
 {t:'one',q:'Chèn hình ảnh: vào thẻ nào?',o:['Insert','Home','View','Review'],a:0},
 {t:'one',q:'Trong thẻ Insert, chọn nhóm nào để chèn ảnh?',o:['Images → Pictures','Font','Slides','Editing'],a:0},
 {t:'one',q:'Có thể chèn ảnh từ biểu tượng trong khung nào?',o:['Placeholder','Thanh tiêu đề','Taskbar','Thước kẻ'],a:0},
 {t:'one',q:'Đổi giao diện chữ trong tiêu đề áp phích, em đổi gì?',o:['Phông chữ (Font)','Lề (Margin)','Kích thước trang','Giãn dòng'],a:0},
 {t:'multi',q:'Đâu là định dạng văn bản? (chọn 2)',o:['In đậm văn bản','Thay đổi cỡ và màu chữ','Xoá một phần đoạn văn'],a:[0,1]}
]},[
 'Bài 26! Làm bài trình chiếu thêm sinh động bằng hình ảnh nha 🖼️',
 'Hôm nay mình học thao tác chèn hình ảnh vào trang chiếu!',
 'Cách 1: nhấp vị trí cần chèn → thẻ Insert → nhóm Images → Pictures!',
 'Cách 2: nhấp biểu tượng hình ảnh ngay trong Placeholder. Làm bài thôi! 📸'
]);

/* ===== BÀI 27: TÀI LIỆU HAY BÀI TRÌNH CHIẾU ===== */
add({id:'b27',o:27,n:'Bài 27',title:'Tài liệu hay bài trình chiếu',sub:'Phân biệt Document và Presentation, các phím đặc biệt',icon:'⚖️',
slides:S('22',[{n:50,q:1},{n:51,q:1},{n:52,w:12},{n:53,w:15},{n:54,w:12},{n:55,w:12}]),
quiz:[
 {t:'one',q:'Khi nào tài liệu (Document) hữu ích hơn trình chiếu?',o:['Viết bài luận cho trường','Phát biểu trước khán giả','Gửi tin nhắn nhóm'],a:0},
 {t:'one',q:'Bài trình chiếu thường cần gì?',o:['Có người trình bày và khán giả','Chỉ in ra giấy','Không có hình ảnh'],a:0},
 {t:'one',q:'Đèn Caps Lock sáng thì gõ ra chữ gì?',o:['CHỮ IN HOA','chữ thường','số','dấu cách'],a:0},
 {t:'one',q:'Dãy phím F1 đến F12 gọi là gì?',o:['Phím chức năng (Function keys)','Phím số','Phím mũi tên','Phím cách'],a:0},
 {t:'one',q:'Phím Esc dùng để làm gì?',o:['Huỷ bỏ, thoát thao tác','Xuống dòng','Viết hoa','Xoá chữ'],a:0},
 {t:'match',q:'Nối thuật ngữ với nghĩa đúng.',p:[['Tài liệu','Tập tin tạo bởi phần mềm, chỉnh sửa được'],['Trình chiếu','Phần mềm hiển thị thông tin theo Slide'],['Phông chữ (Font)','Kiểu dáng của chữ cái, chữ số']]}
]},[
 'Bài 27! Khi nào dùng tài liệu, khi nào dùng trình chiếu ta? ⚖️',
 '2 phần: phân biệt Document và Presentation, và các phím đặc biệt trên bàn phím!',
 'Tài liệu là bài viết nhiều chữ, đọc đi đọc lại được. Trình chiếu có hình, âm thanh, video và cần người trình bày!',
 'Backspace xoá bên trái, Delete xoá bên phải, Tab lùi vào, Esc huỷ thao tác!',
 'Caps Lock sáng đèn thì gõ CHỮ IN HOA, bấm lần nữa tắt đèn thì về chữ thường!',
 'Dãy phím F1 đến F12 là phím chức năng, mỗi phím một việc riêng. Làm bài thôi! 🏁'
]);

window.MORE_LESSONS=L;window.MORE_SAY=SAY;
})();
