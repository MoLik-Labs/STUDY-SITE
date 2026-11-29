/* ---- hỏi đáp ---- */
/* =========================================================
   NGÂN HÀNG HỎI ĐÁP — 82 câu, phủ 12 chủ đề
   t: topic id · q: câu hỏi · k: từ khoá · a: trả lời
========================================================= */
window.QA=[
/* ---------- 1. Chuyển động ---------- */
{t:1,q:'Vận tốc trung bình khác vận tốc tức thời ở chỗ nào?',
 k:'van toc trung binh|van toc tuc thoi|khac nhau|vtb',
 a:'Vận tốc tức thời là vận tốc tại một thời điểm, đọc trên đồng hồ xe. Vận tốc trung bình là quãng đường chia tổng thời gian: <code>v<sub>tb</sub> = s/t</code>. Trên cả hành trình hai giá trị này gần như không bao giờ bằng nhau.'},
{t:1,q:'Vì sao không được lấy trung bình cộng các vận tốc?',
 k:'trung binh cong|sai|vtb|nhieu chang',
 a:'Vì thời gian ở mỗi chặng khác nhau. Nếu hai chặng dài bằng nhau thì trung bình cộng mới đúng; còn cùng thời gian hoặc lệch nhau thì phải dùng <code>v<sub>tb</sub> = (s<sub>1</sub>+s<sub>2</sub>)/(t<sub>1</sub>+t<sub>2</sub>)</code>.'},
{t:1,q:'Hai vật chuyển động ngược chiều gặp nhau sau bao lâu?',
 k:'nguoc chieu|gap nhau|cung chieu|thoi gian gap',
 a:'Ngược chiều: <code>t = s/(v<sub>1</sub>+v<sub>2</sub>)</code>. Cùng chiều đuổi kịp: <code>t = s/(v<sub>1</sub>−v<sub>2</sub>)</code>, với s là khoảng cách ban đầu.'},
{t:1,q:'Công thức cộng vận tốc khi thuyền đi trên dòng nước?',
 k:'cong van toc|xuoi dong|nguoc dong|thuyen|nuoc',
 a:'Xuôi dòng: <code>v = v<sub>thuyền</sub> + v<sub>nước</sub></code>. Ngược dòng: <code>v = v<sub>thuyền</sub> − v<sub>nước</sub></code>. Từ hai phương trình suy ra vận tốc thuyền và vận tốc nước khi biết thời gian xuôi và ngược.'},
{t:1,q:'Tính tương đối của chuyển động nghĩa là gì?',
 k:'tuong doi|moc|quy chieu|chuyen dong hay dung yen',
 a:'Một vật có thể đứng yên so với mốc này nhưng chuyển động so với mốc khác. Vì vậy trước khi tính, luôn phải chọn mốc quy chiếu và ghi rõ chiều dương.'},

/* ---------- 2. Áp suất ---------- */
{t:2,q:'Áp suất chất lỏng phụ thuộc vào những gì?',
 k:'ap suat chat long|do sau|trong luong rieng|p=dh|binh thong nhau',
 a:'Chỉ phụ thuộc trọng lượng riêng của chất lỏng và độ sâu: <code>p = d·h</code>. Không phụ thuộc hình dạng bình hay diện tích đáy — đó là điều làm nên nguyên lí bình thông nhau.'},
{t:2,q:'Bình thông nhau hoạt động theo nguyên tắc nào?',
 k:'binh thong nhau|mat thoang|can bang|may nen thuy luc',
 a:'Khi cân bằng, mặt thoáng của cùng một chất lỏng ở các nhánh luôn cùng độ cao. Ứng dụng: ống đo mực nước, máy nén thuỷ lực với <code>F<sub>1</sub>/S<sub>1</sub> = F<sub>2</sub>/S<sub>2</sub></code>.'},
{t:2,q:'Lực đẩy Archimedes phụ thuộc gì?',
 k:'archimedes|FA|day|chim|the tich|trong luong rieng',
 a:'<code>F<sub>A</sub> = d·V<sub>chìm</sub></code> — phụ thuộc trọng lượng riêng của chất lỏng và thể tích phần vật chìm, không phụ thuộc vật làm bằng gì.'},
{t:2,q:'Khi nào vật nổi, lơ lửng, chìm?',
 k:'noi|lo lung|chim|so sanh|P FA',
 a:'Nổi: <code>F<sub>A</sub> > P</code> (d<sub>vật</sub> < d<sub>lỏng</sub>). Lơ lửng: <code>F<sub>A</sub> = P</code>. Chìm xuống đáy: <code>F<sub>A</sub> < P</code>, khi đó còn phản lực của đáy.'},
{t:2,q:'Vì sao tàu làm bằng thép nặng lại nổi?',
 k:'tau|thep|noi|rong|the tich chiem cho',
 a:'Vì tàu rỗng, thể tích phần chìm chiếm chỗ lớn nên trọng lượng riêng trung bình của cả tàu nhỏ hơn nước. So sánh phải là trọng lượng riêng trung bình, không phải của riêng thép.'},
{t:2,q:'Vì sao khi kéo vật ra khỏi nước lực kéo lại tăng dần?',
 k:'keo vat|ra khoi nuoc|luc keo tang|FA giam|cong bien thien',
 a:'Vì phần chìm giảm nên <code>F<sub>A</sub></code> giảm dần, lực kéo phải bù vào. Lực biến thiên tuyến tính theo độ sâu — công của nó bằng diện tích hình thang dưới đồ thị F–s.'},

/* ---------- 3. Năng lượng cơ ---------- */
{t:3,q:'Công thức tính công và khi nào công bằng 0?',
 k:'cong|A=Fscos|cong thuc|goc alpha|vuong goc',
 a:'<code>A = F·s·cos α</code>, α là góc giữa lực và độ dời. Công bằng 0 khi lực vuông góc với độ dời (α = 90°) — ví dụ trọng lực tác dụng lên vật chuyển động ngang, hoặc lực hướng tâm.'},
{t:3,q:'Công thức tính công suất?',
 k:'cong suat|P=A/t|P=Fv|oanh|giay',
 a:'<code>P = A/t = F·v</code>. Đơn vị oát (W). Với chuyển động đều, dùng <code>P = F·v</code> nhanh hơn nhiều so với tính công rồi chia thời gian.'},
{t:3,q:'Vì sao công của lực biến thiên bằng diện tích dưới đồ thị F–s?',
 k:'cong bien thien|dien tich|do thi|F-s|hinh thang|lo xo',
 a:'Vì chia quãng đường thành vô số đoạn nhỏ ds, mỗi đoạn công là F·ds — đúng bằng diện tích một dải mảnh dưới đồ thị. Với lực biến thiên bậc nhất: <code>A = ½(F<sub>1</sub>+F<sub>2</sub>)·s</code>; với lò xo: <code>A = ½kx<sup>2</sup></code>.'},
{t:3,q:'Máy cơ đơn giản có cho ta lợi về công không?',
 k:'may co don gian|loi cong|thiet cong|don bay|rong roc|mat phang nghieng',
 a:'Không. Được lợi bao nhiêu lần về lực thì thiệt bấy nhiêu lần về đường đi, công không đổi (bỏ qua ma sát). Đây là nội dung định luật về công.'},
{t:3,q:'Điều kiện cân bằng của đòn bẩy?',
 k:'don bay|can bang|F1d1|moment|diem tua',
 a:'<code>F<sub>1</sub>·d<sub>1</sub> = F<sub>2</sub>·d<sub>2</sub></code> với d là khoảng cách từ điểm tựa đến giá của lực (cánh tay đòn), không phải chiều dài thanh.'},
{t:3,q:'Cơ năng gồm những dạng nào?',
 k:'co nang|dong nang|the nang|gom',
 a:'<code>W = W<sub>đ</sub> + W<sub>t</sub></code> với <code>W<sub>đ</sub> = ½mv<sup>2</sup></code> và <code>W<sub>t</sub> = mgh</code> (mốc thế năng tại độ cao 0).'},
{t:3,q:'Bảo toàn cơ năng đúng khi nào?',
 k:'bao toan co nang|khi nao dung|ma sat|khong bao toan',
 a:'Khi vật chỉ chịu tác dụng của trọng lực và lực đàn hồi, bỏ qua ma sát và lực cản. Có ma sát thì <code>W<sub>sau</sub> − W<sub>đầu</sub> = A<sub>ms</sub> < 0</code>.'},
{t:3,q:'Động năng phụ thuộc vào khối lượng và vận tốc thế nào?',
 k:'dong nang|phu thuoc|binh phuong van toc|m v',
 a:'Tỉ lệ thuận với khối lượng, tỉ lệ với bình phương vận tốc: <code>W<sub>đ</sub> = ½mv<sup>2</sup></code>. Tăng vận tốc gấp đôi thì động năng gấp bốn — đây là lí do phanh gấp ở tốc độ cao lại nguy hiểm.'},
{t:3,q:'Thế năng có phụ thuộc mốc chọn không?',
 k:'the nang|moc|do cao|chon moc|mgh',
 a:'Có. Giá trị thế năng phụ thuộc mốc, nhưng độ biến thiên thế năng thì không. Vì vậy có thể chọn mốc tuỳ ý, miễn nhất quán trong cả bài.'},
{t:3,q:'Hiệu suất của mặt phẳng nghiêng tính thế nào?',
 k:'hieu suat|mat phang nghieng|H=Aich/Atp',
 a:'<code>H = A<sub>ích</sub>/A<sub>toàn phần</sub> = (P·h)/(F·l)</code>. Phần hao phí là công của lực ma sát: <code>A<sub>ms</sub> = F·l − P·h</code>.'},

/* ---------- 4. Quang hình ---------- */
{t:4,q:'Phát biểu định luật khúc xạ ánh sáng?',
 k:'khuc xa|dinh luat|sin i|sin r|chiec suat',
 a:'Tia khúc xạ nằm trong mặt phẳng tới và ở bên kia pháp tuyến; <code>n<sub>1</sub>·sin i = n<sub>2</sub>·sin r</code>. Đi từ môi trường chiết quang hơn sang kém hơn thì góc khúc xạ lớn hơn góc tới.'},
{t:4,q:'Khi nào xảy ra phản xạ toàn phần?',
 k:'phan xa toan phan|goc gioi han|i>igh|chiec suat',
 a:'Khi ánh sáng đi từ môi trường chiết quang hơn sang kém hơn và góc tới lớn hơn góc giới hạn: <code>i > i<sub>gh</sub></code> với <code>sin i<sub>gh</sub> = n<sub>2</sub>/n<sub>1</sub></code>.'},
{t:4,q:'Ảnh của vật qua thấu kính hội tụ khi vật nằm ngoài tiêu cự?',
 k:'thau kinh hoi tu|d>f|anh that|nguoc chieu|nho hon',
 a:'d > 2f: ảnh thật, ngược chiều, nhỏ hơn vật. d = 2f: ảnh thật, ngược chiều, bằng vật. f < d < 2f: ảnh thật, ngược chiều, lớn hơn vật.'},
{t:4,q:'Vật nằm trong tiêu cự của thấu kính hội tụ cho ảnh gì?',
 k:'trong tieu cu|d<f|anh ao|cung chieu|lon hon',
 a:'Ảnh ảo, cùng chiều, lớn hơn vật, nằm cùng phía với vật. Đây là nguyên lí của kính lúp.'},
{t:4,q:'Công thức thấu kính và quy ước dấu?',
 k:'cong thuc thau kinh|1/f|d|d phay|quy uoc dau',
 a:'<code>1/f = 1/d + 1/d′</code>, thấu kính hội tụ f > 0, phân kì f < 0; ảnh thật d′ > 0, ảnh ảo d′ < 0. Độ phóng đại <code>|k| = d′/d = A′B′/AB</code>.'},
{t:4,q:'Hệ hai thấu kính đồng trục giải thế nào?',
 k:'he hai thau kinh|dong truc|d2=a-d1|anh lien tiep',
 a:'Tính ảnh 1 làm vật cho thấu kính 2: <code>d<sub>2</sub> = a − d′<sub>1</sub></code> với a là khoảng cách hai kính. Nếu ảnh 1 nằm sau kính 2 thì d<sub>2</sub> âm (vật ảo).'},
{t:4,q:'Ba tia đặc biệt dùng để dựng ảnh qua thấu kính?',
 k:'dung anh|ba tia|tia song song|tia qua quang tam|tia qua tieu diem',
 a:'Tia song song trục chính → qua tiêu điểm ảnh; tia qua quang tâm → truyền thẳng; tia qua tiêu điểm vật → ló ra song song trục chính. Chỉ cần hai tia là đủ.'},
{t:4,q:'Góc lệch cực tiểu của lăng kính?',
 k:'lang kinh|goc lech|Dmin|2i-A|can bang',
 a:'Khi tia sáng đối xứng qua lăng kính: <code>D<sub>min</sub> = 2i − A</code>, lúc đó <code>r<sub>1</sub> = r<sub>2</sub> = A/2</code>.'},
{t:4,q:'Ảnh trên phim máy ảnh có tính chất gì?',
 k:'may anh|phim|anh that|nguoc chieu|nho hon',
 a:'Ảnh thật, ngược chiều, nhỏ hơn vật, hiện trên phim/cảm biến. Vật ở rất xa nên d lớn, ảnh cách quang tâm xấp xỉ tiêu cự.'},

/* ---------- 5. Điện ---------- */
{t:5,q:'Phát biểu định luật Ôm?',
 k:'dinh luat om|I=U/R|cuong do|cang hieu dien the|dien tro',
 a:'Cường độ dòng điện qua đoạn mạch tỉ lệ thuận với hiệu điện thế và tỉ lệ nghịch với điện trở: <code>I = U/R</code>.'},
{t:5,q:'Điện trở của dây dẫn phụ thuộc gì?',
 k:'dien tro day dan|R=rho l/S|chieu dai|tiet dien|vat lieu',
 a:'<code>R = ρ·l/S</code>: tỉ lệ thuận chiều dài, tỉ lệ nghịch tiết diện, phụ thuộc vật liệu qua điện trở suất ρ.'},
{t:5,q:'Mạch nối tiếp có đặc điểm gì?',
 k:'noi tiep|R=R1+R2|I bang nhau|U tong',
 a:'Cùng cường độ: <code>I = I<sub>1</sub> = I<sub>2</sub></code>; hiệu điện thế cộng lại: <code>U = U<sub>1</sub>+U<sub>2</sub></code>; <code>R = R<sub>1</sub>+R<sub>2</sub></code>. Hiệu điện thế chia theo điện trở.'},
{t:5,q:'Mạch song song có đặc điểm gì?',
 k:'song song|1/R|I tong|U bang nhau',
 a:'Cùng hiệu điện thế: <code>U = U<sub>1</sub> = U<sub>2</sub></code>; <code>I = I<sub>1</sub>+I<sub>2</sub></code>; <code>1/R = 1/R<sub>1</sub>+1/R<sub>2</sub></code>. Điện trở tương đương nhỏ hơn điện trở nhỏ nhất.'},
{t:5,q:'Công thức công suất điện và điện năng tiêu thụ?',
 k:'cong suat dien|P=UI|I2R|U2/R|dien nang|A=P t',
 a:'<code>P = U·I = I<sup>2</sup>R = U<sup>2</sup>/R</code>; điện năng <code>A = P·t</code> (1 kWh = 3,6.10<sup>6</sup> J).'},
{t:5,q:'Bóng đèn ghi 220V–60W nghĩa là gì?',
 k:'bong den|220v 60w|dinh muc|cong suat dinh muc|sang binh thuong',
 a:'220 V là hiệu điện thế định mức, 60 W là công suất định mức. Đèn sáng bình thường khi đặt đúng 220 V; khi đó <code>R<sub>đ</sub> = U<sub>đm</sub><sup>2</sup>/P<sub>đm</sub> = 806,7 Ω</code> và <code>I<sub>đm</sub> ≈ 0,273 A</code>.'},
{t:5,q:'Phát biểu định luật Jun–Lenxơ?',
 k:'jun lenxo|Q=I2Rt|nhiet luong|toa nhiet',
 a:'Nhiệt lượng toả ra trên dây dẫn tỉ lệ với bình phương cường độ, điện trở và thời gian: <code>Q = I<sup>2</sup>Rt</code>. Nếu tính bằng calo thì chia 4,18.'},
{t:5,q:'Mạch cầu cân bằng có điều kiện gì?',
 k:'mach cau|can bang|R1R4=R2R3|khong co dong dien|galvani',
 a:'<code>R<sub>1</sub>R<sub>4</sub> = R<sub>2</sub>R<sub>3</sub></code> (tích chéo bằng nhau). Khi đó không có dòng qua nhánh giữa, có thể bỏ nhánh đó để tính điện trở tương đương.'},
{t:5,q:'Cực trị công suất trên biến trở?',
 k:'cuc tri|cong suat lon nhat|bien tro|cauchy|Pmax|Rx=R0',
 a:'Với nguồn có điện trở trong R<sub>0</sub>, công suất trên biến trở cực đại khi <code>R<sub>x</sub> = R<sub>0</sub></code> và <code>P<sub>max</sub> = U<sup>2</sup>/(4R<sub>0</sub>)</code>.'},
{t:5,q:'Khi nào được chập hai điểm trong mạch điện?',
 k:'chap diem|chuyen mach|hai diem cung dien the|ve lai so do|ampe ke',
 a:'Khi hai điểm nối với nhau bằng dây dẫn (hoặc ampe kế lí tưởng) có điện trở không đáng kể — chúng cùng điện thế, chập lại không làm đổi dòng điện. Dùng để vẽ lại mạch cho dễ nhìn.'},
{t:5,q:'Ampe kế và vôn kế lí tưởng mắc thế nào?',
 k:'ampe ke|von ke|noi tiep|song song|ly tuong',
 a:'Ampe kế mắc nối tiếp với nhánh cần đo, điện trở rất nhỏ. Vôn kế mắc song song với đoạn cần đo, điện trở rất lớn. Mắc sai sẽ làm mạch bị nối tắt hoặc hở.'},

/* ---------- 6. Điện từ ---------- */
{t:6,q:'Quy tắc bàn tay trái dùng để làm gì?',
 k:'ban tay trai|luc dien tu|chieu dong dien|tu truong|chieu luc',
 a:'Xác định chiều lực điện từ: đặt bàn tay trái sao cho đường sức từ xuyên vào lòng bàn tay, chiều từ cổ tay đến ngón tay là chiều dòng điện, ngón tay cái choãi ra 90° chỉ chiều lực từ.'},
{t:6,q:'Quy tắc nắm tay phải dùng khi nào?',
 k:'nam tay phai|ong day|duong suc tu|chieu dong dien|nam cham dien',
 a:'Xác định chiều đường sức từ trong ống dây: nắm bàn tay phải sao cho bốn ngón theo chiều dòng điện, ngón cái choãi ra chỉ chiều đường sức từ bên trong ống dây (cũng là cực Bắc).'},
{t:6,q:'Làm sao tăng lực từ của nam châm điện?',
 k:'nam cham dien|tang luc tu|so vong|cuong do dong dien|loi sat',
 a:'Tăng số vòng dây, tăng cường độ dòng điện, hoặc dùng lõi sắt non thay vì lõi thép. Lõi thép giữ được từ tính sau khi ngắt điện.'},
{t:6,q:'Điều kiện xuất hiện dòng điện cảm ứng?',
 k:'cam ung|dong dien cam ung|dieu kien|duong suc bien thien',
 a:'Khi số đường sức từ xuyên qua tiết diện của cuộn dây biến thiên — bằng cách di chuyển nam châm, di chuyển cuộn dây, hoặc thay đổi dòng điện trong nam châm điện.'},
{t:6,q:'Vì sao phải tăng hiệu điện thế khi truyền tải điện đi xa?',
 k:'truyen tai|hao phi|tang hieu dien the|P2R/U2|may bien ap',
 a:'Công suất hao phí <code>P<sub>hp</sub> = P<sup>2</sup>R/U<sup>2</sup></code>. Tăng U lên n lần thì hao phí giảm n<sup>2</sup> lần — tăng 10 lần thì giảm 100 lần.'},
{t:6,q:'Máy biến áp hoạt động theo nguyên tắc nào?',
 k:'may bien ap|may bien the|U1/U2=n1/n2|hai cuon|hien tuong cam ung',
 a:'Dựa trên hiện tượng cảm ứng điện từ giữa hai cuộn dây có số vòng khác nhau: <code>U<sub>1</sub>/U<sub>2</sub> = n<sub>1</sub>/n<sub>2</sub></code>. Máy biến áp chỉ dùng với dòng xoay chiều.'},
{t:6,q:'Động cơ điện một chiều cấu tạo và nguyên lí?',
 k:'dong co dien mot chieu|cau tao|nguyen li|khung day|nam cham',
 a:'Gồm khung dây đặt trong từ trường của nam châm và bộ góp (cổ góp + chổi than) đổi chiều dòng điện mỗi nửa vòng. Lực điện từ tác dụng lên hai cạnh khung tạo mômen làm khung quay liên tục.'},
{t:6,q:'Dòng điện xoay chiều khác dòng một chiều ở đâu?',
 k:'xoay chieu|mot chieu|chieu dong dien|may phat|50hz',
 a:'Dòng xoay chiều đổi chiều liên tục (ở Việt Nam 50 Hz, đổi chiều 100 lần/s), dòng một chiều chỉ chạy một chiều. Dòng xoay chiều tạo ra được bằng máy phát xoay chiều và cần cho máy biến áp.'},

/* ---------- 7. Nhiệt ---------- */
{t:7,q:'Công thức tính nhiệt lượng và các đại lượng?',
 k:'nhiet luong|Q=mcΔt|nhiet dung rieng|c|do tang nhiet',
 a:'<code>Q = m·c·Δt</code>, m (kg), c là nhiệt dung riêng (J/kg.K) — của nước 4200, của nhôm 880, của đồng 380; Δt = t<sub>sau</sub> − t<sub>trước</sub>.'},
{t:7,q:'Viết phương trình cân bằng nhiệt?',
 k:'can bang nhiet|toa|thu|Q toa=Q thu|phuong trinh',
 a:'<code>ΣQ<sub>toả</sub> = ΣQ<sub>thu</sub></code> (bỏ qua hao phí). Nếu có hao phí: <code>Q<sub>toả</sub> = Q<sub>thu</sub> + Q<sub>hao phí</sub></code>. Vật nóng hơn toả, vật lạnh hơn thu.'},
{t:7,q:'Vì sao nước đá đang tan nhiệt độ không tăng dù vẫn nhận nhiệt?',
 k:'nuoc da|tan|0 do|nhiet do khong tang|an nhiet nong chay',
 a:'Nhiệt lượng nhận vào dùng để phá vỡ liên kết tinh thể, không làm tăng động năng trung bình của phân tử nên nhiệt độ giữ 0 °C. Đó là giai đoạn nằm ngang trên đồ thị nhiệt độ – thời gian: <code>Q = λm</code>.'},
{t:7,q:'Năng suất toả nhiệt của nhiên liệu dùng thế nào?',
 k:'nang suat toa nhiet|qm|nhien lieu|than|dau',
 a:'<code>Q = q·m</code> với q là năng suất toả nhiệt (J/kg). Nhiệt lượng này là Q<sub>toàn phần</sub> khi tính hiệu suất bếp hay động cơ.'},
{t:7,q:'Hiệu suất của bếp điện tính thế nào?',
 k:'hieu suat bep|H=Qich/Qtp|dun nuoc|hieu suat',
 a:'<code>H = Q<sub>ích</sub>/Q<sub>toàn phần</sub> = (mcΔt)/(P·t)</code>. Q<sub>toàn phần</sub> là điện năng bếp tiêu thụ, tính bằng công suất nhân thời gian.'},
{t:7,q:'Có mấy cách truyền nhiệt, khác nhau thế nào?',
 k:'dan nhiet|doi luu|buc xa nhiet|truyen nhiet',
 a:'Dẫn nhiệt (qua chất rắn, kim loại tốt nhất), đối lưu (qua chất lỏng/khí, có dòng chuyển động), bức xạ nhiệt (truyền được cả trong chân không, như Mặt Trời tới Trái Đất).'},
{t:7,q:'Hai vật trao đổi nhiệt đến khi nào thì dừng?',
 k:'trao doi nhiet|dung lai|can bang|cung nhiet do',
 a:'Đến khi nhiệt độ hai vật bằng nhau. Chú ý nếu một vật đang chuyển thể (nước đá tan) thì phải kiểm tra xem đá tan hết chưa rồi mới biện luận nhiệt độ cuối.'},

/* ---------- 8. Quang mở rộng ---------- */
{t:8,q:'Ảnh của vật qua gương phẳng có tính chất gì?',
 k:'guong phang|anh ao|khong hung duoc|doi xung|bang vat',
 a:'Ảnh ảo, không hứng được trên màn, lớn bằng vật, khoảng cách từ ảnh tới gương bằng khoảng cách từ vật tới gương, đối xứng nhau qua gương.'},
{t:8,q:'Hai gương phẳng hợp góc α cho bao nhiêu ảnh?',
 k:'hai guong|so anh|360/alpha|goc alpha|nhieu anh',
 a:'Nếu 360°/α là số nguyên chẵn: <code>n = 360°/α − 1</code>. Nếu lẻ thì số ảnh là 360°/α. Trường hợp α = 90° cho 3 ảnh.'},
{t:8,q:'Vì sao ảnh gương phẳng không hứng được trên màn?',
 k:'khong hung duoc|anh ao|chum tia phan xa|duong keo dai',
 a:'Vì các tia phản xạ từ gương không cắt nhau thật; đường kéo dài về phía sau gương mới cắt nhau, nên chỉ tạo ảnh ảo — mắt nhìn thấy như có vật ở sau gương.'},
{t:8,q:'Mắt cận thị là gì, sửa bằng kính nào?',
 k:'can thi|kính phan ki|OCv|nhin xa|sua tat',
 a:'Mắt cận nhìn rõ vật gần, không rõ vật xa vì ảnh hội tụ trước võng mạc. Sửa bằng thấu kính phân kì có tiêu cự <code>f = −OC<sub>v</sub></code> (kính sát mắt).'},
{t:8,q:'Mắt lão khác mắt cận ở điểm nào?',
 k:'mat lao|lao thi|phan ki|hoi tu|nhin gan',
 a:'Mắt lão mất khả năng điều tiết nhìn gần, điểm cực cận lùi ra xa; sửa bằng thấu kính hội tụ. Mắt cận thì ngược lại, phải dùng kính phân kì.'},
{t:8,q:'Số bội giác của kính lúp?',
 k:'kinh lup|boi giac|G=25/f|do phong dai',
 a:'<code>G = 25/f</code> với f tính bằng cm. Kính lúp thường có G từ 1,5× đến 20×; vật phải đặt trong tiêu cự để có ảnh ảo cùng chiều lớn hơn vật.'},
{t:8,q:'Ảnh qua thấu kính phân kì luôn có tính chất gì?',
 k:'phan ki|anh ao|cung chieu|nho hon|luon',
 a:'Luôn là ảnh ảo, cùng chiều, nhỏ hơn vật và nằm trong khoảng tiêu cự, bất kể vật đặt ở đâu.'},

/* ---------- 9. Ánh sáng & màu ---------- */
{t:9,q:'Ánh sáng trắng là gì?',
 k:'anh sang trang|hon hop|nhieu mau|quang pho',
 a:'Ánh sáng trắng là hỗn hợp của vô số ánh sáng đơn sắc có màu khác nhau. Có thể phân tích bằng lăng kính hoặc đĩa CD để thấy dải màu liên tục.'},
{t:9,q:'Hiện tượng tán sắc ánh sáng là gì?',
 k:'tan sac|lang kinh|dai mau|cau vong',
 a:'Là sự phân tách một chùm ánh sáng phức tạp thành các chùm sáng đơn sắc khác nhau khi khúc xạ qua lăng kính. Cầu vồng là tán sắc trong giọt nước.'},
{t:9,q:'Vì sao ban ngày lá cây màu xanh, ban đêm chiếu đèn đỏ lại thấy gần như đen?',
 k:'mau sac vat|la cay|xanh|den do|tan xa',
 a:'Vật tán xạ mạnh ánh sáng cùng màu với nó và hấp thụ các màu khác. Lá xanh tán xạ ánh sáng xanh nên dưới ánh sáng trắng thấy xanh; dưới ánh sáng đỏ nó hấp thụ hết nên thấy đen.'},
{t:9,q:'Có thể trộn các ánh sáng màu để được ánh sáng trắng không?',
 k:'tron anh sang|ba mau|do luc lam|trang|man hinh',
 a:'Có. Trộn ba ánh sáng màu đỏ, lục, lam (ba màu cơ bản) theo tỉ lệ thích hợp cho ánh sáng trắng. Đây là nguyên lí của màn hình màu.'},
{t:9,q:'Ánh sáng có những tác dụng gì?',
 k:'tac dung anh sang|nhiet|sinh hoc|quang dien|chup anh',
 a:'Tác dụng nhiệt (phơi nắng nóng lên), tác dụng sinh học (quang hợp, chữa bệnh), tác dụng quang điện (pin mặt trời, máy ảnh số).'},
{t:9,q:'Vì sao tờ giấy trắng nhìn dưới ánh sáng đỏ lại thành màu đỏ?',
 k:'to giay trang|duoi anh sang do|mau do|tan xa toan phan',
 a:'Tờ giấy trắng tán xạ tốt mọi ánh sáng màu, nên khi chỉ có ánh sáng đỏ chiếu vào thì nó tán xạ ánh sáng đỏ và mắt thấy tờ giấy đỏ.'},

/* ---------- 10. Bảo toàn năng lượng ---------- */
{t:10,q:'Phát biểu định luật bảo toàn và chuyển hoá năng lượng?',
 k:'bao toan nang luong|khong tu sinh|chuyen hoa|dinh luat',
 a:'Năng lượng không tự sinh ra và không tự mất đi, chỉ chuyển hoá từ dạng này sang dạng khác hoặc truyền từ vật này sang vật khác.'},
{t:10,q:'Vì sao hiệu suất luôn nhỏ hơn 100%?',
 k:'hieu suat|nho hon 100|hao phi|nhiet|ma sat',
 a:'Vì luôn có phần năng lượng chuyển thành dạng không mong muốn: nhiệt toả ra môi trường, ma sát, âm thanh, điện từ. Hiệu suất = năng lượng có ích / năng lượng toàn phần.'},
{t:10,q:'Năng lượng hao phí đi đâu?',
 k:'hao phi|di dau|nhiet|moi truong|khong mat',
 a:'Chuyển thành nhiệt năng toả ra môi trường và các dạng năng lượng khác (âm thanh, ánh sáng, sóng điện từ). Nó vẫn tồn tại, chỉ là không dùng được cho mục đích chính.'},
{t:10,q:'Động cơ nhiệt là gì?',
 k:'dong co nhiet|nhien lieu|hieu suat|A/Q',
 a:'Máy biến nhiệt năng của nhiên liệu thành cơ năng (động cơ ô tô, tàu hoả, máy hơi nước). Hiệu suất <code>H = A/Q<sub>nhiên liệu</sub></code>, thường chỉ 30–40%.'},
{t:10,q:'Năng lượng tái tạo gồm những dạng nào hay dùng ở lớp 9?',
 k:'tai tao|mat troi|gio|nuoc|sinh khoi',
 a:'Mặt trời (pin quang điện), gió (tuabin), nước (thuỷ điện), sinh khối. Đều bắt nguồn từ năng lượng Mặt Trời hoặc chuyển động của Trái Đất.'},

/* ---------- 11. Thực hành ---------- */
{t:11,q:'Vì sao đo tiêu cự bằng phương pháp Silbermann?',
 k:'silbermann|do tieu cu|phuong phap|L l|vi sao',
 a:'Vì không cần xác định quang tâm O, chỉ cần đo khoảng cách vật–màn L và dịch thấu kính để hai vị trí cho ảnh rõ cách nhau l, rồi tính <code>f = (L<sup>2</sup> − l<sup>2</sup>)/(4L)</code>. Sai số nhỏ hơn đo trực tiếp từ O tới F.'},
{t:11,q:'Vì sao không đo trực tiếp từ quang tâm tới tiêu điểm?',
 k:'khong do truc tiep|quang tam O|tieu diem F|kho tieu cu|sai so',
 a:'Vì quang tâm O và tiêu điểm F nằm bên trong thấu kính/không đánh dấu được chính xác. Silbermann chỉ đo trên băng quang học nên chính xác hơn.'},
{t:11,q:'Đo khối lượng riêng của một vật rắn không thấm nước?',
 k:'khoi luong rieng|D=m/V|binh chia do|luc ke|the tich',
 a:'Cân hoặc dùng lực kế để có m; dùng bình chia độ (hoặc bình tràn) để đo thể tích V bằng hiệu hai mức nước. <code>D = m/V</code>.'},
{t:11,q:'Sai số tuyệt đối và sai số tương đối khác nhau thế nào?',
 k:'sai so|tuyet doi|tuong doi|phan tram|do chinh xac',
 a:'Sai số tuyệt đối ΔA cùng đơn vị với A; sai số tương đối là ΔA/A (thường viết %), cho biết phép đo chính xác tới mức nào. Kết quả ghi A = Ā ± ΔA.'},
{t:11,q:'Khi đo tiêu cự cần bố trí thí nghiệm thế nào?',
 k:'bo tri|thau kinh hoi tu|vat sang|man chắn|bang quang hoc',
 a:'Đặt thấu kính giữa vật sáng và màn trên băng quang học, giữ vật và màn cố định cách nhau L > 4f, dịch thấu kính đến hai vị trí cho ảnh rõ nét.'},

/* ---------- 12. Đề thi & chiến thuật ---------- */
{t:12,q:'Nên phân bố thời gian thế nào trong bài thi tự luận?',
 k:'phan bo thoi gian|lam bai|thi|chien thuat|diem',
 a:'Đọc đề 5–10 phút và ghi nhanh hướng làm; làm câu dễ trước; mỗi câu dành thời gian theo số điểm (khoảng 1 phút cho 0,25 điểm). Dành 10 phút cuối soát đơn vị, dấu và kết luận.'},
{t:12,q:'Lỗi thường mất điểm trong bài Vật lí là gì?',
 k:'loi thuong gap|mat diem|don vi|dau|hinh ve|ket luan',
 a:'Thiếu đơn vị, sai dấu d′ (ảnh ảo), vẽ hình không ghi tia và ký hiệu, không kết luận, đổi đơn vị sai (cm sang m, g sang kg, phút sang giây), và làm tròn quá sớm ở bước trung gian.'},
{t:12,q:'Làm sao trình bày một bài quang hình cho đủ điểm?',
 k:'trinh bay|quang hinh|cham diem|hinh ve|tuong tu',
 a:'Vẽ hình đúng tỉ lệ với trục chính, quang tâm, tiêu điểm và các tia; ghi rõ ảnh thật/ảo; viết công thức thấu kính và công thức phóng đại; kết luận bằng câu trả lời có đơn vị.'}
];

/* =========================================================
   TRẮC NGHIỆM — 36 câu, 3 câu mỗi chủ đề
========================================================= */
window.QUIZ=[
{t:1,q:'Một xe đi 30 km với v = 30 km/h, rồi 30 km với v = 60 km/h. Vận tốc trung bình cả chặng là:',o:['40 km/h','45 km/h','50 km/h','35 km/h'],a:0,e:'Thời gian: 1 h + 0,5 h = 1,5 h; quãng đường 60 km ⇒ v_tb = 40 km/h. Trung bình cộng (45) là đáp án sai kinh điển.'},
{t:1,q:'Hai xe cách nhau 120 km chạy ngược chiều, vận tốc 40 km/h và 60 km/h. Sau bao lâu gặp nhau?',o:['2 h','1,2 h','3 h','2,4 h'],a:1,e:'t = s/(v₁+v₂) = 120/100 = 1,2 h.'},
{t:1,q:'Thuyền xuôi dòng 4 h, ngược dòng 6 h trên cùng quãng đường. Tỉ số vận tốc xuôi/ngược là:',o:['2/3','3/2','4/6 = 0,67 lần','Không xác định'],a:1,e:'Cùng s nên v tỉ lệ nghịch với t: v_xuôi/v_ngược = 6/4 = 1,5.'},

{t:2,q:'Ba bình có đáy bằng nhau, đựng cùng độ cao nước. Áp suất tại đáy:',o:['Bình to nhất lớn nhất','Bình hẹp nhất lớn nhất','Bằng nhau','Phụ thuộc thể tích nước'],a:2,e:'p = d·h, chỉ phụ thuộc độ sâu và trọng lượng riêng, không phụ thuộc hình dạng bình.'},
{t:2,q:'Vật có d_vật = 9000 N/m³ thả vào nước (d = 10000 N/m³). Vật sẽ:',o:['Chìm xuống đáy','Lơ lửng','Nổi, chìm một phần','Nổi hoàn toàn trên mặt'],a:2,e:'d_vật < d_nước nên nổi, phần chìm sao cho F_A = P ⇒ V_chìm/V_vật = 0,9.'},
{t:2,q:'Kéo một vật từ từ ra khỏi nước, lực kéo:',o:['Không đổi','Giảm dần','Tăng dần rồi bằng trọng lượng','Tăng rồi giảm'],a:2,e:'F_A giảm khi phần chìm giảm, nên lực kéo tăng dần đến khi vật ra hẳn thì bằng P.'},

{t:3,q:'Một lực 20 N kéo vật đi 5 m theo phương hợp với lực góc 60°. Công của lực là:',o:['100 J','50 J','86,6 J','0 J'],a:1,e:'A = F·s·cos60° = 20·5·0,5 = 50 J.'},
{t:3,q:'Công của lực đàn hồi khi lò xo k = 100 N/m giãn từ 0 đến 10 cm là:',o:['10 J','5 J','0,5 J','1 J'],a:2,e:'A = ½kx² = ½·100·0,1² = 0,5 J. Nhớ đổi cm sang m.'},
{t:3,q:'Vật rơi tự do từ độ cao h. Ở độ cao h/2, tỉ số động năng và thế năng là:',o:['1 : 1','2 : 1','1 : 2','4 : 1'],a:0,e:'Bảo toàn cơ năng: W_t = mg·h/2, W_đ = mg·h − mg·h/2 = mg·h/2 ⇒ bằng nhau.'},

{t:4,q:'Vật đặt cách thấu kính hội tụ f = 10 cm một khoảng 30 cm. Ảnh cách kính:',o:['15 cm','20 cm','30 cm','12 cm'],a:0,e:'1/d′ = 1/f − 1/d = 1/10 − 1/30 = 2/30 ⇒ d′ = 15 cm, ảnh thật ngược chiều, nhỏ hơn vật.'},
{t:4,q:'Ảnh của vật qua thấu kính phân kì luôn:',o:['Thật, ngược chiều','Ảo, cùng chiều, nhỏ hơn','Ảo, cùng chiều, lớn hơn','Thật, cùng chiều'],a:1,e:'Phân kính luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật và nằm trong khoảng tiêu cự.'},
{t:4,q:'Góc giới hạn phản xạ toàn phần khi ánh sáng từ nước (n = 4/3) ra không khí xấp xỉ:',o:['41,8°','48,6°','53,1°','62,7°'],a:1,e:'sin i_gh = 1/(4/3) = 0,75 ⇒ i_gh ≈ 48,6°.'},

{t:5,q:'Hai điện trở 6 Ω và 3 Ω mắc song song. Điện trở tương đương là:',o:['9 Ω','4,5 Ω','2 Ω','1,5 Ω'],a:2,e:'1/R = 1/6 + 1/3 = 1/2 ⇒ R = 2 Ω, nhỏ hơn điện trở nhỏ nhất.'},
{t:5,q:'Bóng đèn 220 V – 100 W có điện trở xấp xỉ:',o:['220 Ω','484 Ω','48,4 Ω','100 Ω'],a:1,e:'R = U²/P = 220²/100 = 484 Ω.'},
{t:5,q:'Trong mạch cầu cân bằng, điều kiện là:',o:['R₁ + R₄ = R₂ + R₃','R₁R₄ = R₂R₃','R₁/R₂ = R₃/R₄','R₁R₂ = R₃R₄'],a:1,e:'Tích hai điện trở chéo bằng nhau thì không có dòng qua nhánh giữa.'},

{t:6,q:'Muốn giảm công suất hao phí trên đường dây 100 lần, phải:',o:['Tăng U 100 lần','Tăng U 10 lần','Giảm R 100 lần','Tăng I 10 lần'],a:1,e:'P_hp tỉ lệ nghịch với U², nên tăng U 10 lần là đủ.'},
{t:6,q:'Máy biến áp có n₁ = 1000 vòng, n₂ = 50 vòng, U₁ = 220 V. U₂ bằng:',o:['11 V','22 V','44 V','4,4 V'],a:0,e:'U₂ = U₁·n₂/n₁ = 220·50/1000 = 11 V.'},
{t:6,q:'Dòng điện cảm ứng xuất hiện khi:',o:['Nam châm đứng yên cạnh cuộn dây','Số đường sức từ qua cuộn dây biến thiên','Cuộn dây nằm trong từ trường mạnh','Có dòng điện một chiều chạy qua'],a:1,e:'Cần sự biến thiên số đường sức từ qua tiết diện cuộn dây, không chỉ cần có từ trường.'},

{t:7,q:'Cần bao nhiêu nhiệt để đun 2 kg nước từ 20 °C đến 100 °C (c = 4200)?',o:['672 kJ','336 kJ','840 kJ','168 kJ'],a:0,e:'Q = mcΔt = 2·4200·80 = 672 000 J.'},
{t:7,q:'Thả 100 g nước đá 0 °C vào 1 kg nước 40 °C (λ = 3,4.10⁵ J/kg). Nhiệt độ cuối:',o:['0 °C, đá còn dư','0 °C, đá tan hết','khoảng 6 °C','khoảng 20 °C'],a:2,e:'Nhiệt đá cần để tan 34 000 J; nước toả khi giảm 40 °C là 168 000 J ⇒ đá tan hết, nước ấm lên khoảng 6,5 °C.'},
{t:7,q:'Trên đồ thị nhiệt độ – thời gian của nước đá được đun, đoạn nằm ngang ứng với:',o:['Nước đang nóng lên','Nước đá đang tan','Nước đang sôi','Hơi nước ngưng tụ'],a:1,e:'Nhiệt nhận vào dùng cho quá trình chuyển thể nên nhiệt độ không đổi.'},

{t:8,q:'Người cao 1,7 m đứng cách gương phẳng 1 m. Ảnh cách người:',o:['1 m','2 m','0,85 m','3,4 m'],a:1,e:'Ảnh cách gương 1 m về phía sau ⇒ cách người 2 m.'},
{t:8,q:'Mắt cận có điểm cực viễn 50 cm. Kính sửa (sát mắt) có tiêu cự:',o:['+50 cm','−50 cm','+25 cm','−5 cm'],a:1,e:'Cần thấu kính phân kì f = −OC_v = −50 cm để ảnh của vật ở vô cực hiện tại cực viễn.'},
{t:8,q:'Kính lúp ghi 5× có tiêu cự:',o:['5 cm','10 cm','2,5 cm','25 cm'],a:0,e:'G = 25/f ⇒ f = 25/5 = 5 cm.'},

{t:9,q:'Chiếu ánh sáng đỏ vào một vật màu xanh lá. Ta thấy vật màu:',o:['Đỏ','Xanh lá','Đen','Vàng'],a:2,e:'Vật xanh hấp thụ ánh sáng đỏ, không tán xạ màu nào tới mắt nên thấy đen.'},
{t:9,q:'Hiện tượng tán sắc xảy ra khi ánh sáng trắng truyền qua:',o:['Gương phẳng','Lăng kính','Thấu kính phẳng','Bản thuỷ tinh song song'],a:1,e:'Lăng kính làm các đơn sắc lệch khác nhau nên tách thành dải màu.'},
{t:9,q:'Tác dụng nào của ánh sáng dùng trong pin mặt trời?',o:['Tác dụng nhiệt','Tác dụng sinh học','Tác dụng quang điện','Tác dụng hoá học'],a:2,e:'Pin mặt trời biến quang năng trực tiếp thành điện năng — tác dụng quang điện.'},

{t:10,q:'Một động cơ nhận 5000 J từ nhiên liệu, sinh công 1500 J. Hiệu suất là:',o:['15%','30%','33%','70%'],a:1,e:'H = 1500/5000 = 30%. Phần còn lại thành nhiệt toả ra.'},
{t:10,q:'Trong một hệ kín, năng lượng:',o:['Mất dần do ma sát','Không đổi về tổng nhưng đổi dạng','Tăng lên','Chỉ bảo toàn khi không có nhiệt'],a:1,e:'Định luật bảo toàn: tổng năng lượng không đổi, chỉ chuyển hoá giữa các dạng.'},
{t:10,q:'Năng lượng hao phí của bóng đèn sợi đốt chủ yếu là:',o:['Âm thanh','Nhiệt','Hoá năng','Cơ năng'],a:1,e:'Bóng sợi đốt biến phần lớn điện năng thành nhiệt, chỉ một ít thành ánh sáng.'},

{t:11,q:'Trong phương pháp Silbermann, f được tính bằng:',o:['L/4','(L² − l²)/(4L)','(L − l)/2','L·l/4'],a:1,e:'Công thức Bessel/Silbermann: f = (L² − l²)/(4L), với L > 4f.'},
{t:11,q:'Để đo được hai vị trí ảnh rõ, khoảng cách vật – màn phải:',o:['L < f','L = 2f','L > 4f','L tuỳ ý'],a:2,e:'Điều kiện có hai vị trí thấu kính cho ảnh rõ là L > 4f.'},
{t:11,q:'Đo thể tích vật rắn bằng bình chia độ, cần đọc:',o:['Một mức nước','Hiệu hai mức nước','Mực nước chia khối lượng','Thể tích bình'],a:1,e:'V = V₂ − V₁, chênh lệch mức nước trước và sau khi thả vật.'},

{t:12,q:'Trong bài tự luận, câu khó nên làm:',o:['Đầu tiên','Sau khi làm câu dễ','Bỏ qua hoàn toàn','Cuối giờ dù chưa làm câu khác'],a:1,e:'Làm câu chắc điểm trước, câu khó sau; nhưng đừng bỏ trắng — ghi hướng làm vẫn có điểm.'},
{t:12,q:'Kết quả ảnh ảo qua thấu kính, giá trị d′ nên ghi:',o:['dương','âm','bằng 0','không cần ghi'],a:1,e:'Theo quy ước dấu, ảnh ảo có d′ < 0; nếu dùng công thức 1/f = 1/d + 1/d′ thì phải giữ dấu âm.'},
{t:12,q:'Đơn vị nào cần đổi khi tính công suất điện?',o:['W sang J','kW sang W, phút sang giây','cm sang m','kg sang g'],a:1,e:'Công suất dùng W, thời gian dùng giây; 1 kW = 1000 W, 1 h = 3600 s khi tính A theo jun.'}
];


/* ---- nội dung 2 ---- */
/* =========================================================
   NỘI DUNG MỞ RỘNG
   1. QA_EXTRA   — 60 câu hỏi đáp
   2. QUIZ_EXTRA — 58 câu, 4 dạng: mcq / multi / tf / num
   3. SOLVE      — 16 bài giải mẫu theo từng bước
========================================================= */

/* ---------- 1. HỎI ĐÁP ---------- */
window.QA_EXTRA=[
/* T1 */
{t:1,q:'Một xe đi nửa quãng đường đầu với 20 km/h, nửa sau 30 km/h. Vận tốc trung bình là bao nhiêu?',
 k:'van toc trung binh|hai nua|20 30|24|tinh toan',
 a:'Không phải 25. Gọi mỗi nửa là s: <code>v<sub>tb</sub> = 2s/(s/20 + s/30) = 2/(1/20+1/30) = 24 km/h</code>. Vì thời gian hai nửa khác nhau.'},
{t:1,q:'Hai xe cùng xuất phát, một xe đi trước 30 phút. Muốn đuổi kịp thì cần điều kiện gì?',
 k:'duoi kip|xuat phat truoc|30 phut|dieu kien|cung chieu',
 a:'Xe sau phải có vận tốc lớn hơn. Quãng đường xe trước đã đi là <code>s<sub>0</sub> = v<sub>1</sub>·0,5</code>; thời gian đuổi kịp tính từ lúc xe sau xuất phát: <code>t = s<sub>0</sub>/(v<sub>2</sub>−v<sub>1</sub>)</code>.'},
{t:1,q:'Đồ thị quãng đường – thời gian của chuyển động đều có dạng gì?',
 k:'do thi|quang duong thoi gian|duong thang|do doc|van toc',
 a:'Là đường thẳng qua gốc toạ độ; độ dốc của đường thẳng chính là vận tốc. Đường càng dốc thì vật chuyển động càng nhanh.'},
{t:1,q:'Khi nói "xe chạy 60 km/h" thì con số đó là vận tốc gì?',
 k:'60 km h|van toc trung binh|toc ke|thuc te',
 a:'Thường là vận tốc trung bình của cả hành trình hoặc giá trị hiển thị tức thời trên tốc kế. Trong đề bài, nếu không nói "tức thời" thì hiểu là trung bình trên đoạn đường đó.'},
{t:1,q:'Làm sao biết một bài chuyển động cần dùng công thức cộng vận tốc?',
 k:'cong van toc|thuyen|xe lua|nguoi di tren tau|moc',
 a:'Khi có hai hệ quy chiếu chuyển động với nhau: thuyền trên dòng nước, người đi trên tàu, máy bay gặp gió. Khi đó <code>v<sub>13</sub> = v<sub>12</sub> + v<sub>23</sub></code> (cộng vectơ).'},

/* T2 */
{t:2,q:'Vì sao ấm trà có vòi cao hơn thân lại không tràn?',
 k:'am tra|voi|binh thong nhau|mat thoang|do cao',
 a:'Vì vòi và thân ấm là hai nhánh của bình thông nhau: nước dâng tới cùng một mặt phẳng ngang. Vòi chỉ tràn khi mực nước trong ấm cao hơn miệng vòi.'},
{t:2,q:'Áp kế đo áp suất khí quyển bằng cách nào?',
 k:'ap ke|khi quyen|torrixen|thuy ngan|760mm',
 a:'Dùng ống Torricelli: ống thuỷ tinh dài đầy thuỷ ngân dốc ngược trong chậu. Cột thuỷ ngân còn lại cao khoảng 76 cm ở mực nước biển, tương đương 101 300 Pa.'},
{t:2,q:'Vì sao vật có hình dáng khác nhau vẫn có thể nổi như nhau?',
 k:'hinh dang|noi|the tich chiem cho|trong luong rieng trung binh',
 a:'Vì điều quyết định là trọng lượng riêng trung bình của cả vật so với chất lỏng, tức tỉ số P/V. Cùng khối lượng, vật nào chiếm thể tích lớn hơn thì dễ nổi hơn.'},
{t:2,q:'Khi vật chìm hoàn toàn trong nước, đặt sâu hơn thì lực đẩy Archimedes có đổi không?',
 k:'chim hoan toan|do sau|FA khong doi|the tich',
 a:'Không đổi, vì <code>F<sub>A</sub> = d·V<sub>chìm</sub></code> và thể tích phần chìm đã bằng cả vật. Áp suất tác dụng lên vật thì vẫn tăng theo độ sâu.'},
{t:2,q:'Làm sao xác định khối lượng riêng của một vật nổi?',
 k:'vat noi|khoi luong rieng|cach do|phan chim',
 a:'Đo phần thể tích chìm V<sub>chìm</sub> và thể tích toàn phần V. Khi nổi: <code>D<sub>vật</sub> = D<sub>lỏng</sub>·V<sub>chìm</sub>/V</code>.'},

/* T3 */
{t:3,q:'Công của trọng lực khi vật đi lên và đi xuống khác dấu thế nào?',
 k:'trong luc|cong am|cong duong|di len|di xuong',
 a:'Đi xuống: trọng lực cùng chiều chuyển động nên <code>A = mgh > 0</code>. Đi lên: ngược chiều nên <code>A = −mgh < 0</code> (công cản). Tổng công của trọng lực trên đường đi kín bằng 0.'},
{t:3,q:'Vì sao nói công suất mới là đại lượng đánh giá máy làm việc nhanh hay chậm?',
 k:'cong suat|danh gia|nhanh cham|may|so sanh',
 a:'Vì hai máy có thể sinh cùng một công nhưng thời gian khác nhau. Công suất <code>P = A/t</code> cho biết công sinh ra trong một giây, mới so sánh được tốc độ làm việc.'},
{t:3,q:'Khi vật trượt trên mặt phẳng nghiêng có ma sát, năng lượng đã chuyển hoá thế nào?',
 k:'mat phang nghieng|ma sat|chuyen hoa|nhiet|the nang',
 a:'Thế năng giảm, chia thành động năng và nhiệt năng do ma sát: <code>mgh = ½mv<sup>2</sup> + F<sub>ms</sub>·l</code>. Ma sát ăn bớt phần năng lượng có ích.'},
{t:3,q:'Con lắc đơn dao động: cơ năng bảo toàn nhưng động năng biến thiên thế nào?',
 k:'con lac|dao dong|co nang|dong nang|vi tri can bang',
 a:'Động năng lớn nhất ở vị trí cân bằng (thế năng nhỏ nhất), bằng 0 ở hai biên. Động năng và thế năng chuyển hoá qua lại nhưng tổng không đổi nếu bỏ qua ma sát.'},
{t:3,q:'Cần cẩu nâng vật 2 tấn lên 10 m trong 20 s. Công suất tối thiểu là bao nhiêu?',
 k:'can cau|2 tan|10m|20s|cong suat|tinh',
 a:'<code>A = mgh = 2000·10·10 = 200 000 J</code>; <code>P = A/t = 10 000 W = 10 kW</code>. Thực tế cần lớn hơn vì có hao phí.'},

/* T4 */
{t:4,q:'Vì sao ảnh qua thấu kính hội tụ lại ngược chiều?',
 k:'nguoc chieu|vi sao|anh that|tia|quang tam',
 a:'Vì tia qua quang tâm truyền thẳng: phần trên của vật nằm phía trên trục chính cho ảnh nằm phía dưới trục chính. Hai tia cắt nhau ở phía đối diện nên ảnh bị đảo.'},
{t:4,q:'Khi vật tiến lại gần thấu kính hội tụ (vẫn ngoài tiêu cự), ảnh thay đổi thế nào?',
 k:'tien lai gan|anh|xa hon|lon hon|thay doi',
 a:'Ảnh thật dịch ra xa thấu kính và lớn dần. Khi d giảm từ ∞ về f thì d′ tăng từ f đến ∞, độ phóng đại tăng theo.'},
{t:4,q:'Vì sao đặt vật trong tiêu cự lại không hứng được ảnh trên màn?',
 k:'trong tieu cu|khong hung duoc|anh ao|man',
 a:'Vì các tia ló phân kì, không cắt nhau ở phía sau thấu kính. Đường kéo dài ngược chiều mới cắt nhau, tạo ảnh ảo — màn đặt ở đâu cũng không nhận được.'},
{t:4,q:'Chiết suất của nước là 4/3 nghĩa là gì?',
 k:'chiec suat|4/3|n=c/v|y nghia|nuoc',
 a:'Nghĩa là ánh sáng truyền trong nước chậm hơn trong chân không 4/3 lần: <code>n = c/v</code>. Từ đó tính được vận tốc ánh sáng trong nước ≈ 225 000 km/s.'},
{t:4,q:'Hệ hai thấu kính ghép sát nhau (a ≈ 0) tính tiêu cự thế nào?',
 k:'he hai thau kinh|ghep sat|a=0|tieu cu tuong duong',
 a:'Cộng nghịch đảo tiêu cự: <code>1/f = 1/f<sub>1</sub> + 1/f<sub>2</sub></code>. Thấu kính hội tụ có f > 0, phân kì f < 0, nên ghép sát có thể triệt tiêu nhau.'},

/* T5 */
{t:5,q:'Vì sao bóng đèn dây tóc có điện trở lớn hơn nhiều so với dây nối?',
 k:'bong den|dien tro lon|day toc|day noi|vi sao',
 a:'Vì dây tóc làm bằng vonfram có điện trở suất lớn, rất mảnh và dài; dây nối bằng đồng, to và ngắn. Điện trở lớn nên toả nhiệt nhiều và phát sáng.'},
{t:5,q:'Mắc hai bóng đèn khác công suất nối tiếp: bóng nào sáng hơn?',
 k:'noi tiep|sang hon|cong suat|cung dong dien|R lon',
 a:'Bóng có điện trở lớn hơn sáng hơn, vì cùng cường độ dòng điện nên <code>P = I<sup>2</sup>R</code>. Với bóng ghi cùng hiệu điện thế, bóng công suất nhỏ hơn có điện trở lớn hơn.'},
{t:5,q:'Vì sao mạch điện trong nhà mắc song song?',
 k:'trong nha|song song|vi sao|dung cu doc lap|220v',
 a:'Để mỗi thiết bị hoạt động độc lập với cùng hiệu điện thế 220 V. Tắt một thiết bị không ảnh hưởng thiết bị khác, và có thể bật tắt riêng.'},
{t:5,q:'Điện trở tương đương của đoạn mạch song song so với các điện trở thành phần thế nào?',
 k:'tuong duong|song song|nho hon|so sanh',
 a:'Luôn nhỏ hơn điện trở nhỏ nhất trong mạch. Càng mắc thêm nhánh song song, điện trở tương đương càng giảm và dòng tổng càng tăng.'},
{t:5,q:'Vì sao không được mắc ampe kế song song với bóng đèn?',
 k:'ampe ke|song song|nguy hiem|noi tat|chay',
 a:'Vì ampe kế có điện trở rất nhỏ, mắc song song sẽ nối tắt bóng đèn và gây dòng điện rất lớn, có thể cháy ampe kế và nguồn.'},

/* T6 */
{t:6,q:'Vì sao lõi nam châm điện dùng sắt non chứ không phải thép?',
 k:'loi sat|sat non|thep|nam cham dien|tu tinh du',
 a:'Sắt non nhiễm từ mạnh nhưng mất từ tính ngay khi ngắt điện, phù hợp làm nam châm điện đóng cắt. Thép giữ từ tính lâu nên dùng làm nam châm vĩnh cửu.'},
{t:6,q:'Từ trường của ống dây có dòng điện giống từ trường của vật gì?',
 k:'ong day|tu truong|nam cham thang|dau cuc',
 a:'Giống từ trường của một nam châm thẳng: một đầu là cực Bắc, một đầu là cực Nam. Đổi chiều dòng điện thì đổi cực.'},
{t:6,q:'Vì sao máy biến áp không dùng được với dòng một chiều?',
 k:'may bien ap|mot chieu|khong dung duoc|tu thong bien thien',
 a:'Vì dòng một chiều tạo từ thông không đổi trong lõi, không có sự biến thiên nên không sinh dòng cảm ứng ở cuộn thứ cấp. Máy biến áp cần dòng xoay chiều.'},
{t:6,q:'Máy phát điện xoay chiều biến đổi năng lượng thế nào?',
 k:'may phat|bien doi|co nang|dien nang|roto',
 a:'Biến cơ năng (quay rôto) thành điện năng. Rôto là nam châm quay trong cuộn dây, làm số đường sức qua cuộn biến thiên tuần hoàn.'},
{t:6,q:'Vì sao đường dây cao thế nguy hiểm dù chỉ tiếp xúc gián tiếp?',
 k:'cao the|nguy hiem|dien giat|khoang cach|cach dien',
 a:'Vì hiệu điện thế hàng trăm kV, điện trường mạnh có thể gây phóng điện qua không khí khi lại gần. Khoảng cách an toàn phải rất lớn, không chỉ tránh chạm dây.'},

/* T7 */
{t:7,q:'Vì sao nước biển lâu nóng hơn nước trong hồ?',
 k:'nuoc bien|nong cham|nhiet dung rieng|khoi luong|muoi',
 a:'Do khối lượng nước lớn và nhiệt dung riêng của nước cao (4200 J/kg.K), cần rất nhiều nhiệt để tăng 1 °C. Nước biển còn có muối làm thay đổi nhiệt dung và nhiệt độ sôi.'},
{t:7,q:'Vì sao khi đun nước, nước nóng đối lưu thành dòng?',
 k:'doi luu|dun nuoc|dong|noi len|lanh xuong',
 a:'Lớp nước dưới nóng lên, nở ra, khối lượng riêng giảm nên nổi lên; lớp lạnh phía trên chìm xuống tạo dòng đối lưu làm nước nóng đều.'},
{t:7,q:'Tại sao mùa đông mặc áo len lại ấm?',
 k:'ao len|mua dong|am|dan nhiet|khong khi',
 a:'Len dẫn nhiệt kém và giữ lớp không khí giữa các sợi, ngăn nhiệt truyền từ cơ thể ra ngoài. Áo không sinh nhiệt, chỉ giảm mất nhiệt.'},
{t:7,q:'Khi tính cân bằng nhiệt có vật chuyển thể, cần kiểm tra gì trước?',
 k:'chuyen the|kiem tra|nuoc da tan het|bien luan|nhiet do cuoi',
 a:'So sánh nhiệt lượng cần để vật chuyển thể hết với nhiệt lượng vật kia có thể toả ra. Nếu thiếu thì nhiệt độ cuối dừng ở nhiệt độ chuyển thể; nếu đủ mới tính tiếp nhiệt độ tăng.'},
{t:7,q:'Vì sao nắp ấm đậy kín nước sôi lâu hơn?',
 k:'nap am|day kin|lau soi|bay hoi|hao phi',
 a:'Vì giảm bay hơi — bay hơi lấy nhiệt từ khối nước nên làm nguội. Đậy nắp giữ hơi, giảm hao phí nhiệt ra không khí.'},

/* T8 */
{t:8,q:'Vì sao gương chiếu hậu ô tô dùng gương lồi?',
 k:'guong loi|chieu hau|o to|vung nhin thay|anh nho',
 a:'Gương cầu lồi cho vùng nhìn thấy rộng hơn gương phẳng cùng kích thước, dù ảnh nhỏ hơn. Ưu tiên quan sát phía sau hơn là kích thước ảnh.'},
{t:8,q:'Mắt viễn thị khác mắt lão ở điểm nào?',
 k:'vien thi|lao thi|khac nhau|hoi tu|diem cuc can',
 a:'Cả hai đều dùng kính hội tụ. Viễn thị là tật bẩm sinh, ảnh hội tụ sau võng mạc kể cả khi nhìn xa. Lão thị là do tuổi, mất khả năng điều tiết nhìn gần, nhìn xa vẫn rõ.'},
{t:8,q:'Vì sao khi chụp ảnh, người ta thường đứng xa để chụp toàn thân?',
 k:'chup anh|toan than|dung xa|tieu cu|anh nho',
 a:'Với tiêu cự cố định, muốn ảnh nhỏ lại cho vừa khung hình thì phải tăng d: <code>d′ = df/(d−f)</code> tiến dần về f và ảnh nhỏ đi.'},
{t:8,q:'Muốn quan sát một vật nhỏ, nên chọn kính lúp có bội giác lớn hay nhỏ?',
 k:'kinh lup|boi giac|chon|quan sat|f nho',
 a:'Chọn bội giác lớn, tức tiêu cự nhỏ (<code>G = 25/f</code>). Nhưng bội giác quá lớn làm vùng nhìn thấy hẹp và ảnh méo, nên thực tế dùng 2×–10×.'},
{t:8,q:'Ảnh của vật qua gương phẳng có hứng được bằng màn không? Vì sao?',
 k:'guong phang|hung duoc|anh ao|vi sao|man',
 a:'Không. Các tia phản xạ từ gương là chùm phân kì, đường kéo dài về sau gương mới cắt nhau, nên ảnh là ảnh ảo.'},

/* T9 */
{t:9,q:'Vì sao bầu trời màu xanh còn hoàng hôn màu đỏ?',
 k:'bau troi xanh|hoang hon|tan xa|mau do|anh sang',
 a:'Ánh sáng xanh bị tán xạ mạnh trong khí quyển nên mắt nhận xanh khi nhìn lên. Khi Mặt Trời thấp, ánh sáng đi qua lớp khí dày, phần xanh bị tán xạ hết, còn đỏ đi tới mắt.'},
{t:9,q:'Vì sao vật màu đen hấp thụ nhiều năng lượng ánh sáng?',
 k:'mau den|hap thu|nang luong|nong|anh sang',
 a:'Vật đen hấp thụ hầu hết các ánh sáng tới và tán xạ rất ít, nên nhận nhiều năng lượng và nóng lên nhanh hơn vật sáng màu.'},
{t:9,q:'Có thể tạo ánh sáng trắng bằng cách trộn hai màu không?',
 k:'tron hai mau|trang|do luc|bo sung|man hinh',
 a:'Có. Hai màu gọi là bổ sung cho nhau khi trộn lại thành trắng, ví dụ đỏ và lục lam. Ba màu cơ bản đỏ – lục – lam trộn theo tỉ lệ thích hợp cũng cho trắng.'},
{t:9,q:'Vì sao phim ảnh cũ phải chụp trong buồng tối đỏ?',
 k:'phim anh|buong toi do|anh sang do|hong phim',
 a:'Phim nhạy với ánh sáng xanh và tím, ít nhạy với đỏ, nên đèn đỏ không làm hỏng phim. Đây là ứng dụng của việc phân biệt màu ánh sáng theo bước sóng.'},
{t:9,q:'Ánh sáng có bị đổi màu khi truyền qua môi trường trong suốt không?',
 k:'truyen qua|doi mau|trong suot|chiec suat',
 a:'Không đổi tần số nên không đổi màu; chỉ đổi vận tốc và đổi hướng. Màu của một ánh sáng đơn sắc được quyết định bởi tần số.'},

/* T10 */
{t:10,q:'Vì sao không thể chế tạo động cơ có hiệu suất 100%?',
 k:'hieu suat 100|dong co|ma sat|nhiet|khong the',
 a:'Vì luôn có ma sát, toả nhiệt ra môi trường và tổn thất khác. Nhiệt sinh ra không được dùng hữu ích nên hiệu suất luôn nhỏ hơn 1.'},
{t:10,q:'Khi phanh xe, năng lượng đi đâu?',
 k:'phanh xe|nang luong|nhiet|ma sat|dien nang',
 a:'Động năng chuyển thành nhiệt ở má phanh và đĩa phanh (một phần thành âm thanh). Với xe điện, phần lớn được thu hồi thành điện năng (phanh tái sinh).'},
{t:10,q:'Năng lượng của bóng đèn LED so với bóng sợi đốt về hiệu suất?',
 k:'led|soi dot|hieu suat|anh sang|nhiet',
 a:'LED biến phần lớn điện năng thành ánh sáng nên hiệu suất cao hơn nhiều lần. Bóng sợi đốt chỉ khoảng 5% thành ánh sáng, còn lại là nhiệt.'},
{t:10,q:'Vì sao nói năng lượng của thức ăn cũng cuối cùng thành nhiệt?',
 k:'thuc an|hoa nang|nhiet|co the|chuyen hoa',
 a:'Hoá năng trong thức ăn chuyển thành cơ năng và nhiệt năng trong cơ thể, cuối cùng toả ra môi trường. Năng lượng chỉ đổi dạng, không mất đi.'},
{t:10,q:'Vì sao hiệu suất của quạt điện lại thấp hơn động cơ công nghiệp?',
 k:'quat dien|hieu suat|dong co|hao phi|cong suat nho',
 a:'Động cơ nhỏ có tỉ lệ tổn thất ma sát và toả nhiệt cao hơn so với công suất hữu ích. Máy lớn có thiết kế tối ưu hơn nên hiệu suất cao hơn.'},

/* T11 */
{t:11,q:'Vì sao trong thí nghiệm đo tiêu cự phải để vật sáng và màn song song?',
 k:'thí nghiem|do tieu cu|song song|vat sang|man',
 a:'Để trục chính vuông góc với mặt phẳng vật và màn, nhờ đó ảnh rõ nét và khoảng cách L đo đúng dọc theo trục chính.'},
{t:11,q:'Khi đo nhiều lần nên xử lý số liệu thế nào?',
 k:'do nhieu lan|trung binh|so lieu|sai so|ket qua',
 a:'Tính giá trị trung bình cộng của các lần đo, rồi tính sai số tuyệt đối trung bình. Ghi kết quả dạng <code>A = Ā ± ΔA</code> kèm đơn vị.'},
{t:11,q:'Vì sao cần đo độ dài bằng thước có ĐCNN nhỏ hơn?',
 k:'docnn|thuoc|do dai|do chinh xac|sai so',
 a:'ĐCNN nhỏ nghĩa là thước chia vạch mịn hơn, đọc được giá trị chi tiết hơn nên sai số dụng cụ nhỏ hơn. Sai số tuyệt đối không thể nhỏ hơn nửa ĐCNN.'},
{t:11,q:'Làm sao đo tiêu cự nếu chỉ có thấu kính và một vật ở rất xa?',
 k:'tieu cu|vat o xa|mat troi|anh|f',
 a:'Hứng ảnh của vật ở xa (Mặt Trời, đèn đường) lên màn; khi ảnh rõ nét thì khoảng cách từ thấu kính tới màn xấp xỉ bằng tiêu cự, vì d ≈ ∞ nên d′ ≈ f.'},
{t:11,q:'Sai số hệ thống khác sai số ngẫu nhiên ở đâu?',
 k:'sai so he thong|ngau nhien|khac nhau|dung cu',
 a:'Sai số hệ thống lặp lại như nhau do dụng cụ lệch hoặc phương pháp sai. Sai số ngẫu nhiên thay đổi mỗi lần đo do thao tác và điều kiện, giảm bằng cách đo nhiều lần.'},

/* T12 */
{t:12,q:'Nên đọc đề và ghi nhanh những gì?',
 k:'doc de|ghi nhanh|du kien|yeu cau|don vi',
 a:'Ghi dữ kiện đã cho kèm đơn vị, đại lượng cần tìm, và dạng bài nhận ra. Với bài quang, phác nhanh hình; với bài điện, vẽ lại sơ đồ mạch.'},
{t:12,q:'Khi bí một câu, nên viết gì để vẫn có điểm?',
 k:'bi|viet gi|co diem|huong lam|cong thuc',
 a:'Viết công thức liên quan, vẽ hình, nêu hướng giải và điều kiện. Giám khảo chấm theo bước nên phần đúng vẫn được điểm dù chưa ra kết quả.'},
{t:12,q:'Vì sao nên kiểm tra đơn vị ở bước cuối?',
 k:'kiem tra don vi|buoc cuoi|sai don vi|ket qua',
 a:'Vì phần lớn lỗi mất điểm là đổi đơn vị sai (cm sang m, gam sang kg, phút sang giây). Kiểm tra đơn vị cũng giúp phát hiện công thức sai.'},
{t:12,q:'Có nên học thuộc đáp án các đề đã chữa không?',
 k:'hoc thuoc|dap an|de chua|khong nen|phuong phap',
 a:'Không nên. Chỉ nên ghi lại dạng bài và lỗi sai. Học thuộc đáp án không giúp khi đề đổi số, còn nhận dạng lỗi thì áp dụng được cho mọi bài.'},
{t:12,q:'Thời gian hợp lý cho một bài thi 5 câu tự luận 120 phút?',
 k:'5 cau|120 phut|phan bo|thoi gian|chien thuat',
 a:'Khoảng 10 phút đọc và định hướng, 95 phút làm bài theo điểm số, 15 phút soát lại đơn vị, dấu và kết luận. Câu dễ làm trước.'}
];

/* ---------- 2. TRẮC NGHIỆM ---------- */
window.QUIZ_EXTRA=[
/* T1 */
{t:1,type:'num',q:'Hai xe cách nhau 180 km chạy ngược chiều với vận tốc 50 km/h và 40 km/h. Sau bao lâu gặp nhau?',a:2,tol:0.05,unit:'giờ',
 e:'t = s/(v₁+v₂) = 180/90 = 2 giờ.'},
{t:1,type:'multi',q:'Những yếu tố nào ảnh hưởng tới vận tốc trung bình của cả hành trình?',o:['Tổng quãng đường','Tổng thời gian','Cách chia chặng','Màu của xe'],a:[0,1,2],
 e:'v_tb = s/t nên chỉ phụ thuộc quãng đường và thời gian; cách chia chặng quyết định hai đại lượng đó.'},
{t:1,type:'tf',q:'Trên cùng một quãng đường, vận tốc và thời gian tỉ lệ nghịch với nhau.',a:true,
 e:'s = v·t không đổi nên v tăng bao nhiêu lần thì t giảm bấy nhiêu lần.'},
{t:1,type:'mcq',q:'Thuyền xuôi dòng 4 giờ, ngược dòng 6 giờ trên cùng quãng đường. Tỉ số vận tốc thuyền / vận tốc nước là:',o:['3','4','5','6'],a:2,
 e:'4(v+b) = 6(v−b) ⇒ 4v+4b = 6v−6b ⇒ 10b = 2v ⇒ v = 5b.'},
{t:1,type:'num',q:'Xe đi nửa quãng đường đầu với 20 km/h, nửa sau với 30 km/h. Vận tốc trung bình (km/h)?',a:24,tol:0.2,unit:'km/h',
 e:'v_tb = 2/(1/20 + 1/30) = 24 km/h, không phải trung bình cộng 25.'},

/* T2 */
{t:2,type:'num',q:'Áp suất tại đáy cột nước cao 1,2 m (d = 10 000 N/m³) là bao nhiêu Pa?',a:12000,tol:10,unit:'Pa',
 e:'p = d·h = 10 000 × 1,2 = 12 000 Pa.'},
{t:2,type:'multi',q:'Lực đẩy Archimedes phụ thuộc vào:',o:['Trọng lượng riêng của chất lỏng','Thể tích phần vật chìm','Khối lượng của vật','Độ sâu khi vật đã chìm hoàn toàn'],a:[0,1],
 e:'F_A = d·V_chìm. Khi đã chìm hoàn toàn, thể tích không đổi nên độ sâu không ảnh hưởng.'},
{t:2,type:'tf',q:'Áp suất của chất lỏng tại một điểm phụ thuộc vào diện tích đáy bình chứa.',a:false,
 e:'p = d·h chỉ phụ thuộc độ sâu và trọng lượng riêng, không phụ thuộc hình dạng hay diện tích đáy.'},
{t:2,type:'num',q:'Máy nén thuỷ lực: F₁ = 100 N trên pit-tông S₁ = 10 cm². Hỏi lực F₂ trên pit-tông S₂ = 200 cm²?',a:2000,tol:1,unit:'N',
 e:'F₂ = F₁·S₂/S₁ = 100 × 200/10 = 2 000 N.'},
{t:2,type:'mcq',q:'Khối gỗ nổi trong nước, phần nổi trên mặt bằng 1/3 thể tích. Trọng lượng riêng của gỗ (nước 10 000 N/m³) là:',o:['3 333 N/m³','6 667 N/m³','10 000 N/m³','1 000 N/m³'],a:1,
 e:'Phần chìm là 2/3 nên d_gỗ = (2/3)·10 000 ≈ 6 667 N/m³.'},

/* T3 */
{t:3,type:'num',q:'Lực 50 N kéo vật đi 10 m, phương của lực hợp với phương chuyển động góc 60°. Công của lực (J)?',a:250,tol:0.5,unit:'J',
 e:'A = F·s·cos60° = 50 × 10 × 0,5 = 250 J.'},
{t:3,type:'tf',q:'Máy cơ đơn giản cho ta lợi về công khi bỏ qua ma sát.',a:false,
 e:'Không máy cơ nào cho lợi về công. Lợi về lực thì thiệt về đường đi, công giữ nguyên.'},
{t:3,type:'multi',q:'Lực nào không sinh công trong các trường hợp sau?',o:['Trọng lực khi vật chuyển động ngang','Lực hướng tâm khi vật chuyển động tròn đều','Lực kéo cùng chiều chuyển động','Áp lực của vật lên mặt sàn khi vật trượt trên sàn'],a:[0,1,3],
 e:'Công bằng 0 khi lực vuông góc với độ dời. Lực kéo cùng chiều thì sinh công dương.'},
{t:3,type:'num',q:'Công của lực đàn hồi khi lò xo k = 200 N/m giãn từ 0 đến 5 cm (J)?',a:0.25,tol:0.005,unit:'J',
 e:'A = ½kx² = ½ × 200 × 0,05² = 0,25 J.'},
{t:3,type:'mcq',q:'Vật rơi tự do từ độ cao h (bỏ qua sức cản). Khi chạm đất, động năng của vật:',o:['Bằng một nửa thế năng ban đầu','Bằng thế năng ban đầu','Lớn hơn thế năng ban đầu','Bằng 0'],a:1,
 e:'Bảo toàn cơ năng: toàn bộ mgh chuyển thành động năng khi chạm đất.'},
{t:3,type:'num',q:'Một lực kéo 200 N làm vật chuyển động đều với vận tốc 5 m/s. Công suất của lực kéo (W)?',a:1000,tol:1,unit:'W',
 e:'P = F·v = 200 × 5 = 1 000 W.'},

/* T4 */
{t:4,type:'num',q:'Vật cách thấu kính hội tụ f = 10 cm một khoảng d = 15 cm. Ảnh cách kính bao nhiêu cm?',a:30,tol:0.2,unit:'cm',
 e:'1/d′ = 1/f − 1/d = 1/10 − 1/15 = 1/30 ⇒ d′ = 30 cm.'},
{t:4,type:'tf',q:'Ảnh của một vật qua thấu kính phân kì luôn nhỏ hơn vật.',a:true,
 e:'Phân kì luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật và nằm trong khoảng tiêu cự.'},
{t:4,type:'multi',q:'Điều kiện để có phản xạ toàn phần:',o:['Ánh sáng đi từ môi trường chiết quang hơn sang kém hơn','Góc tới lớn hơn góc giới hạn','Góc tới nhỏ hơn góc giới hạn','Ánh sáng chiếu vuông góc với mặt phân cách'],a:[0,1],
 e:'Đủ hai điều kiện: môi trường chiết quang hơn → kém hơn và i > i_gh.'},
{t:4,type:'num',q:'Máy ảnh có tiêu cự 5 cm chụp vật cách 200 cm. Ảnh cách vật kính bao nhiêu cm (làm tròn 2 chữ số)?',a:5.13,tol:0.05,unit:'cm',
 e:'d′ = df/(d−f) = 200×5/195 ≈ 5,13 cm — xấp xỉ tiêu cự vì vật ở rất xa.'},
{t:4,type:'mcq',q:'Vật đặt trong tiêu cự của thấu kính hội tụ cho ảnh ảo. Ảnh đó nằm:',o:['Cùng phía vật, xa kính hơn vật','Cùng phía vật, gần kính hơn vật','Khác phía vật','Ngay tại tiêu điểm'],a:0,
 e:'|d′| = df/(f−d) > d khi d < f, nên ảnh ảo cùng phía và xa hơn vật.'},

/* T5 */
{t:5,type:'num',q:'Bóng đèn 220 V – 100 W sáng bình thường. Cường độ dòng điện qua đèn (A, làm tròn 2 chữ số)?',a:0.45,tol:0.02,unit:'A',
 e:'I = P/U = 100/220 ≈ 0,45 A.'},
{t:5,type:'multi',q:'Điện trở của một dây dẫn phụ thuộc vào:',o:['Chiều dài dây','Tiết diện dây','Vật liệu làm dây','Hiệu điện thế đặt vào dây'],a:[0,1,2],
 e:'R = ρl/S. Hiệu điện thế chỉ quyết định dòng điện, không làm đổi điện trở (bỏ qua ảnh hưởng nhiệt độ).'},
{t:5,type:'num',q:'Ba điện trở 2 Ω mắc song song. Điện trở tương đương (Ω, làm tròn 2 chữ số)?',a:0.67,tol:0.02,unit:'Ω',
 e:'1/R = 3/2 ⇒ R = 2/3 ≈ 0,67 Ω, nhỏ hơn mỗi điện trở thành phần.'},
{t:5,type:'mcq',q:'Hai bóng 110 V – 60 W và 110 V – 40 W mắc nối tiếp vào 220 V. Hiện tượng:',o:['Bóng 60 W sáng hơn','Bóng 40 W sáng hơn và dễ hỏng','Hai bóng sáng như nhau','Cả hai không sáng'],a:1,
 e:'Bóng 40 W có R lớn hơn (302 Ω so với 202 Ω) nên cùng dòng điện thì toả nhiều hơn, đồng thời chịu U > 110 V nên dễ hỏng.'},
{t:5,type:'num',q:'Dòng điện 2 A qua điện trở 10 Ω trong 60 s. Nhiệt lượng toả ra (J)?',a:2400,tol:1,unit:'J',
 e:'Q = I²Rt = 4 × 10 × 60 = 2 400 J.'},
{t:5,type:'tf',q:'Ampe kế phải mắc song song với đoạn mạch cần đo cường độ dòng điện.',a:false,
 e:'Ampe kế mắc nối tiếp; mắc song song sẽ nối tắt đoạn mạch và gây nguy hiểm.'},
{t:5,type:'num',q:'Nguồn U = 12 V, điện trở trong R₀ = 4 Ω, biến trở R_x. Công suất cực đại trên biến trở (W)?',a:9,tol:0.05,unit:'W',
 e:'P_max = U²/(4R₀) = 144/16 = 9 W, đạt khi R_x = R₀ = 4 Ω.'},

/* T6 */
{t:6,type:'tf',q:'Máy biến áp có thể dùng với dòng điện một chiều để đổi hiệu điện thế.',a:false,
 e:'Dòng một chiều cho từ thông không đổi, không sinh dòng cảm ứng ở cuộn thứ cấp.'},
{t:6,type:'num',q:'Máy biến áp n₁ = 500 vòng, n₂ = 2 500 vòng, U₁ = 220 V. Hiệu điện thế thứ cấp (V)?',a:1100,tol:1,unit:'V',
 e:'U₂ = U₁·n₂/n₁ = 220 × 5 = 1 100 V.'},
{t:6,type:'multi',q:'Cách nào làm tăng lực từ của nam châm điện?',o:['Tăng số vòng dây','Tăng cường độ dòng điện','Dùng lõi sắt non','Giảm cường độ dòng điện'],a:[0,1,2],
 e:'Lực từ tăng theo số vòng, cường độ dòng điện và vật liệu sắt từ của lõi.'},
{t:6,type:'mcq',q:'Tăng hiệu điện thế truyền tải lên 20 lần thì công suất hao phí giảm:',o:['20 lần','40 lần','200 lần','400 lần'],a:3,
 e:'P_hp tỉ lệ nghịch với U², giảm 20² = 400 lần.'},
{t:6,type:'tf',q:'Dòng điện xoay chiều ở Việt Nam có tần số 50 Hz, tức đổi chiều 50 lần mỗi giây.',a:false,
 e:'Tần số 50 Hz nghĩa là 50 chu kỳ mỗi giây, mỗi chu kỳ đổi chiều 2 lần ⇒ đổi chiều 100 lần/s.'},

/* T7 */
{t:7,type:'num',q:'Nhiệt lượng cần để làm nóng chảy hoàn toàn 0,5 kg nước đá ở 0 °C (λ = 3,4.10⁵ J/kg) là bao nhiêu J?',a:170000,tol:100,unit:'J',
 e:'Q = λm = 3,4.10⁵ × 0,5 = 1,7.10⁵ J.'},
{t:7,type:'num',q:'Đốt 2 kg dầu có năng suất toả nhiệt 44.10⁶ J/kg. Nhiệt lượng toả ra (J, dạng 10⁶)?',a:88000000,tol:1000,unit:'J',
 e:'Q = q·m = 44.10⁶ × 2 = 88.10⁶ J.'},
{t:7,type:'tf',q:'Trong suốt thời gian nước đá tan, nhiệt độ của hỗn hợp tăng dần.',a:false,
 e:'Nhiệt nhận vào dùng để phá liên kết tinh thể nên nhiệt độ giữ nguyên ở 0 °C.'},
{t:7,type:'num',q:'Trộn 0,5 kg nước 100 °C với 1 kg nước 20 °C (bỏ qua hao phí). Nhiệt độ cuối (°C, làm tròn 1 chữ số)?',a:46.7,tol:0.3,unit:'°C',
 e:'mcΔt toả = mcΔt thu: 0,5(100 − t) = 1(t − 20) ⇒ 50 − 0,5t = t − 20 ⇒ t = 70/1,5 ≈ 46,7 °C.'},
{t:7,type:'multi',q:'Các cách truyền nhiệt đã học gồm:',o:['Dẫn nhiệt','Đối lưu','Bức xạ nhiệt','Chuyển hoá hoá học'],a:[0,1,2],
 e:'Ba cách truyền nhiệt: dẫn nhiệt, đối lưu, bức xạ nhiệt.'},

/* T8 */
{t:8,type:'num',q:'Người đứng cách gương phẳng 0,8 m. Ảnh cách người bao nhiêu mét?',a:1.6,tol:0.02,unit:'m',
 e:'Ảnh cách gương 0,8 m về phía sau nên cách người 1,6 m.'},
{t:8,type:'tf',q:'Muốn nhìn thấy toàn thân trong gương phẳng, gương phải cao bằng người.',a:false,
 e:'Chỉ cần gương cao bằng nửa chiều cao người (và đặt đúng vị trí), vì tia tới và tia phản xạ đối xứng.'},
{t:8,type:'num',q:'Kính lúp có số bội giác 8×. Tiêu cự của kính (cm)?',a:3.125,tol:0.02,unit:'cm',
 e:'G = 25/f ⇒ f = 25/8 = 3,125 cm.'},
{t:8,type:'mcq',q:'Mắt cận thị được sửa bằng:',o:['Thấu kính hội tụ','Thấu kính phân kì','Gương cầu lõm','Lăng kính'],a:1,
 e:'Mắt cận hội tụ ảnh trước võng mạc nên cần phân kì để đẩy ảnh ra sau, f = −OC_v.'},
{t:8,type:'num',q:'Hai gương phẳng hợp góc 60°. Số ảnh của một điểm sáng quan sát được?',a:5,tol:0.01,unit:'ảnh',
 e:'360°/60° = 6 là số nguyên chẵn nên n = 6 − 1 = 5 ảnh.'},

/* T9 */
{t:9,type:'tf',q:'Vật màu đỏ đặt dưới ánh sáng xanh lam sẽ vẫn hiện màu đỏ.',a:false,
 e:'Vật đỏ hấp thụ ánh sáng xanh lam nên gần như không tán xạ ánh sáng nào tới mắt — ta thấy vật màu đen.'},
{t:9,type:'multi',q:'Ánh sáng có những tác dụng nào sau đây?',o:['Tác dụng nhiệt','Tác dụng sinh học','Tác dụng quang điện','Tác dụng từ'],a:[0,1,2],
 e:'Ba tác dụng đã học: nhiệt, sinh học, quang điện. Ánh sáng không gây tác dụng từ.'},
{t:9,type:'mcq',q:'Cầu vồng xuất hiện sau mưa là do:',o:['Phản xạ toàn phần trong giọt nước','Tán sắc và phản xạ ánh sáng trong giọt nước','Nhiễu xạ qua mây','Ánh sáng bị hấp thụ'],a:1,
 e:'Ánh sáng Mặt Trời khúc xạ vào giọt nước, tán sắc và phản xạ bên trong rồi ló ra thành dải màu.'},
{t:9,type:'tf',q:'Ánh sáng trắng là ánh sáng đơn sắc.',a:false,
 e:'Ánh sáng trắng là hỗn hợp nhiều ánh sáng đơn sắc; qua lăng kính bị tách thành dải màu.'},

/* T10 */
{t:10,type:'num',q:'Thiết bị nhận 2 000 J, sinh công có ích 800 J. Hiệu suất (%)?',a:40,tol:0.5,unit:'%',
 e:'H = 800/2 000 = 40%.'},
{t:10,type:'tf',q:'Khi có ma sát, một phần năng lượng bị mất đi hoàn toàn.',a:false,
 e:'Năng lượng không mất đi mà chuyển thành nhiệt, âm thanh… vẫn tồn tại nhưng không dùng được.'},
{t:10,type:'multi',q:'Với ô tô chạy xăng, năng lượng hao phí xuất hiện dưới dạng:',o:['Nhiệt qua ống xả và két nước','Ma sát trong động cơ','Âm thanh','Năng lượng biến mất khỏi vũ trụ'],a:[0,1,2],
 e:'Hao phí vẫn là năng lượng, chỉ chuyển thành dạng không có ích.'},
{t:10,type:'mcq',q:'Thiết bị nào biến điện năng thành cơ năng?',o:['Máy phát điện','Động cơ điện','Máy biến áp','Ắc quy'],a:1,
 e:'Động cơ điện nhận điện năng và sinh cơ năng; máy phát làm ngược lại.'},

/* T11 */
{t:11,type:'num',q:'Silbermann: L = 100 cm, khoảng cách hai vị trí thấu kính l = 60 cm. Tiêu cự (cm)?',a:16,tol:0.2,unit:'cm',
 e:'f = (L² − l²)/(4L) = (10 000 − 3 600)/400 = 16 cm.'},
{t:11,type:'tf',q:'Có thể đo tiêu cự bằng cách đo trực tiếp khoảng cách từ quang tâm O đến tiêu điểm F.',a:false,
 e:'Không xác định được chính xác O và F bên trong thấu kính; phải dùng phương pháp gián tiếp như Silbermann.'},
{t:11,type:'multi',q:'Thí nghiệm đo tiêu cự thấu kính hội tụ cần những dụng cụ nào?',o:['Băng quang học có chia độ','Thấu kính hội tụ','Vật sáng và màn chắn','Ampe kế'],a:[0,1,2],
 e:'Ampe kế thuộc bài điện, không dùng trong thí nghiệm quang.'},
{t:11,type:'num',q:'Đo được 5,0 cm với sai số tuyệt đối 0,1 cm. Sai số tương đối (%)?',a:2,tol:0.05,unit:'%',
 e:'δ = ΔA/A = 0,1/5,0 = 0,02 = 2%.'},

/* T12 */
{t:12,type:'mcq',q:'Thời gian hợp lý để đọc và định hướng đề trước khi làm bài là:',o:['1–2 phút','5–10 phút','20 phút','30 phút'],a:1,
 e:'5–10 phút đủ để nhận dạng câu và chọn thứ tự làm, không nên quá lâu.'},
{t:12,type:'tf',q:'Nên làm ngay câu khó nhất để "ăn điểm cao" trước.',a:false,
 e:'Nên làm câu chắc điểm trước để giữ nhịp và thời gian; câu khó làm sau.'},
{t:12,type:'multi',q:'Những lỗi thường mất điểm trong bài Vật lí:',o:['Thiếu đơn vị ở kết quả','Sai dấu của d′ (ảnh ảo)','Không có kết luận','Viết đúng công thức'],a:[0,1,2],
 e:'Ba lỗi đầu đều mất điểm; viết đúng công thức là điều nên làm.'}
];

/* ---------- 3. BÀI GIẢI MẪU ---------- */
window.SOLVE=[
{t:3,title:'Công của lực biến thiên khi kéo vật ra khỏi nước',
 problem:'Một khối lập phương cạnh 20 cm, trọng lượng riêng 8 000 N/m³, đang chìm hoàn toàn trong nước (d = 10 000 N/m³). Kéo vật lên đều cho đến khi vừa ra khỏi mặt nước. Tính công của lực kéo, bỏ qua ma sát.',
 steps:['Vật chìm hoàn toàn, lực kéo cân bằng: F₁ = P − F_A = d_v·V − d_n·V = (8 000 − 10 000)·0,008 = −16 N. Dấu âm cho thấy vật tự nổi, phải giữ lại.','Khi vật vừa ra khỏi mặt nước: F₂ = P = 8 000 × 0,008 = 64 N.','Lực kéo biến thiên bậc nhất theo quãng đường, quãng đường kéo bằng cạnh vật s = 0,2 m.','Công bằng diện tích hình thang: A = ½(F₁ + F₂)s = ½(−16 + 64)×0,2 = 4,8 J.'],
 answer:'A = 4,8 J'}

,{t:3,title:'Bảo toàn cơ năng có ma sát trên mặt phẳng nghiêng',
 problem:'Vật 2 kg trượt không vận tốc đầu từ đỉnh mặt phẳng nghiêng cao 1,2 m, dài 3 m, hệ số ma sát 0,2. Tính vận tốc ở chân dốc. Lấy g = 10 m/s².',
 steps:['Cơ năng đầu: W₁ = mgh = 2×10×1,2 = 24 J (chọn mốc thế năng ở chân dốc).','Công của ma sát: A_ms = −F_ms·l = −μ·mg·cos α·l, với cos α = √(l² − h²)/l = √(9 − 1,44)/3 ≈ 0,919.','A_ms = −0,2×2×10×0,919×3 ≈ −11,0 J.','Định luật biến thiên cơ năng: W₂ − W₁ = A_ms ⇒ ½mv² = 24 − 11 = 13 J.','v = √(2×13/2) ≈ 3,6 m/s.'],
 answer:'v ≈ 3,6 m/s'}

,{t:4,title:'Hệ hai thấu kính hội tụ đồng trục',
 problem:'Hai thấu kính hội tụ f₁ = 20 cm, f₂ = 10 cm đặt cách nhau a = 50 cm. Vật AB cao 2 cm đặt trước L₁ cách 30 cm. Xác định vị trí, tính chất, độ cao ảnh cuối.',
 steps:['Với L₁: 1/d₁′ = 1/20 − 1/30 = 1/60 ⇒ d₁′ = 60 cm. Ảnh A₁B₁ là ảnh thật, ngược chiều, cách L₁ 60 cm.','Khoảng cách tới L₂: d₂ = a − d₁′ = 50 − 60 = −10 cm ⇒ vật ảo với L₂.','Với L₂: 1/d₂′ = 1/10 − 1/(−10) = 1/10 + 1/10 = 1/5 ⇒ d₂′ = 5 cm.','Ảnh cuối là ảnh thật, cách L₂ 5 cm về phía sau.','Độ phóng đại: k = (d₁′/d₁)·(d₂′/d₂) = (60/30)·(5/−10) = −1. Ảnh cao 2 cm, ngược chiều vật.'],
 answer:'Ảnh thật, cách L₂ 5 cm, cao 2 cm, ngược chiều'}

,{t:4,title:'Dịch vật lại gần thấu kính — ảnh dịch bao nhiêu?',
 problem:'Vật cách thấu kính hội tụ f = 12 cm một khoảng 36 cm. Dịch vật lại gần 12 cm. Hỏi ảnh dịch chuyển bao nhiêu và độ phóng đại thay đổi thế nào?',
 steps:['Trước: 1/d′ = 1/12 − 1/36 = 2/36 ⇒ d₁′ = 18 cm; k₁ = 18/36 = 0,5.','Sau khi dịch: d = 24 cm ⇒ 1/d′ = 1/12 − 1/24 = 1/24 ⇒ d₂′ = 24 cm; k₂ = 1.','Ảnh dịch ra xa thấu kính: 24 − 18 = 6 cm.','Độ phóng đại tăng từ 0,5 lên 1 (ảnh lớn gấp đôi so với trước).'],
 answer:'Ảnh dịch xa thêm 6 cm, độ phóng đại tăng gấp đôi'}

,{t:5,title:'Mạch cầu cân bằng và cách bỏ nhánh giữa',
 problem:'Mạch cầu gồm R₁ = 6 Ω, R₂ = 3 Ω ở nhánh trên; R₃ = 4 Ω, R₄ = 2 Ω ở nhánh dưới; điện trở R₅ = 10 Ω nối giữa hai điểm giữa. Tính điện trở tương đương.',
 steps:['Kiểm tra điều kiện cân bằng: R₁·R₄ = 6×2 = 12 và R₂·R₃ = 3×4 = 12 ⇒ cân bằng.','Cầu cân bằng nên không có dòng qua R₅, có thể bỏ R₅ khỏi mạch.','Mạch còn (R₁ nt R₂) // (R₃ nt R₄): nhánh trên 9 Ω, nhánh dưới 6 Ω.','R = (9×6)/(9+6) = 54/15 = 3,6 Ω.'],
 answer:'R = 3,6 Ω'}

,{t:5,title:'Cực trị công suất trên biến trở',
 problem:'Nguồn U = 18 V, điện trở trong R₀ = 6 Ω mắc với biến trở R_x. Tìm R_x để công suất trên biến trở lớn nhất và tính giá trị đó.',
 steps:['Dòng điện: I = U/(R₀ + R_x).','Công suất trên biến trở: P = I²R_x = U²R_x/(R₀+R_x)².','Áp dụng Cauchy: (R₀+R_x)² ≥ 4R₀R_x ⇒ P ≤ U²/(4R₀).','Dấu bằng khi R_x = R₀ = 6 Ω.','P_max = 18²/(4×6) = 324/24 = 13,5 W.'],
 answer:'R_x = 6 Ω, P_max = 13,5 W'}

,{t:5,title:'Bếp điện — hiệu suất và tiền điện',
 problem:'Bếp ghi 220 V – 1 000 W dùng đúng hiệu điện thế định mức để đun 2 lít nước từ 25 °C đến sôi. Hiệu suất 80%. Tính thời gian đun và điện năng tiêu thụ.',
 steps:['Nhiệt lượng có ích: Q = mcΔt = 2×4200×75 = 630 000 J.','Hiệu suất 80% ⇒ điện năng toàn phần A = Q/0,8 = 787 500 J.','Thời gian: t = A/P = 787 500/1 000 = 787,5 s ≈ 13,1 phút.','Điện năng theo kWh: 787 500/3,6.10⁶ ≈ 0,22 kWh.'],
 answer:'t ≈ 13,1 phút, A ≈ 0,22 kWh'}

,{t:7,title:'Cân bằng nhiệt có nước đá — biện luận trạng thái cuối',
 problem:'Thả 200 g nước đá ở 0 °C vào 1 kg nước ở 30 °C. Nước đá có tan hết không? Tính nhiệt độ cuối. Cho λ = 3,4.10⁵ J/kg, c = 4200 J/kg.K.',
 steps:['Nhiệt cần làm tan hết đá: Q₁ = λm = 3,4.10⁵ × 0,2 = 68 000 J.','Nhiệt nước toả khi hạ xuống 0 °C: Q₂ = mcΔt = 1×4200×30 = 126 000 J.','Q₂ > Q₁ nên đá tan hết, còn dư 58 000 J để làm ấm toàn bộ 1,2 kg nước.','Δt = Q_dư/(mc) = 58 000/(1,2×4200) ≈ 11,5 °C.'],
 answer:'Đá tan hết, nhiệt độ cuối ≈ 11,5 °C'}

,{t:7,title:'Hiệu suất bếp dầu đun nước',
 problem:'Đun 3 kg nước từ 20 °C đến 100 °C bằng bếp dầu, tiêu thụ 60 g dầu (q = 44.10⁶ J/kg). Tính hiệu suất bếp.',
 steps:['Q có ích: mcΔt = 3×4200×80 = 1 008 000 J.','Q toàn phần: q·m = 44.10⁶ × 0,06 = 2 640 000 J.','H = 1 008 000/2 640 000 ≈ 0,382.'],
 answer:'H ≈ 38%'}

,{t:11,title:'Xử lý số liệu đo tiêu cự bằng Silbermann',
 problem:'Bố trí vật – màn cách nhau L = 90 cm. Dịch thấu kính thấy hai vị trí cho ảnh rõ, cách nhau l = 30 cm. Tính tiêu cự và sai số nếu ΔL = Δl = 1 cm.',
 steps:['f = (L² − l²)/(4L) = (8 100 − 900)/360 = 20 cm.','Sai số tương đối: δf ≈ 2LΔL/(L²−l²) + 2lΔl/(L²−l²) + ΔL/L.','Thay số: 2×90/(7 200) + 2×30/(7 200) + 1/90 ≈ 0,025 + 0,0083 + 0,011 ≈ 4,4%.','Δf ≈ 0,044 × 20 ≈ 0,9 cm.'],
 answer:'f = 20 ± 0,9 cm'}

,{t:6,title:'Truyền tải điện năng — chọn hiệu điện thế',
 problem:'Cần truyền công suất 500 kW đi xa 20 km, dây có điện trở tổng 4 Ω. Hao phí cho phép không quá 2% công suất. Tìm hiệu điện thế tối thiểu.',
 steps:['Hao phí cho phép: P_hp = 2% × 500 000 = 10 000 W.','Công thức: P_hp = P²R/U² ⇒ U² = P²R/P_hp.','U² = (5.10⁵)² × 4/10⁴ = 10¹¹ × 4/10⁴ = 4.10⁷.','U = 6,32.10³ V ≈ 6,3 kV.'],
 answer:'U ≥ 6,3 kV'}

,{t:6,title:'Máy biến áp hai cấp',
 problem:'Máy tăng thế n₁ = 500 vòng, n₂ = 5 000 vòng nhận U₁ = 220 V. Cuộn thứ cấp nối vào đường dây. Tính U₂ và cường độ nếu công suất truyền đi 22 kW (bỏ qua hao phí máy).',
 steps:['U₂ = U₁·n₂/n₁ = 220 × 10 = 2 200 V.','Bỏ qua hao phí: P₁ = P₂ = 22 000 W.','I₂ = P₂/U₂ = 22 000/2 200 = 10 A.','I₁ = P₁/U₁ = 22 000/220 = 100 A — dòng sơ cấp lớn hơn 10 lần, đúng với máy tăng thế.'],
 answer:'U₂ = 2 200 V, I₂ = 10 A, I₁ = 100 A'}

,{t:1,title:'Hai vật chuyển động cùng chiều — bài toán đuổi kịp',
 problem:'Xe đạp khởi hành lúc 6h với v = 15 km/h. Xe máy khởi hành lúc 6h30 với v = 45 km/h cùng tuyến. Hỏi xe máy đuổi kịp lúc mấy giờ, cách điểm xuất phát bao xa?',
 steps:['Trong 30 phút đầu xe đạp đi được: 15 × 0,5 = 7,5 km.','Hiệu vận tốc: 45 − 15 = 30 km/h.','Thời gian đuổi: t = 7,5/30 = 0,25 h = 15 phút.','Thời điểm gặp: 6h30 + 15 phút = 6h45.','Quãng đường từ điểm xuất phát: 45 × 0,25 = 11,25 km.'],
 answer:'6h45, cách điểm xuất phát 11,25 km'}

,{t:2,title:'Vật nổi — tìm phần chìm và lực kéo',
 problem:'Khối gỗ thể tích 500 cm³, trọng lượng riêng 6 000 N/m³ nổi trong nước (10 000 N/m³). Tính thể tích phần chìm và lực cần ấn để vật chìm hoàn toàn.',
 steps:['Khi nổi: d_gỗ·V = d_nước·V_chìm ⇒ V_chìm = (6 000/10 000)×500 = 300 cm³.','Phần nổi: 200 cm³.','Khi ấn chìm hoàn toàn, lực đẩy tăng thêm: ΔF_A = d_nước·V_nổi = 10 000 × 200.10⁻⁶ = 2 N.','Vậy cần ấn với lực ít nhất 2 N.'],
 answer:'V_chìm = 300 cm³, lực ấn 2 N'}

,{t:9,title:'Màu sắc vật dưới ánh sáng màu',
 problem:'Một vật có khả năng tán xạ mạnh ánh sáng đỏ và xanh lam. Dưới ánh sáng trắng vật có màu gì? Dưới ánh sáng lục thì sao?',
 steps:['Dưới ánh sáng trắng (đủ mọi màu): vật tán xạ đỏ và lam, các màu khác bị hấp thụ ⇒ mắt nhận tổng hợp đỏ + lam = hồng tím.','Dưới ánh sáng lục: vật không tán xạ lục, hấp thụ hết ⇒ không có ánh sáng nào tới mắt.','Kết luận: vật trông gần như đen dưới ánh sáng lục.'],
 answer:'Trắng: hồng tím; dưới ánh sáng lục: đen'}

,{t:10,title:'Chuỗi chuyển hoá năng lượng của đèn pin',
 problem:'Mô tả và tính hiệu suất của đèn pin: pin 3 V – 0,3 A cung cấp trong 2 giờ; bóng LED phát ra 540 J ánh sáng.',
 steps:['Điện năng tiêu thụ: A = UIt = 3×0,3×7 200 = 6 480 J.','Năng lượng ánh sáng có ích: 540 J.','Hiệu suất phát sáng: H = 540/6 480 ≈ 8,3%.','Phần còn lại chuyển thành nhiệt ở pin và mạch. Chuỗi: hoá năng → điện năng → quang năng + nhiệt năng.'],
 answer:'H ≈ 8,3%; hoá → điện → quang + nhiệt'}
];

/* gộp vào ngân hàng chung */
QA.push(...window.QA_EXTRA);
QUIZ.push(...window.QUIZ_EXTRA);


/* ---- nội dung 3 ---- */
/* =========================================================
   CONTENT 3 — new question types (order / pick) + extra items
   Engine support: app.js renderQuestion branches.
   ========================================================= */

/* ---------- tiny svg builders for pick tiles ---------- */
const T = inner => '<svg viewBox="0 0 120 76" class="tile-svg" aria-hidden="true">' + inner + '</svg>';
const ln = (x1, y1, x2, y2, extra) => '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="currentColor" stroke-width="1.3" fill="none" ' + (extra || '') + '/>';
const bx = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="currentColor" stroke-width="1.3"/>';
const arrowUp = (x, y, h) => '<path d="M' + x + ' ' + y + 'V' + (y - h) + '" stroke="currentColor" stroke-width="1.6"/><path d="M' + (x - 4) + ' ' + (y - h + 7) + 'l4 -7 4 7z" fill="currentColor"/>';

/* circuits: ser / par / mixA / mixB */
function circTile(kind) {
  const c = [];
  const bat = '<path d="M14 33v12M22 36v6" stroke="currentColor" stroke-width="1.5"/>';
  if (kind === 'ser') {
    c.push(ln(18, 46, 18, 22), ln(18, 22, 30, 22), bx(30, 15, 22, 14), ln(52, 22, 68, 22), bx(68, 15, 22, 14), ln(90, 22, 102, 22), ln(102, 22, 102, 46), ln(18, 46, 102, 46));
    c.push(bat);
  } else if (kind === 'par') {
    c.push(ln(18, 20, 18, 56), ln(102, 20, 102, 56), ln(18, 20, 34, 20), bx(34, 13, 24, 14), ln(58, 20, 102, 20),
      ln(18, 46, 40, 46), bx(40, 39, 24, 14), ln(64, 46, 102, 46), bat);
  } else if (kind === 'mixA') {
    c.push(ln(18, 20, 18, 56), ln(102, 20, 102, 56), ln(18, 20, 28, 20), bx(28, 13, 20, 14), ln(48, 20, 72, 20), bx(72, 13, 20, 14), ln(92, 20, 102, 20),
      ln(18, 56, 36, 56), bx(36, 49, 24, 14), ln(60, 56, 102, 56), bat);
  } else {
    c.push(ln(18, 20, 18, 56), ln(102, 20, 102, 56), ln(18, 20, 26, 20), bx(26, 13, 22, 14), ln(48, 20, 102, 20),
      ln(60, 20, 60, 24), ln(60, 24, 60, 32), bx(48, 32, 24, 14), ln(72, 32, 102, 32), ln(102, 32, 102, 56), bat);
  }
  return T(c.join(''));
}

/* lens tiles: real image / virtual (in front) / diverging / no ray */
function lensTile(kind) {
  const c = [ln(6, 38, 114, 38, 'stroke-dasharray="3 3" opacity=".55"')];
  c.push('<path d="M60 12c9 12 9 40 0 52-9-12-9-40 0-52z" fill="none" stroke="currentColor" stroke-width="1.4"/>');
  c.push('<circle cx="34" cy="38" r="1.8" fill="currentColor"/><circle cx="86" cy="38" r="1.8" fill="currentColor"/>');
  if (kind === 'real') {
    c.push(arrowUp(24, 38, 16));
    c.push('<path d="M84 38V' + 52 + '" stroke="currentColor" stroke-width="1.5"/><path d="M80 47l4 6 4-6z" fill="currentColor"/>');
    c.push(ln(24, 22, 60, 22), ln(60, 22, 96, 52), ln(24, 22, 96, 52, 'opacity=".6"'));
  } else if (kind === 'virt') {
    c.push(arrowUp(24, 38, 12));
    c.push('<path d="M40 38V' + 22 + '" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M36 27l4 -6 4 6z" fill="currentColor"/>');
    c.push(ln(24, 26, 60, 26), ln(60, 26, 104, 34), ln(40, 22, 60, 26, 'stroke-dasharray="3 3"'));
  } else if (kind === 'div') {
    c.push('<path d="M60 12c-8 12-8 40 0 52" fill="none" stroke="currentColor" stroke-width="1.4"/>');
    c.push(arrowUp(26, 38, 14));
    c.push('<path d="M44 38V' + 30 + '" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3 3"/><path d="M40 34l4 -5 4 5z" fill="currentColor"/>');
    c.push(ln(26, 24, 60, 24), ln(60, 24, 104, 30), ln(44, 30, 60, 24, 'stroke-dasharray="3 3"'));
  } else {
    c.push(arrowUp(24, 38, 16), ln(24, 22, 60, 22), ln(60, 22, 100, 30));
  }
  return T(c.join(''));
}

/* buoyancy tiles */
function blockTile(state) {
  const c = ['<path d="M14 40H106" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/>',
    '<rect x="34" y="' + (state === 'float' ? 30 : 20) + '" width="34" height="30" fill="none" stroke="currentColor" stroke-width="1.4"/>'];
  c.push('<path d="M51 ' + (state === 'float' ? 30 : 20) + 'V' + (state === 'float' ? 16 : 8) + '" stroke="currentColor" stroke-width="1.2"/><path d="M47 ' + (state === 'float' ? 21 : 13) + 'l4 5 4-5z" fill="currentColor"/>');
  c.push('<path d="M64 ' + (state === 'float' ? 60 : 50) + 'V' + (state === 'float' ? 66 : 60) + '" stroke="currentColor" stroke-width="1.2"/><path d="M60 ' + (state === 'float' ? 63 : 55) + 'l4 -4 4 4z" fill="currentColor"/>');
  if (state === 'equal') c.push('<path d="M96 32v12" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>');
  return T(c.join(''));
}

/* work tiles: force angle */
function forceTile(kind) {
  const c = [ln(14, 56, 106, 56, 'stroke-width="1"')];
  if (kind === 'same') {
    c.push('<rect x="34" y="34" width="26" height="22" fill="none" stroke="currentColor" stroke-width="1.3"/>');
    c.push('<path d="M60 45h30" stroke="currentColor" stroke-width="1.6"/><path d="M84 41l6 4-6 4z" fill="currentColor"/>');
  } else if (kind === 'perp') {
    c.push('<rect x="34" y="34" width="26" height="22" fill="none" stroke="currentColor" stroke-width="1.3"/>');
    c.push('<path d="M64 45h26" stroke="currentColor" stroke-width="1.2"/><path d="M84 41l6 4-6 4z" fill="currentColor"/>');
    c.push('<path d="M47 34V12" stroke="currentColor" stroke-width="1.6"/><path d="M43 18l4 -7 4 7z" fill="currentColor"/>');
  } else if (kind === 'opp') {
    c.push('<rect x="46" y="34" width="26" height="22" fill="none" stroke="currentColor" stroke-width="1.3"/>');
    c.push('<path d="M72 45h24" stroke="currentColor" stroke-width="1.2"/><path d="M90 41l6 4-6 4z" fill="currentColor"/>');
    c.push('<path d="M46 45h-24" stroke="currentColor" stroke-width="1.6"/><path d="M28 41l-6 4 6 4z" fill="currentColor"/>');
  } else {
    c.push('<rect x="34" y="34" width="26" height="22" fill="none" stroke="currentColor" stroke-width="1.3"/>');
    c.push('<path d="M60 34V18" stroke="currentColor" stroke-width="1.6"/><path d="M56 24l4 -7 4 7z" fill="currentColor"/>');
  }
  return T(c.join(''));
}

/* I–U graph tiles */
function graphTile(kind) {
  const c = ['<path d="M20 12v52h84" stroke="currentColor" stroke-width="1.2" fill="none"/>'];
  if (kind === 'linear') c.push('<path d="M20 58L98 18" stroke="currentColor" stroke-width="1.6"/>');
  if (kind === 'flat') c.push('<path d="M20 30H98" stroke="currentColor" stroke-width="1.6"/>');
  if (kind === 'curve') c.push('<path d="M20 58c30 0 50 -10 78 -44" stroke="currentColor" stroke-width="1.6" fill="none"/>');
  if (kind === 'inv') c.push('<path d="M22 16c0 30 30 38 76 42" stroke="currentColor" stroke-width="1.6" fill="none"/>');
  return T(c.join(''));
}

/* magnetic field tiles */
function magnetTile(kind) {
  const c = [bx(44, 28, 32, 20)];
  c.push('<text x="60" y="42" text-anchor="middle" font-size="9" font-family="monospace" fill="currentColor">N→S</text>');
  if (kind === 'out') {
    c.push('<path d="M40 24c-16 -8 -20 -2 -24 4" stroke="currentColor" stroke-width="1.2" fill="none" marker-end="url(#a)"/>');
    c.push('<path d="M80 24c16 -8 20 -2 24 4" stroke="currentColor" stroke-width="1.2" fill="none"/>');
    c.push('<path d="M96 30l6 -2-2 6z" fill="currentColor"/><path d="M24 30l-6 -2 2 6z" fill="currentColor"/>');
  } else if (kind === 'in') {
    c.push('<path d="M24 30c8 -8 12 -2 20 2" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M38 34l6 -2-2 6z" fill="currentColor"/>');
    c.push('<path d="M96 30c-8 -8 -12 -2 -20 2" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M82 34l-6 -2 2 6z" fill="currentColor"/>');
  } else if (kind === 'both') {
    c.push('<path d="M40 24c-14 -6 -18 0 -22 6" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M22 26l-4 6 6 0z" fill="currentColor"/>');
    c.push('<path d="M80 24c14 -6 18 0 22 6" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M98 26l4 6-6 0z" fill="currentColor"/>');
  } else {
    c.push('<path d="M60 28V8" stroke="currentColor" stroke-width="1.2"/><path d="M56 14l4 -7 4 7z" fill="currentColor"/>');
  }
  return T(c.join(''));
}

/* ammeter tiles */
function ammTile(kind) {
  const c = [ln(16, 20, 104, 20), ln(16, 56, 104, 56), ln(16, 20, 16, 56), ln(104, 20, 104, 56), bx(48, 13, 24, 14)];
  const meter = x => '<circle cx="' + x + '" cy="20" r="7" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="' + x + '" y="23" text-anchor="middle" font-size="8" font-family="monospace" fill="currentColor">A</text>';
  if (kind === 'series') c.push(meter(88));
  if (kind === 'parallel') c.push('<path d="M88 20v14" stroke="currentColor" stroke-width="1.2"/>', meter(88));
  if (kind === 'short') c.push('<path d="M88 20h16" stroke="currentColor" stroke-width="1.2"/>', meter(112));
  if (kind === 'none') c.push('');
  return T(c.join(''));
}

/* =========================================================
   QUIZ_EXTRA3
   ========================================================= */
const QUIZ_EXTRA3 = [

  /* ---------------- order: sắp xếp bước giải (8) ---------------- */
  {
    t: 3, type: 'order', q: 'Sắp xếp đúng thứ tự các bước tính công của lực kéo trên mặt phẳng nghiêng có ma sát.',
    s: ['Xác định trọng lượng P = 10m', 'Tính công có ích A_ci = P·h', 'Tính công toàn phần A_tp = F·l', 'Hiệu suất H = A_ci/A_tp · 100%'],
    e: 'Trình bày bài thi phải đi từ dữ kiện gốc (P) đến công có ích, công toàn phần, rồi mới kết luận hiệu suất.'
  },
  {
    t: 5, type: 'order', q: 'Sắp xếp các bước giải mạch R₁ nối tiếp (R₂ song song R₃).',
    s: ['Tính điện trở cụm song song R₂₃ = R₂R₃/(R₂+R₃)', 'Điện trở toàn mạch R = R₁ + R₂₃', 'Dòng mạch chính I = U/R', 'Hiệu điện thế cụm song song U₂₃ = I·R₂₃', 'Dòng qua từng nhánh I₂ = U₂₃/R₂, I₃ = U₂₃/R₃'],
    e: 'Cụm song song phải gộp trước, sau đó mới cộng với điện trở nối tiếp.'
  },
  {
    t: 7, type: 'order', q: 'Sắp xếp các bước giải bài cân bằng nhiệt khi thả miếng kim loại vào nước.',
    s: ['Xác định vật toả nhiệt và vật thu nhiệt', 'Viết phương trình cân bằng Q_toả = Q_thu', 'Thay Q = mc(t₁ − t) và Q = mc(t − t₂)', 'Giải phương trình tìm nhiệt độ cân bằng t'],
    e: 'Phải xác định đúng chiều truyền nhiệt trước khi viết phương trình.'
  },
  {
    t: 4, type: 'order', q: 'Sắp xếp các bước dựng ảnh của một vật qua thấu kính hội tụ.',
    s: ['Vẽ trục chính, quang tâm O, tiêu điểm F và F′', 'Vẽ vật AB vuông góc với trục chính tại A', 'Từ B vẽ tia tới song song trục chính, tia ló đi qua F′', 'Từ B vẽ tia tới đi qua O, tia ló truyền thẳng', 'Giao hai tia ló là B′, hạ vuông góc được A′B′'],
    e: 'Hai tia đặc biệt là đủ; tia thứ ba chỉ dùng để kiểm tra.'
  },
  {
    t: 1, type: 'order', q: 'Sắp xếp các bước giải bài hai xe ngược chiều gặp nhau.',
    s: ['Chọn chiều dương và gốc toạ độ', 'Viết toạ độ mỗi xe theo thời gian x = x₀ ± vt', 'Lập phương trình x₁(t) = x₂(t)', 'Giải tìm t rồi thay lại tính vị trí gặp'],
    e: 'Cùng một hệ quy chiếu cho cả hai xe, nếu không sẽ sai dấu.'
  },
  {
    t: 2, type: 'order', q: 'Sắp xếp các bước xét một vật nhúng trong chất lỏng.',
    s: ['Tính trọng lượng P = d_vật·V', 'Tính lực đẩy F_A = d_lỏng·V_chìm', 'So sánh P với F_A', 'Kết luận: P > F_A vật chìm, P = F_A lơ lửng, P < F_A vật nổi'],
    e: 'Chỉ so sánh được khi cả P và F_A cùng đơn vị và cùng thể tích xét.'
  },
  {
    t: 10, type: 'order', q: 'Sắp xếp các bước giải bài con lắc hoặc vật rơi bằng định luật bảo toàn cơ năng.',
    s: ['Chọn mốc thế năng (thường tại mặt đất)', 'Tính cơ năng tại vị trí đầu W₁ = W_đ + W_t', 'Tính cơ năng tại vị trí sau W₂', 'Cho W₁ = W₂ (bỏ qua ma sát) rồi giải'],
    e: 'Mốc thế năng phải cố định trong suốt bài; đổi mốc giữa bài là lỗi phổ biến.'
  },
  {
    t: 6, type: 'order', q: 'Sắp xếp các bước tính hao phí khi truyền tải điện năng.',
    s: ['Đổi P sang W và U sang V', 'Tính công suất hao phí P_hp = P²R/U²', 'Tính công suất có ích P − P_hp', 'Hiệu suất truyền tải H = (P − P_hp)/P'],
    e: 'Quên đổi kW → W là lỗi khiến kết quả lệch 10⁶ lần.'
  },

  /* ---------------- pick: chọn hình đúng (8) ---------------- */
  {
    t: 5, type: 'pick', q: 'Hình nào biểu diễn hai điện trở mắc song song?',
    tiles: [circTile('ser'), circTile('par'), circTile('mixB'), circTile('mixA')], a: 1,
    e: 'Song song: hai đầu các điện trở nối chung vào cùng hai điểm, hiệu điện thế bằng nhau.'
  },
  {
    t: 4, type: 'pick', q: 'Vật đặt ngoài tiêu cự (d > f) qua thấu kính hội tụ. Hình nào vẽ đúng ảnh?',
    tiles: [lensTile('virt'), lensTile('real'), lensTile('div'), lensTile('noray')], a: 1,
    e: 'd > f cho ảnh thật, ngược chiều, nằm khác phía vật — hứng được trên màn.'
  },
  {
    t: 4, type: 'pick', q: 'Hình nào vẽ đúng ảnh của vật qua thấu kính phân kì?',
    tiles: [lensTile('real'), lensTile('noray'), lensTile('div'), lensTile('virt')], a: 2,
    e: 'Phân kì luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật, nằm trong khoảng tiêu cự cùng phía vật.'
  },
  {
    t: 2, type: 'pick', q: 'Hình nào mô tả đúng trạng thái vật nổi cân bằng trên mặt nước?',
    tiles: [blockTile('sink'), blockTile('float'), blockTile('deep'), blockTile('equal')], a: 1,
    e: 'Vật nổi: một phần thể tích nhô trên mặt thoáng, phần chìm cho F_A = P.'
  },
  {
    t: 3, type: 'pick', q: 'Trường hợp nào lực tác dụng KHÔNG sinh công?',
    tiles: [forceTile('same'), forceTile('perp'), forceTile('opp'), forceTile('up')], a: 1,
    e: 'Lực vuông góc với phương dịch chuyển: A = F·s·cos 90° = 0.'
  },
  {
    t: 5, type: 'pick', q: 'Cách mắc ampe kế nào đúng để đo dòng qua điện trở?',
    tiles: [ammTile('series'), ammTile('parallel'), ammTile('short'), ammTile('none')], a: 0,
    e: 'Ampe kế mắc nối tiếp với nhánh cần đo, chốt dương về phía cực dương của nguồn.'
  },
  {
    t: 5, type: 'pick', q: 'Đồ thị nào biểu diễn đúng định luật Ôm (I tỉ lệ thuận với U)?',
    tiles: [graphTile('curve'), graphTile('linear'), graphTile('flat'), graphTile('inv')], a: 1,
    e: 'Với điện trở không đổi, I = U/R nên đồ thị I–U là đường thẳng qua gốc toạ độ.'
  },
  {
    t: 6, type: 'pick', q: 'Hình nào biểu diễn đúng chiều đường sức từ bên ngoài nam châm thẳng?',
    tiles: [magnetTile('in'), magnetTile('out'), magnetTile('both'), magnetTile('up')], a: 1,
    e: 'Bên ngoài nam châm, đường sức đi ra từ cực Bắc và đi vào cực Nam.'
  },

  /* ---------------- num: điện + quang + nhiệt (13) ---------------- */
  {
    t: 5, type: 'num', q: 'Mạch gồm R₁ = 6 Ω nối tiếp R₂ = 3 Ω, U = 12 V. Công suất tiêu thụ trên R₂ (W)?',
    a: 5.33, tol: 0.1, unit: 'W',
    e: 'I = 12/(6+3) = 1,33 A ⇒ P₂ = I²R₂ = 1,33²·3 ≈ 5,33 W.'
  },
  {
    t: 5, type: 'num', q: 'Hai điện trở 10 Ω và 15 Ω mắc song song vào U = 30 V. Cường độ dòng qua điện trở 10 Ω (A)?',
    a: 3, tol: 0.01, unit: 'A',
    e: 'Mắc song song nên U mỗi nhánh đều 30 V ⇒ I = 30/10 = 3 A.'
  },
  {
    t: 5, type: 'num', q: 'Bếp điện 220 V – 1000 W dùng liên tục 2 giờ. Điện năng tiêu thụ (kWh)?',
    a: 2, tol: 0.01, unit: 'kWh',
    e: 'A = P·t = 1 kW · 2 h = 2 kWh (7,2.10⁶ J).'
  },
  {
    t: 5, type: 'num', q: 'Dây dẫn R = 50 Ω có dòng 2 A chạy qua trong 5 phút. Nhiệt lượng toả ra (kJ)?',
    a: 60, tol: 0.1, unit: 'kJ',
    e: 'Q = I²Rt = 4·50·300 = 60 000 J = 60 kJ.'
  },
  {
    t: 5, type: 'num', q: 'Cho R₁ = 4 Ω nối tiếp với cụm (R₂ = 6 Ω song song R₃ = 3 Ω), U = 12 V. Dòng mạch chính (A)?',
    a: 2, tol: 0.02, unit: 'A',
    e: 'R₂₃ = 6·3/9 = 2 Ω ⇒ R = 6 Ω ⇒ I = 12/6 = 2 A.'
  },
  {
    t: 5, type: 'num', q: 'Một bóng đèn ghi 220 V – 60 W sáng bình thường. Điện trở của đèn (Ω)?',
    a: 806.7, tol: 2, unit: 'Ω',
    e: 'R = U²/P = 220²/60 ≈ 806,7 Ω.'
  },
  {
    t: 5, type: 'num', q: 'Ba điện trở 6 Ω giống nhau mắc song song. Điện trở tương đương (Ω)?',
    a: 2, tol: 0.01, unit: 'Ω',
    e: '1/R = 3/6 ⇒ R = 2 Ω.'
  },
  {
    t: 4, type: 'num', q: 'Vật cao 2 cm đặt cách thấu kính hội tụ f = 10 cm một đoạn 15 cm. Ảnh cao (cm)?',
    a: 4, tol: 0.05, unit: 'cm',
    e: 'd′ = 15·10/5 = 30 cm; |k| = 30/15 = 2 ⇒ h′ = 4 cm, ảnh thật ngược chiều.'
  },
  {
    t: 4, type: 'num', q: 'Thấu kính phân kì có f = −20 cm, vật cách kính 20 cm. Ảnh cách kính bao nhiêu cm (nhập số âm)?',
    a: -10, tol: 0.2, unit: 'cm',
    e: 'd′ = d·f/(d − f) = 20·(−20)/40 = −10 cm: ảnh ảo, cùng phía vật, cách kính 10 cm.'
  },
  {
    t: 4, type: 'num', q: 'Ảnh thật cách thấu kính hội tụ 30 cm, vật cách kính 20 cm. Tiêu cự (cm)?',
    a: 12, tol: 0.1, unit: 'cm',
    e: '1/f = 1/20 + 1/30 = 1/12 ⇒ f = 12 cm.'
  },
  {
    t: 2, type: 'num', q: 'Vật thể tích 200 cm³ nhúng chìm hoàn toàn trong nước (d = 10 000 N/m³). Lực đẩy Archimedes (N)?',
    a: 2, tol: 0.02, unit: 'N',
    e: 'V = 200 cm³ = 2.10⁻⁴ m³ ⇒ F_A = 10 000 · 2.10⁻⁴ = 2 N.'
  },
  {
    t: 7, type: 'num', q: 'Đun 2 kg nước từ 20 °C đến 100 °C, c = 4200 J/kg.K. Nhiệt lượng cần (kJ)?',
    a: 672, tol: 1, unit: 'kJ',
    e: 'Q = m·c·Δt = 2·4200·80 = 672 000 J = 672 kJ.'
  },
  {
    t: 6, type: 'num', q: 'Máy biến áp có n₁ = 4400 vòng, n₂ = 110 vòng, U₁ = 220 V. Hiệu điện thế thứ cấp (V)?',
    a: 5.5, tol: 0.05, unit: 'V',
    e: 'U₂ = U₁·n₂/n₁ = 220·110/4400 = 5,5 V (máy hạ áp 40 lần).'
  },

  /* ---------------- multi: điện (4) ---------------- */
  {
    t: 5, type: 'multi', q: 'Khi mắc thêm một điện trở song song vào đoạn mạch đang có nguồn không đổi, nhận xét nào đúng?',
    o: ['Điện trở tương đương của đoạn mạch giảm', 'Cường độ dòng điện mạch chính tăng', 'Công suất tiêu thụ của cả đoạn mạch tăng', 'Hiệu điện thế trên các nhánh giảm'],
    a: [0, 1, 2],
    e: 'Mắc song song làm R_tđ giảm nên I = U/R_tđ tăng, P = U·I tăng. Hiệu điện thế mỗi nhánh (với nguồn lý tưởng) không đổi — chỉ giảm khi nguồn có điện trở trong.'
  },
  {
    t: 5, type: 'multi', q: 'Cầu chì trong mạch điện gia đình có tác dụng nào?',
    o: ['Ngắt mạch khi dòng điện tăng quá mức', 'Bảo vệ thiết bị khỏi cháy do quá tải', 'Tự động đóng lại sau khi mất điện', 'Thay thế được aptomat trong mọi trường hợp'],
    a: [0, 1],
    e: 'Cầu chì dựa trên tác dụng nhiệt: dây chì nóng chảy khi quá tải. Nó không tự đóng lại và không thay thế hoàn toàn aptomat.'
  },
  {
    t: 4, type: 'multi', q: 'Vật đặt ngoài tiêu cự của thấu kính hội tụ. Ảnh có tính chất nào?',
    o: ['Ảnh thật', 'Ngược chiều với vật', 'Hứng được trên màn', 'Luôn nhỏ hơn vật'],
    a: [0, 1, 2],
    e: 'Khi f < d < 2f thì ảnh thật, ngược chiều và lớn hơn vật — nên "luôn nhỏ hơn vật" là sai.'
  },
  {
    t: 2, type: 'multi', q: 'Một vật nhúng trong chất lỏng nổi lên mặt thoáng khi:',
    o: ['Trọng lượng riêng của vật nhỏ hơn của chất lỏng', 'P < F_A tại thời điểm thả chìm hoàn toàn', 'Khối lượng riêng của vật nhỏ hơn của chất lỏng', 'Thể tích vật lớn hơn thể tích chất lỏng'],
    a: [0, 1, 2],
    e: 'd_vật < d_lỏng (tương đương D_vật < D_lỏng) cho F_A > P khi chìm hoàn toàn, vật nổi lên và chỉ chìm một phần.'
  },

  /* ---------------- tf: điện + quang (4) ---------------- */
  {
    t: 5, type: 'tf', q: 'Trong đoạn mạch song song, hiệu điện thế hai đầu mỗi nhánh bằng nhau và bằng hiệu điện thế hai đầu đoạn mạch.',
    a: true,
    e: 'Đúng — đây là tính chất cơ bản của mạch song song.'
  },
  {
    t: 5, type: 'tf', q: 'Điện trở tương đương của đoạn mạch song song luôn lớn hơn mỗi điện trở thành phần.',
    a: false,
    e: 'Sai — R_tđ song song luôn nhỏ hơn điện trở nhỏ nhất trong các nhánh.'
  },
  {
    t: 4, type: 'tf', q: 'Thấu kính phân kì luôn cho ảnh ảo, cùng chiều và nhỏ hơn vật, với mọi vị trí đặt vật.',
    a: true,
    e: 'Đúng — ảnh ảo nằm trong khoảng tiêu cự, cùng phía với vật.'
  },
  {
    t: 6, type: 'tf', q: 'Máy biến áp có thể làm việc với dòng điện một chiều không đổi để liên tục đổi hiệu điện thế.',
    a: false,
    e: 'Sai — máy biến áp dựa trên hiện tượng cảm ứng điện từ, chỉ đổi được hiệu điện thế xoay chiều.'
  }
];

QUIZ.push(...QUIZ_EXTRA3);


/* ---- nội dung 4 ---- */
/* =========================================================
   NỘI DUNG BỔ SUNG LỚN — sinh từ tools/gen_content4.py
   82 câu trắc nghiệm · 26 hỏi đáp · 6 bài giải mẫu
   Mọi đáp án số đều được tính lại bằng Python trước khi xuất.
========================================================= */
const QUIZ_EXTRA4 = [
{t: 1, type: "num", q: "Xe chạy 2 giờ đầu với 40 km/h, rồi 3 giờ sau với 60 km/h. Vận tốc trung bình cả hành trình?", a: 52.0, tol: 0.624, unit: "km/h", e: "s = 40·2 + 60·3 = 260 km, t = 5 h ⇒ v = 260/5 = 52 km/h."},
{t: 1, type: "num", q: "Hai xe cùng chiều, xe sau chạy 70 km/h đuổi xe trước 50 km/h, lúc đầu cách nhau 40 km. Bao lâu thì đuổi kịp?", a: 2.0, tol: 0.024, unit: "giờ", e: "Hiệu vận tốc 20 km/h, thời gian = 40/20 = 2 giờ."},
{t: 1, type: "num", q: "Thuyền xuôi dòng đạt 12 km/h, nước chảy 3 km/h. Vận tốc thuyền khi nước lặng?", a: 9, tol: 0.108, unit: "km/h", e: "v_xuôi = v + b ⇒ v = 12 − 3 = 9 km/h. Khi ngược dòng sẽ chỉ còn 9 − 3 = 6 km/h."},
{t: 1, type: "tf", q: "Vận tốc trung bình luôn bằng trung bình cộng của các vận tốc trên từng đoạn.", a: false, e: "Chỉ bằng trung bình cộng khi các đoạn có cùng thời gian. Cùng quãng đường thì phải dùng trung bình điều hoà 2v₁v₂/(v₁+v₂)."},
{t: 1, type: "num", q: "Đi 30 phút với 60 km/h rồi 45 phút với 40 km/h. Vận tốc trung bình?", a: 48.0, tol: 0.576, unit: "km/h", e: "s = 30 + 30 = 60 km; t = 1,25 h ⇒ v = 48 km/h."},
{t: 1, type: "mcq", q: "Đồ thị quãng đường – thời gian của một vật đứng yên là", o: ["Đường thẳng xiên lên", "Đường thẳng nằm ngang", "Đường cong parabol", "Đường thẳng xiên xuống"], a: 1, e: "s không đổi theo t nên đồ thị là đường nằm ngang song song trục thời gian."},
{t: 1, type: "num", q: "Hai xe ngược chiều cách nhau 150 km, vận tốc 45 km/h và 55 km/h, khởi hành cùng lúc. Sau bao lâu gặp nhau?", a: 1.5, tol: 0.02, unit: "giờ", e: "Ngược chiều cộng vận tốc: t = 150/(45+55) = 1,5 giờ."},
{t: 2, type: "num", q: "Vật thể tích 500 cm³ chìm hoàn toàn trong nước (d = 10 000 N/m³). Lực đẩy Archimedes?", a: 5.0, tol: 0.06, unit: "N", e: "500 cm³ = 5·10⁻⁴ m³; F_A = d·V = 10 000 × 5·10⁻⁴ = 5 N."},
{t: 2, type: "num", q: "Áp suất do cột nước cao 2,5 m gây ra tại đáy (d = 10 000 N/m³)?", a: 25000.0, tol: 300.0, unit: "Pa", e: "p = d·h = 10 000 × 2,5 = 25 000 Pa."},
{t: 2, type: "num", q: "Miếng gỗ khối lượng riêng 800 kg/m³ nổi trên nước 1000 kg/m³. Phần trăm thể tích chìm?", a: 80, tol: 0.96, unit: "%", e: "Nổi: D_vật·V = D_nước·V_chìm ⇒ V_chìm/V = 800/1000 = 80%."},
{t: 2, type: "tf", q: "Khi vật nổi cân bằng trên mặt chất lỏng thì lực đẩy Archimedes bằng trọng lượng của vật.", a: true, e: "Hai lực cân bằng nên F_A = P; đó là điều kiện để tính phần thể tích chìm."},
{t: 2, type: "multi", q: "Lực đẩy Archimedes phụ thuộc trực tiếp vào những đại lượng nào?", o: ["Thể tích phần vật chiếm chỗ trong chất lỏng", "Khối lượng riêng của chất lỏng", "Khối lượng riêng của vật", "Độ sâu của vật dưới mặt thoáng"], a: [0, 1], e: "F_A = d_lỏng·V_chìm: chỉ hai đại lượng đó. F_A không phụ thuộc vật liệu vật, cũng không phụ thuộc độ sâu khi đã chìm hoàn toàn."},
{t: 2, type: "num", q: "Người 60 kg đứng co một chân, diện tích tiếp xúc 150 cm². Áp suất lên sàn?", a: 40000.0, tol: 480.0, unit: "Pa", e: "F = 600 N; S = 150 cm² = 0,015 m² ⇒ p = 600/0,015 = 40 000 Pa."},
{t: 2, type: "num", q: "Vật có trọng lượng 7,8 N, nhúng ngập trong nước lực kế chỉ 6,8 N. Lực đẩy Archimedes?", a: 1.0, tol: 0.02, unit: "N", e: "F_A = P − F = 7,8 − 6,8 = 1 N, tương đương 100 cm³ nước bị chiếm chỗ."},
{t: 2, type: "mcq", q: "Hai bình thông nhau đựng nước, một nhánh đổ thêm dầu. Mặt thoáng hai nhánh", o: ["Cao bằng nhau", "Nhánh nước cao hơn", "Nhánh dầu cao hơn", "Không so sánh được"], a: 2, e: "Dầu nhẹ hơn nước nên để cùng áp suất ở đáy, cột dầu phải cao hơn cột nước."},
{t: 3, type: "num", q: "Kéo vật bằng lực 200 N theo phương ngang đi 5 m. Công của lực kéo?", a: 1000, tol: 12.0, unit: "J", e: "A = F·s·cos0° = 200 × 5 = 1 000 J."},
{t: 3, type: "num", q: "Nâng vật 50 kg lên cao 4 m trong 10 s (g = 10 m/s²). Công suất trung bình?", a: 200.0, tol: 2.4, unit: "W", e: "A = mgh = 50·10·4 = 2 000 J ⇒ P = 2 000/10 = 200 W."},
{t: 3, type: "num", q: "Mặt phẳng nghiêng: công có ích 600 J, công toàn phần 800 J. Hiệu suất?", a: 75, tol: 0.9, unit: "%", e: "H = A_ci/A_tp = 600/800 = 75%."},
{t: 3, type: "tf", q: "Công của trọng lực chỉ phụ thuộc độ cao đầu và cuối, không phụ thuộc đường đi.", a: true, e: "Trọng lực là lực thế: A = mg(h₁ − h₂), đi đường nào cũng vậy, kể cả đường vòng."},
{t: 3, type: "num", q: "Vật 2 kg rơi tự do từ độ cao 5 m (g = 10 m/s², bỏ qua sức cản). Vận tốc khi chạm đất?", a: 10.0, tol: 0.12, unit: "m/s", e: "mgh = ½mv² ⇒ v = √(2gh) = √100 = 10 m/s."},
{t: 3, type: "mcq", q: "Trong chuyển động rơi tự do, đại lượng nào tăng và đại lượng nào giảm?", o: ["Động năng tăng, thế năng giảm", "Cả hai cùng tăng", "Động năng giảm, thế năng tăng", "Cả hai không đổi"], a: 0, e: "Độ cao giảm nên thế năng giảm, vận tốc tăng nên động năng tăng; tổng cơ năng không đổi."},
{t: 3, type: "num", q: "Con lắc có cơ năng 2 J, ở vị trí thế năng 0,8 J. Động năng tại đó?", a: 1.2, tol: 0.02, unit: "J", e: "W_đ = W − W_t = 2 − 0,8 = 1,2 J."},
{t: 4, type: "num", q: "Vật cách thấu kính hội tụ f = 10 cm một đoạn 15 cm. Ảnh cách kính bao nhiêu?", a: 30.0, tol: 0.36, unit: "cm", e: "1/d′ = 1/10 − 1/15 = 1/30 ⇒ d′ = 30 cm, ảnh thật ngoài khoảng 2f."},
{t: 4, type: "num", q: "Thấu kính hội tụ f = 8 cm, vật cách 12 cm. Khoảng cách ảnh tới kính?", a: 24.0, tol: 0.288, unit: "cm", e: "d′ = df/(d − f) = 12·8/4 = 24 cm."},
{t: 4, type: "mcq", q: "Thấu kính hội tụ cho ảnh ảo khi", o: ["d > 2f", "f < d < 2f", "d = f", "d < f"], a: 3, e: "Vật nằm trong tiêu cự cho ảnh ảo, cùng chiều, lớn hơn vật."},
{t: 4, type: "tf", q: "Thấu kính phân kì luôn cho ảnh ảo, cùng chiều và nhỏ hơn vật, với mọi vị trí đặt vật.", a: true, e: "Đó là tính chất đặc trưng: ảnh luôn nằm trong khoảng tiêu cự cùng phía vật."},
{t: 4, type: "num", q: "Ảnh thật cao bằng vật qua thấu kính hội tụ f = 12 cm. Vật cách kính bao nhiêu?", a: 24, tol: 0.288, unit: "cm", e: "Ảnh cao bằng vật ⇒ ảnh cách kính bằng vật và đều bằng 2f = 24 cm."},
{t: 4, type: "multi", q: "Ảnh của vật qua thấu kính hội tụ khi d > f có đặc điểm nào?", o: ["Ngược chiều với vật", "Hứng được trên màn", "Luôn lớn hơn vật", "Nằm khác phía vật so với thấu kính"], a: [0, 1, 3], e: "Ảnh thật nên hứng được, ngược chiều, khác phía. Nhưng chỉ lớn hơn vật khi f < d < 2f."},
{t: 4, type: "num", q: "Vật AB cao 4 cm đặt cách thấu kính hội tụ f = 10 cm một đoạn 15 cm. Chiều cao ảnh?", a: 8, tol: 0.096, unit: "cm", e: "d′ = 30 cm; |k| = d′/d = 2 ⇒ ảnh cao 8 cm, ngược chiều."},
{t: 5, type: "num", q: "Đặt 12 V vào hai đầu điện trở 20 Ω. Cường độ dòng điện?", a: 0.6, tol: 0.02, unit: "A", e: "I = U/R = 12/20 = 0,6 A."},
{t: 5, type: "num", q: "Hai điện trở 10 Ω và 15 Ω mắc song song. Điện trở tương đương?", a: 6.0, tol: 0.072, unit: "Ω", e: "R = 10·15/(10+15) = 150/25 = 6 Ω, nhỏ hơn cả hai điện trở thành phần."},
{t: 5, type: "num", q: "Hai điện trở 6 Ω và 12 Ω mắc nối tiếp, đặt vào hiệu điện thế 9 V. Cường độ dòng điện?", a: 0.5, tol: 0.02, unit: "A", e: "R = 18 Ω ⇒ I = 9/18 = 0,5 A, dòng như nhau qua cả hai."},
{t: 5, type: "num", q: "Dây dẫn dài 100 m, tiết diện 0,5 mm², điện trở suất 1,7·10⁻⁸ Ω·m. Điện trở dây?", a: 3.4, tol: 0.0408, unit: "Ω", e: "R = ρl/S = 1,7·10⁻⁸ × 100 / (0,5·10⁻⁶) = 3,4 Ω."},
{t: 5, type: "tf", q: "Trong đoạn mạch nối tiếp, hiệu điện thế giữa hai đầu mỗi điện trở tỉ lệ thuận với điện trở đó.", a: true, e: "U₁/U₂ = R₁/R₂ vì dòng điện bằng nhau."},
{t: 5, type: "mcq", q: "Đèn ghi 6 V – 3 W. Điện trở của đèn khi sáng bình thường là", o: ["2 Ω", "3 Ω", "12 Ω", "18 Ω"], a: 2, e: "R = U²/P = 36/3 = 12 Ω; dòng định mức I = P/U = 0,5 A."},
{t: 5, type: "num", q: "Ba điện trở 3 Ω giống nhau mắc song song. Điện trở tương đương?", a: 1, tol: 0.02, unit: "Ω", e: "R = R/3 = 1 Ω."},
{t: 6, type: "num", q: "R₁ = 10 Ω nối tiếp với cụm (R₂ = 20 Ω song song R₃ = 20 Ω). Điện trở tương đương?", a: 20, tol: 0.24, unit: "Ω", e: "Cụm song song = 20/2 = 10 Ω; cộng R₁ thành 20 Ω."},
{t: 6, type: "num", q: "Bếp điện 220 V – 484 Ω. Công suất tiêu thụ ở đúng hiệu điện thế 220 V?", a: 100.0, tol: 1.2, unit: "W", e: "P = U²/R = 48 400/484 = 100 W."},
{t: 6, type: "num", q: "Bóng 100 W dùng 5 giờ mỗi ngày trong 30 ngày. Điện năng tiêu thụ?", a: 15.0, tol: 0.18, unit: "kWh", e: "0,1 kW × 5 h × 30 ngày = 15 kWh."},
{t: 6, type: "num", q: "Mạch cầu cân bằng có R₁ = 6 Ω, R₂ = 9 Ω, R₃ = 8 Ω. R₄ bằng bao nhiêu?", a: 12.0, tol: 0.144, unit: "Ω", e: "Cân bằng: R₁/R₂ = R₃/R₄ ⇒ R₄ = R₂R₃/R₁ = 9·8/6 = 12 Ω."},
{t: 6, type: "tf", q: "Công suất toả nhiệt trên một điện trở có thể viết là P = I²R hoặc P = U²/R.", a: true, e: "Hai dạng tương đương nhau nhờ U = IR; chọn dạng nào tiện với dữ kiện đã cho."},
{t: 6, type: "mcq", q: "Biến trở R mắc nối tiếp với nguồn có điện trở trong r. Công suất trên biến trở lớn nhất khi", o: ["R rất lớn", "R = 0", "R = r", "R = 2r"], a: 2, e: "P = E²R/(R+r)² đạt cực đại khi R = r, giá trị E²/(4r)."},
{t: 6, type: "num", q: "Truyền công suất 100 kW đi xa bằng đường dây có R = 10 Ω, hiệu điện thế 10 kV. Công suất hao phí?", a: 1000.0, tol: 12.0, unit: "W", e: "P_hp = P²R/U² = (10⁵)²·10/(10⁴)² = 1 000 W, tức 1%."},
{t: 7, type: "num", q: "Đun 2 kg nước tăng thêm 30 °C (c = 4200 J/kg·K). Nhiệt lượng cần?", a: 252000, tol: 3024.0, unit: "J", e: "Q = mcΔt = 2 × 4200 × 30 = 252 000 J = 252 kJ."},
{t: 7, type: "num", q: "Trộn 1 kg nước 80 °C với 2 kg nước 20 °C. Nhiệt độ cân bằng?", a: 40.0, tol: 0.48, unit: "°C", e: "t = (m₁t₁ + m₂t₂)/(m₁+m₂) = (80 + 40)/3 = 40 °C."},
{t: 7, type: "num", q: "Đốt 0,2 kg dầu, năng suất toả nhiệt 44·10⁶ J/kg. Nhiệt lượng toả ra?", a: 8.8, tol: 0.1056, unit: "MJ", e: "Q = q·m = 44·10⁶ × 0,2 = 8,8·10⁶ J = 8,8 MJ."},
{t: 7, type: "num", q: "Đun 2 kg nước từ 20 °C đến 100 °C cần 672 kJ, bếp toả 800 kJ. Hiệu suất bếp?", a: 84.0, tol: 1.008, unit: "%", e: "Q_có ích = 2·4200·80 = 672 000 J; H = 672/800 = 84%."},
{t: 7, type: "tf", q: "Nhiệt lượng vật thu vào phụ thuộc khối lượng, độ tăng nhiệt độ và chất làm vật.", a: true, e: "Q = mcΔt: c đặc trưng cho chất, m và Δt là hai yếu tố còn lại."},
{t: 7, type: "num", q: "Bếp điện 1000 W đun nước 7 phút. Điện năng chuyển thành nhiệt?", a: 420.0, tol: 5.04, unit: "kJ", e: "Q = P·t = 1000 × 420 s = 420 000 J = 420 kJ."},
{t: 7, type: "mcq", q: "Trong suốt quá trình nóng chảy của nước đá, nhiệt độ của nó", o: ["Tăng dần", "Giảm dần", "Không đổi", "Tăng rồi giảm"], a: 2, e: "Nhiệt lượng nhận vào dùng để phá vỡ cấu trúc tinh thể, nhiệt độ giữ ở 0 °C."},
{t: 8, type: "num", q: "Vật cách gương phẳng 40 cm. Ảnh cách vật bao nhiêu?", a: 80, tol: 0.96, unit: "cm", e: "Ảnh đối xứng qua gương nên cách gương 40 cm, cách vật 80 cm."},
{t: 8, type: "mcq", q: "Ảnh của vật qua gương phẳng là", o: ["Ảnh thật, ngược chiều", "Ảnh ảo, cùng chiều, bằng vật", "Ảnh ảo, nhỏ hơn vật", "Ảnh thật, lớn hơn vật"], a: 1, e: "Ảnh ảo đối xứng, cùng chiều, cùng kích thước, không hứng được trên màn."},
{t: 8, type: "num", q: "Thấu kính phân kì f = 20 cm, vật cách 30 cm. Ảnh ảo cách kính bao nhiêu?", a: 12.0, tol: 0.144, unit: "cm", e: "1/d′ = 1/f − 1/d với f = −20 ⇒ |d′| = df/(d+f) = 30·20/50 = 12 cm, cùng phía vật."},
{t: 8, type: "tf", q: "Ảnh của một vật qua gương phẳng có thể hứng được trên màn chắn.", a: false, e: "Ảnh là ảnh ảo: chùm tia phản xạ không hội tụ thật, đặt màn không thu được ảnh."},
{t: 8, type: "num", q: "Ánh sáng truyền trong môi trường có vận tốc 2·10⁸ m/s. Chiết suất của môi trường?", a: 1.5, tol: 0.02, unit: "", e: "n = c/v = 3·10⁸/2·10⁸ = 1,5, cỡ của thuỷ tinh."},
{t: 8, type: "mcq", q: "Chiếu tia sáng tới gương phẳng với góc tới 30°. Góc hợp bởi tia tới và tia phản xạ là", o: ["30°", "60°", "90°", "120°"], a: 1, e: "Góc phản xạ bằng góc tới 30°, hai tia nằm hai bên pháp tuyến ⇒ góc giữa chúng là 60°."},
{t: 9, type: "mcq", q: "Trộn ánh sáng đỏ với ánh sáng lục ta được ánh sáng", o: ["Trắng", "Vàng", "Xanh lam", "Đen"], a: 1, e: "Trộn hai ánh sáng màu với nhau cho màu khác; đỏ + lục cho vàng."},
{t: 9, type: "tf", q: "Vật màu đỏ tán xạ tốt ánh sáng đỏ và tán xạ kém các ánh sáng màu khác.", a: true, e: "Đó là lý do đặt vật đỏ dưới ánh sáng xanh thì vật gần như đen."},
{t: 9, type: "mcq", q: "Nhìn một tờ giấy trắng qua kính lọc màu đỏ, ta thấy tờ giấy", o: ["Trắng", "Đỏ", "Đen", "Xanh"], a: 1, e: "Kính lọc chỉ cho ánh sáng đỏ đi qua; giấy trắng tán xạ đủ màu nên phần lọt qua là đỏ."},
{t: 9, type: "num", q: "Chiếu tia sáng từ không khí vào nước, góc tới 45°, góc khúc xạ 32°. Góc lệch giữa tia tới và tia khúc xạ?", a: 13, tol: 0.156, unit: "°", e: "Tia khúc xạ gãy về phía pháp tuyến nên lệch góc 45° − 32° = 13°."},
{t: 9, type: "tf", q: "Ánh sáng trắng là hỗn hợp của nhiều ánh sáng đơn sắc có màu biến thiên liên tục từ đỏ đến tím.", a: true, e: "Đó là kết luận từ thí nghiệm tán sắc của Newton qua lăng kính."},
{t: 10, type: "num", q: "Máy biến áp có N₁ = 1000 vòng, N₂ = 5000 vòng, đặt vào cuộn sơ cấp 220 V. Hiệu điện thế thứ cấp?", a: 1100, tol: 13.2, unit: "V", e: "U₂/U₁ = N₂/N₁ = 5 ⇒ U₂ = 1 100 V (máy tăng áp)."},
{t: 10, type: "num", q: "Máy biến áp lý tưởng: U₁ = 220 V, U₂ = 1100 V, dòng sơ cấp 10 A. Dòng thứ cấp?", a: 2.0, tol: 0.024, unit: "A", e: "P không đổi: U₁I₁ = U₂I₂ ⇒ I₂ = 2200/1100 = 2 A."},
{t: 10, type: "mcq", q: "Dòng điện xoay chiều là dòng điện", o: ["Có chiều không đổi", "Có cường độ không đổi", "Luôn đổi chiều theo chu kì", "Chỉ chạy một chiều"], a: 2, e: "Chiều và cường độ biến thiên tuần hoàn theo thời gian, ở lưới điện Việt Nam 50 Hz."},
{t: 10, type: "tf", q: "Máy phát điện xoay chiều hoạt động dựa trên hiện tượng cảm ứng điện từ.", a: true, e: "Cuộn dây quay trong từ trường khiến số đường sức qua nó biến thiên, sinh suất điện động cảm ứng."},
{t: 10, type: "mcq", q: "Muốn tăng lực từ của nam châm điện, ta", o: ["Giảm số vòng dây", "Tăng cường độ dòng điện", "Đổi chiều dòng điện", "Dùng lõi nhựa thay lõi sắt"], a: 1, e: "Tăng I hoặc tăng số vòng dây đều làm từ trường mạnh hơn; đổi chiều chỉ đổi cực."},
{t: 10, type: "num", q: "Cùng công suất truyền đi, nếu tăng hiệu điện thế đường dây lên 10 lần thì công suất hao phí giảm bao nhiêu lần?", a: 100, tol: 1.2, unit: "lần", e: "P_hp ~ 1/U² nên tăng U 10 lần thì hao phí giảm 100 lần."},
{t: 11, type: "num", q: "Thí nghiệm đo điện trở: vôn kế chỉ 6,0 V, ampe kế chỉ 0,5 A. R bằng bao nhiêu?", a: 12.0, tol: 0.144, unit: "Ω", e: "R = U/I = 6,0/0,5 = 12 Ω. Sai số lấy theo nửa vạch chia nhỏ nhất của mỗi đồng hồ."},
{t: 11, type: "mcq", q: "Để đo điện trở bằng vôn kế và ampe kế, cách mắc đúng là", o: ["Ampe kế song song, vôn kế nối tiếp", "Cả hai nối tiếp với R", "Ampe kế nối tiếp, vôn kế song song với R", "Cả hai song song với R"], a: 2, e: "Ampe kế phải nối tiếp để đo dòng qua R; vôn kế song song để đo đúng hiệu điện thế hai đầu R."},
{t: 11, type: "num", q: "Thí nghiệm đo tiêu cự: vật cách thấu kính 30 cm, màn cách 15 cm cho ảnh rõ. Tiêu cự?", a: 10.0, tol: 0.12, unit: "cm", e: "1/f = 1/30 + 1/15 = 1/10 ⇒ f = 10 cm."},
{t: 11, type: "num", q: "Treo vật vào lực kế: ngoài không khí 5,4 N, ngập trong nước 3,24 N. Khối lượng riêng của vật? (d_nước = 10 000 N/m³)", a: 2500, tol: 30.0, unit: "kg/m³", e: "F_A = 2,16 N ⇒ V = 2,16/10 000 = 2,16·10⁻⁴ m³; m = 0,54 kg ⇒ D = 0,54/2,16·10⁻⁴ = 2 500 kg/m³."},
{t: 11, type: "tf", q: "Trong thí nghiệm đo điện trở, phải thay đổi con chạy biến trở để lấy nhiều cặp số liệu rồi mới kết luận.", a: true, e: "Một cặp số liệu không cho biết sai số; nhiều điểm và đồ thị I–U mới đánh giá được kết quả."},
{t: 11, type: "mcq", q: "Khi đọc số chỉ trên đồng hồ kim, sai số thường lấy bằng", o: ["Cả vạch chia nhỏ nhất", "Nửa vạch chia nhỏ nhất", "Hai vạch chia nhỏ nhất", "Không cần sai số"], a: 1, e: "Mắt chỉ phân biệt được khoảng nửa vạch, nên sai số đọc là nửa độ chia nhỏ nhất."},
{t: 11, type: "order", q: "Sắp xếp đúng trình tự thí nghiệm đo tiêu cự thấu kính hội tụ.", s: ["Bố trí nến, thấu kính, màn trên giá quang học thẳng hàng", "Đặt vật ngoài 2f, dịch màn đến khi ảnh rõ nét nhất", "Đọc và ghi d, d′ vào bảng", "Lặp lại với ba vị trí vật khác nhau", "Tính f cho từng lần rồi lấy trung bình"], e: "Phải căn thẳng hàng trước, sau đó mới dịch màn; ba lần đo để giảm sai số ngẫu nhiên."},
{t: 11, type: "order", q: "Sắp xếp các bước đo khối lượng riêng của một vật rắn bằng lực kế.", s: ["Treo vật vào lực kế, đọc trọng lượng P trong không khí", "Nhúng vật ngập hoàn toàn trong nước, đọc F", "Tính F_A = P − F, suy ra thể tích V = F_A/d_nước", "Tính khối lượng m = P/10 rồi D = m/V"], e: "Thứ tự này tránh phải đo thể tích bằng bình chia độ khi vật không lọt bình."},
{t: 12, type: "num", q: "R₁ = 4 Ω nối tiếp với (R₂ = 6 Ω song song R₃ = 3 Ω), U = 12 V. Cường độ dòng mạch chính?", a: 2.0, tol: 0.024, unit: "A", e: "Cụm song song = 6·3/9 = 2 Ω; R = 6 Ω ⇒ I = 2 A."},
{t: 12, type: "num", q: "Vật 0,5 kg ở độ cao 2 m (g = 10 m/s²). Thế năng trọng trường?", a: 10.0, tol: 0.12, unit: "J", e: "W_t = mgh = 0,5·10·2 = 10 J, chọn mốc tại mặt đất."},
{t: 12, type: "num", q: "Nhiệt lượng để 0,5 kg nước tăng 20 °C (c = 4200 J/kg·K)?", a: 42.0, tol: 0.504, unit: "kJ", e: "Q = 0,5 × 4200 × 20 = 42 000 J = 42 kJ."},
{t: 12, type: "tf", q: "Điện trở tương đương của đoạn mạch song song luôn nhỏ hơn điện trở nhỏ nhất trong đoạn.", a: true, e: "Vì có thêm đường cho dòng điện đi, R giảm so với từng nhánh."},
{t: 12, type: "num", q: "Thấu kính hội tụ f = 12 cm, vật cách 36 cm. Ảnh cách kính?", a: 18.0, tol: 0.216, unit: "cm", e: "d′ = df/(d−f) = 36·12/24 = 18 cm; ảnh thật, ngược chiều, cao bằng nửa vật."},
{t: 12, type: "mcq", q: "Đơn vị nào KHÔNG phải của công suất?", o: ["W", "J/s", "kW", "J·s"], a: 3, e: "Công suất = công/thời gian nên đơn vị là J/s = W; J·s là đơn vị của một đại lượng khác (tác dụng của dòng điện)."},
{t: 12, type: "num", q: "Một bóng đèn 220 V – 60 W sáng bình thường. Điện trở của đèn?", a: 806.6667, tol: 9.68, unit: "Ω", e: "R = U²/P = 48 400/60 ≈ 806,7 Ω."}
];
QUIZ.push(...QUIZ_EXTRA4);

const QA_EXTRA4 = [
{t: 1, q: "Vì sao trên cùng một quãng đường, vận tốc trung bình không bằng trung bình cộng hai vận tốc?", k: "van toc trung binh|trung binh cong|sai lam|hai nua quang duong", a: "Vì thời gian hai chặng khác nhau: chặng nhanh mất ít thời gian nên ít ảnh hưởng. Dùng <code>v<sub>tb</sub> = 2v₁v₂/(v₁+v₂)</code> cho hai nửa quãng đường bằng nhau."},
{t: 1, q: "Khi nào dùng công thức cộng vận tốc dạng cộng và khi nào dùng dạng trừ?", k: "cong van toc|thuyen|dong nuoc|xuoi|nguoc|dau", a: "Xuôi chiều (thuyền − nước, người − thang cuốn) thì cộng; ngược chiều thì trừ. Luôn cộng dạng vectơ: <code>v⃗<sub>13</sub> = v⃗<sub>12</sub> + v⃗<sub>23</sub></code>, rồi mới xét dấu."},
{t: 2, q: "Đặt vật lên cân trong thang máy đang đi lên nhanh dần, số chỉ thay đổi thế nào?", k: "can|thang may|trong luong bieu kien|nhanh dan|cham dan", a: "Số chỉ tăng, vì cân phải tác dụng lực lớn hơn trọng lượng để tạo gia tốc hướng lên: <code>N = m(g + a)</code>. Đi xuống nhanh dần thì số chỉ giảm."},
{t: 2, q: "Tại sao tàu thuỷ bằng thép nặng vẫn nổi?", k: "tau thuy|thep|noi|the tich chiem cho|trong luong rieng trung binh", a: "Vì toàn bộ thân tàu là một khối rỗng chiếm thể tích nước rất lớn. Trọng lượng riêng trung bình của cả tàu (kể cả khoang khí) nhỏ hơn của nước."},
{t: 3, q: "Công suất ghi trên máy có phải là công suất thực tế máy luôn sinh ra không?", k: "cong suat dinh muc|thuc te|hao phi|hieu suat", a: "Không. Đó là công suất định mức. Công suất thực tế nhỏ hơn vì hao phí: <code>P<sub>thực</sub> = H·P<sub>định mức</sub></code>."},
{t: 3, q: "Tại sao đi bộ đường dài lại mệt hơn đi trên cùng quãng đường bằng phẳng ngắn hơn?", k: "cong|cong can|ma sat|nang luong|met", a: "Cơ thể vẫn phải sinh công để thắng ma sát và nâng hạ trọng tâm. Cùng độ cao nhưng đường dài hơn ⇒ công của lực cản lớn hơn, năng lượng phải cung cấp nhiều hơn."},
{t: 4, q: "Vì sao khi chụp ảnh phải lấy nét?", k: "may anh|lay net|tieu cu|anh that|man", a: "Vì phim/cảm biến đóng vai trò cái màn cố định, muốn ảnh rõ thì phải dịch thấu kính để ảnh rơi đúng mặt phẳng cảm biến — tức thay đổi d′."},
{t: 4, q: "Ảnh ảo của thấu kính hội tụ có hứng được trên màn không, vì sao vẫn nhìn thấy?", k: "anh ao|hung man|nhin thay|thau kinh hoi tu", a: "Không hứng được vì các tia ló phân kì. Nhưng mắt đặt phía sau thấu kính vẫn nhận được chùm phân kì đó và “kéo dài” chúng về phía trước để thấy ảnh."},
{t: 5, q: "Vì sao ampe kế phải mắc nối tiếp và có điện trở rất nhỏ?", k: "ampe ke|noi tiep|dien tro nho|sai so", a: "Mắc nối tiếp để dòng cần đo chạy qua nó. Điện trở phải nhỏ để không làm thay đổi dòng điện của mạch, nếu không số đo sai."},
{t: 5, q: "Vì sao vôn kế phải mắc song song và có điện trở rất lớn?", k: "von ke|song song|dien tro lon|sai so", a: "Song song để đo hiệu điện thế giữa hai điểm. Điện trở lớn để dòng rẽ qua vôn kế không đáng kể, không làm lệch trạng thái mạch."},
{t: 6, q: "Khi hai đèn mắc nối tiếp, đèn nào sáng hơn?", k: "hai den|noi tiep|sang hon|cong suat|dien tro", a: "Đèn có điện trở lớn hơn sáng hơn vì cùng dòng: <code>P = I²R</code>. Mắc song song thì ngược lại — đèn có điện trở nhỏ hơn sáng hơn do <code>P = U²/R</code>."},
{t: 6, q: "Vì sao đường dây tải điện phải dùng hiệu điện thế rất cao?", k: "truyen tai|hao phi|hieu dien the cao|1/U2", a: "Công suất hao phí <code>P<sub>hp</sub> = P²R/U²</code> tỉ lệ nghịch với bình phương hiệu điện thế. Tăng U 10 lần thì hao phí giảm 100 lần."},
{t: 7, q: "Vì sao nước đá đang tan lại ở 0 °C dù vẫn nhận nhiệt?", k: "nuoc da|tan|0 do|nong chay|nhiet do khong doi", a: "Nhiệt lượng nhận vào dùng để phá vỡ liên kết tinh thể chứ không làm tăng động năng trung bình của phân tử, nên nhiệt độ không đổi."},
{t: 7, q: "Vì sao ban ngày ở biển gió thổi từ biển vào đất liền?", k: "gio bien|doi luu|nhiet dung rieng|ban ngay", a: "Đất nóng nhanh hơn nước nên không khí trên đất bốc lên, không khí mát từ biển tràn vào thay chỗ. Ban đêm thì đảo chiều."},
{t: 8, q: "Vì sao ảnh trong gương phẳng không hứng được nhưng lại đúng chiều cao?", k: "guong phang|anh ao|do lon|doi xung", a: "Vì ảnh là giao của các tia phản xạ kéo dài về phía sau gương. Khoảng cách và kích thước đối xứng nên bằng vật, nhưng không có ánh sáng thật hội tụ ở đó."},
{t: 8, q: "Kính chiếu hậu ô tô dùng gương gì và vì sao?", k: "kinh chieu hau|guong cau loi|guong cau lom|thi truong", a: "Gương cầu lồi: vùng nhìn thấy rộng hơn gương phẳng cùng kích thước, đổi lại ảnh nhỏ hơn vật nên khó ước lượng khoảng cách."},
{t: 9, q: "Vì sao ban đêm nhìn lá cây có màu gần đen?", k: "la cay|mau den|tan xa|anh sang|ban dem", a: "Lá tán xạ tốt ánh sáng lục; dưới ánh sáng yếu và lệch màu của đèn đường, phần lớn các màu khác bị hấp thụ nên lá trông sẫm."},
{t: 10, q: "Vì sao máy biến áp không dùng được với dòng điện một chiều?", k: "may bien ap|mot chieu|xoat chieu|cam ung|tu thong bien thien", a: "Cần từ thông biến thiên mới có suất điện động cảm ứng. Dòng một chiều cho từ thông không đổi nên cuộn thứ cấp không có điện áp."},
{t: 10, q: "Làm sao biết một nam châm còn từ tính hay đã mất?", k: "nam cham|tu tinh|thu nghiem|kim nam cham|man sat", a: "Đưa lại gần kim nam châm hoặc vài đinh sắt: nếu kim lệch hoặc đinh bị hút thì còn từ tính. Đốt nóng hoặc gõ mạnh làm nam châm yếu dần."},
{t: 11, q: "Vì sao phải mắc vôn kế song song đúng hai đầu điện trở cần đo, không phải hai đầu cả mạch?", k: "von ke|do dien tro|hai dau|sai|noi tiep", a: "Vì R = U/I phải dùng đúng U của chính điện trở đó. Mắc sang hai đầu cả mạch sẽ cộng thêm hiệu điện thế trên ampe kế và dây nối, kết quả sai."},
{t: 11, q: "Bảng số liệu nên ghi bao nhiêu điểm là đủ?", k: "bang so lieu|bao nhieu diem|do thi|sai so|5 diem", a: "Tối thiểu 5 điểm rải đều trong khoảng đo. Vẽ đồ thị rồi mới kết luận, vì đồ thị phát hiện được điểm đo sai mà bảng số liệu thì không."},
{t: 11, q: "Nếu các điểm đo không nằm thẳng hàng trên đồ thị thì làm gì?", k: "do thi|khong thang hang|sai so|duong trung binh|loai diem", a: "Vẽ đường thẳng đi “giữa” các điểm sao cho tổng khoảng cách lệch nhỏ nhất, không nối từng điểm. Điểm lệch quá xa nên kiểm tra lại phép đo trước khi loại."},
{t: 12, q: "Trong đề thi, câu thực nghiệm thường được trình bày theo mấy phần?", k: "thuc nghiem|trinh bay|de thi|phuong an|cach lam", a: "Bốn phần: (1) mục đích, (2) dụng cụ, (3) các bước tiến hành, (4) công thức tính và xử lý kết quả kèm sai số."},
{t: 12, q: "Vì sao phải ghi đơn vị ngay trong bước tính?", k: "don vi|trinh bay|bai thi|sai don vi|diem", a: "Đơn vị là một phần của kết quả; ghi đúng đơn vị vừa cho điểm trình bày, vừa giúp phát hiện lỗi đổi đơn vị — lỗi làm mất điểm nhiều nhất trong bài điện và nhiệt."},
{t: 4, q: "Vật dịch lại gần thấu kính hội tụ thì ảnh dịch về đâu?", k: "dich vat|dich anh|thau kinh|gan|xa", a: "Khi d giảm (vẫn lớn hơn f), d′ tăng: ảnh dịch ra xa và lớn dần. Khi d tiến sát f thì d′ tiến tới vô cực."},
{t: 6, q: "Vì sao khi mắc thêm một bóng đèn song song, các đèn còn lại tối đi?", k: "mac them|song song|toi di|dien tro trong|sut ap", a: "Vì dòng tổng tăng, hiệu điện thế rơi trên điện trở trong và dây dẫn tăng, nên hiệu điện thế đặt vào các đèn giảm."}
];
QA.push(...QA_EXTRA4);

const SOLVE_EXTRA4 = [
{t: 6, title: "Đèn sáng bình thường — tìm biến trở và công suất tiêu hao", problem: "Nguồn E = 12 V, điện trở trong r = 1 Ω. Đèn ghi 6 V – 3 W mắc nối tiếp với biến trở R. Tìm R để đèn sáng bình thường và công suất tiêu hao trên biến trở khi đó.", steps: ["Đèn sáng bình thường ⇒ hiệu điện thế hai đầu đèn đúng 6 V và dòng qua đèn đúng dòng định mức.", "Dòng định mức: I = P/U = 3/6 = 0,5 A. Điện trở đèn R_đ = U²/P = 36/3 = 12 Ω.", "Sụt áp trên điện trở trong: U_r = I·r = 0,5 × 1 = 0,5 V.", "Định luật Ôm cho cả mạch: E = U_đ + U_R + U_r ⇒ 12 = 6 + U_R + 0,5 ⇒ U_R = 5,5 V.", "Điện trở biến trở: R = U_R/I = 5,5/0,5 = 11 Ω.", "Công suất tiêu hao trên biến trở: P_R = I²R = 0,25 × 11 = 2,75 W; kiểm tra công suất toàn mạch P = 12 × 0,5 = 6 W = 3 W (đèn) + 2,75 W + 0,25 W (trong)."], answer: "R = 11 Ω; P_R = 2,75 W"},
{t: 11, title: "Đo tiêu cự bằng phương pháp Bessel (vật – màn cố định)", problem: "Giữ vật và màn cách nhau L = 90 cm. Dịch thấu kính hội tụ giữa chúng, thấy có hai vị trí cho ảnh rõ nét, hai vị trí cách nhau 30 cm. Tính tiêu cự thấu kính.", steps: ["Gọi d là khoảng cách vật – thấu kính ở một vị trí cho ảnh rõ, thì d + d′ = L.", "Từ 1/f = 1/d + 1/d′ với d′ = L − d, rút ra phương trình bậc hai: d² − Ld + Lf = 0.", "Phương trình có hai nghiệm d₁, d₂ thoả d₁ + d₂ = L và d₁d₂ = Lf.", "Hiệu hai nghiệm chính là khoảng cách hai vị trí thấu kính: Δ = |d₁ − d₂| = 30 cm.", "Bình phương: Δ² = L² − 4Lf ⇒ f = (L² − Δ²)/(4L) = (8100 − 900)/360 = 20 cm.", "Kiểm tra: với f = 20 cm, L = 90 cm thì hai nghiệm d = 60 cm và 30 cm, cách nhau đúng 30 cm."], answer: "f = 20 cm"},
{t: 7, title: "Bếp điện đun nước — thời gian khi có hiệu suất", problem: "Bếp điện 220 V – 1 000 W đun 1 lít nước từ 20 °C đến sôi. Hiệu suất của bếp là 80%, nhiệt dung riêng của nước 4 200 J/kg·K. Tính thời gian đun.", steps: ["Khối lượng nước: m = 1 kg (1 lít nước).", "Nhiệt lượng có ích: Q_ci = mcΔt = 1 × 4 200 × 80 = 336 000 J.", "Vì H = Q_ci/Q_tp ⇒ nhiệt lượng bếp phải toả: Q_tp = Q_ci/H = 336 000/0,8 = 420 000 J.", "Bếp có công suất 1 000 W nên Q_tp = P·t ⇒ t = Q_tp/P = 420 000/1 000 = 420 s.", "Đổi ra phút: 7 phút. Nhận xét: 20% năng lượng mất vào môi trường, nắp càng kín thì H càng cao."], answer: "t = 420 s = 7 phút"},
{t: 2, title: "Khối nước đá nổi — phần chìm, phần nổi và mực nước khi tan", problem: "Một khối nước đá thể tích 200 cm³ (D = 900 kg/m³) thả vào cốc nước. Tính thể tích phần chìm, phần nổi và cho biết mực nước thay đổi thế nào khi đá tan hết.", steps: ["Khối lượng đá: m = D·V = 900 × 200·10⁻⁶ = 0,18 kg ⇒ trọng lượng P = 1,8 N.", "Nổi cân bằng ⇒ F_A = P ⇒ 10 000 × V_chìm = 1,8 ⇒ V_chìm = 1,8·10⁻⁴ m³ = 180 cm³.", "Phần nổi: V_nổi = 200 − 180 = 20 cm³, tức 10% thể tích.", "Khi tan, khối đá thành 0,18 kg nước, chiếm thể tích 180 cm³ — đúng bằng phần thể tích đã chìm.", "Vậy mực nước trong cốc không đổi. Nếu khối đá có bọt khí hoặc vật nặng bên trong thì kết luận thay đổi."], answer: "V_chìm = 180 cm³; V_nổi = 20 cm³; mực nước không đổi"},
{t: 4, title: "Ảnh ảo cao gấp ba, cách vật 20 cm — tìm tiêu cự", problem: "Vật sáng AB vuông góc trục chính của thấu kính hội tụ cho ảnh ảo A′B′ cùng chiều cao gấp 3 lần vật, ảnh cách vật 20 cm. Tính tiêu cự.", steps: ["Ảnh ảo, cùng chiều ⇒ vật nằm trong tiêu cự d < f, ảnh cùng phía vật và xa hơn: d′ < 0 theo quy ước, |d′| = 3d (vì |k| = |d′|/d = 3).", "Ảnh cách vật 20 cm ⇒ |d′| − d = 20 ⇒ 3d − d = 20 ⇒ d = 10 cm, |d′| = 30 cm.", "Công thức thấu kính với d′ = −30 cm: 1/f = 1/d + 1/d′ = 1/10 − 1/30 = 2/30.", "Suy ra f = 15 cm. Kiểm tra lại: d = 10 < f = 15 nên đúng là ảnh ảo.", "Kết luận: vật cách kính 10 cm, ảnh ảo cách kính 30 cm cùng phía, cao 3 lần vật."], answer: "f = 15 cm"},
{t: 6, title: "Công suất trên biến trở đạt cực đại", problem: "Nguồn E = 12 V, r = 2 Ω nối với biến trở R. Tìm R để công suất tiêu thụ trên biến trở lớn nhất và tính giá trị lớn nhất đó.", steps: ["Dòng mạch chính: I = E/(R + r).", "Công suất trên biến trở: P = I²R = E²R/(R + r)².", "Chia cả tử và mẫu cho R: P = E²/(R + 2r + r²/R). Mẫu nhỏ nhất khi R = r²/R, tức R = r.", "Vậy P cực đại khi R = r = 2 Ω.", "Giá trị cực đại P_max = E²/(4r) = 144/8 = 18 W; khi đó U_R = E/2 = 6 V và hiệu suất của nguồn chỉ 50%.", "Nhận xét: muốn hiệu suất cao thì phải chọn R ≫ r, đánh đổi với công suất ra."], answer: "R = 2 Ω; P_max = 18 W"}
];
SOLVE.push(...SOLVE_EXTRA4);
