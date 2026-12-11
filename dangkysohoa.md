# Hướng dẫn sử dụng – App đăng ký tự động hóa công việc

**Công ty Dệt Liên Châu · Dự án chuyển đổi tự động hóa các phòng ban**

Link app: https://claude.ai/artifact/AVkEM83rF3t3qp5NtwyrD9

## 1. Mục đích

Các phòng ban đăng ký những công việc thủ công, lặp đi lặp lại cần được tự động hóa. Ban dự án theo dõi từng việc đã được tự động hóa hay chưa, và ước tính số giờ tiết kiệm được mỗi tháng.

## 2. Cách đăng ký một công việc

1. Mở link app, bấm **+ Đăng ký công việc**.
2. Điền các thông tin:

| Trường | Ý nghĩa |
|---|---|
| Tên công việc * | Mô tả ngắn, VD: "Tổng hợp sản lượng dệt cuối ca" |
| Phòng ban * | Chọn phòng ban đang làm công việc này |
| Người đăng ký * | Họ tên người đề xuất |
| Mã số nhân viên * | Mã nhân viên của người đăng ký |
| File / dữ liệu gốc | Dữ liệu đầu vào đang nằm ở đâu. Mỗi file một dòng gồm: **tên file**, **bộ phận đang giữ dữ liệu**, **link nguồn**. Bấm "+ Thêm file dữ liệu" để thêm nhiều file, "✕" để xóa dòng. Link bắt đầu bằng `https://` sẽ bấm mở được; đường dẫn thư mục nội bộ (VD `\\server\kho\...`) chỉ hiện dạng chữ để sao chép |
| File đầu ra mong muốn * | Kết quả sau khi tự động hóa. Mỗi file một dòng gồm: tên file, định dạng (Excel, Word, PDF, CSV, Dashboard/web, Email, Khác), bộ phận nhận, link file mẫu. Cần ít nhất một file |
| Kết quả xem xét, người xem xét, nhận xét | Ban dự án điền khi rà soát: Chờ xem xét / Đã duyệt / Cần bổ sung / Không thực hiện |
| Mô tả hiện trạng | Hiện đang làm thủ công thế nào, dùng file/phần mềm gì |
| Tần suất | Hàng ngày / hàng tuần / hàng tháng / theo quý, đợt / nhiều lần mỗi ngày |
| Thời gian mỗi lần (phút) | Thời gian trung bình cho một lần thực hiện |
| Mức ưu tiên | Cao / Trung bình / Thấp |
| Đã tự làm chưa? | Trạng thái hiện tại (xem mục 3) |
| Ghi chú giải pháp / công cụ | Excel macro, Power Automate, Python, Google Sheets… |

(*) là các trường bắt buộc: **tất cả các trường đăng ký đều bắt buộc**, kể cả từng ô trong mỗi dòng file dữ liệu gốc và file đầu ra. Ô còn thiếu sẽ được tô đỏ khi bấm Lưu. Riêng mục "Xem xét của ban dự án" không bắt buộc vì do ban dự án điền sau.

3. Bấm **Lưu**.

## 3. Cột "Đã tự làm chưa?"

| Trạng thái | Ý nghĩa |
|---|---|
| Chưa tự động hóa | Mới đăng ký, chưa bắt đầu |
| Đang triển khai | Đang xây dựng giải pháp |
| Đã tự động hóa | Hoàn thành, đang sử dụng |

Đổi trạng thái trực tiếp trên từng dòng bằng ô chọn màu, không cần mở form.

## 4. Các chỉ số tổng quan

- Số công việc đã đăng ký và số lượng theo từng trạng thái.
- **Tỷ lệ hoàn thành** = số việc "Đã tự động hóa" / tổng số việc.
- **Giờ tiết kiệm mỗi tháng** = số lần mỗi tháng × số phút mỗi lần ÷ 60.
  - Quy ước số lần mỗi tháng: hàng ngày = 22, hàng tuần = 4, hàng tháng = 1, theo quý/đợt = 0,25, nhiều lần mỗi ngày = 60.
  - Hiển thị dạng "đã tiết kiệm / tiềm năng": chỉ tính việc đã tự động hóa so với tất cả việc đã đăng ký.

## 5. Tìm kiếm, lọc, xuất dữ liệu

- Ô tìm kiếm: theo tên việc, người đăng ký, mô tả, giải pháp.
- Lọc theo phòng ban và theo trạng thái.
- **Xuất CSV**: tải danh sách đang hiển thị (theo bộ lọc), mở được bằng Excel.
- Sửa hoặc xóa từng dòng ở cột cuối. Xóa cần bấm hai lần để xác nhận.

## 6. Phân quyền và chia sẻ (dành cho người quản trị dự án)

- Trang mới tạo chỉ chủ sở hữu xem được. Dùng nút **Share** trên trang để mời người dùng.
- Cấp quyền **Contributor** trở lên cho các trưởng bộ phận để họ thêm, sửa được. Quyền Viewer chỉ xem.
- Dữ liệu dùng chung: mọi người mở trang đều thấy cập nhật ngay.
- Người chưa đăng nhập chỉ lưu tạm trên trình duyệt của họ, không đồng bộ với người khác.
- Trang đang trống. Có nút thêm dữ liệu mẫu để xem thử, nên xóa các dòng mẫu trước khi triển khai chính thức.

## 7. Gợi ý quy trình vận hành

1. Ban dự án gửi link cho các trưởng bộ phận, yêu cầu mỗi phòng đăng ký các công việc lặp lại.
2. Hết hạn đăng ký, lọc theo **Mức ưu tiên cao** và **giờ tiết kiệm mỗi tháng** để chọn việc làm trước.
3. Cập nhật trạng thái hằng tuần trong buổi họp dự án.
4. Cuối kỳ, xuất CSV để báo cáo lên ban giám đốc.

## 8. Hướng mở rộng

- Thêm cột deadline và người phụ trách bên CNTT.
- Phân loại "phòng ban tự làm" hay "nhờ CNTT làm".
- Màn hình tổng hợp theo phòng ban.
