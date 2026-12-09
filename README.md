# Personal-AI-Assistants

Ứng dụng cá nhân (miễn phí, tự chạy trên máy bạn): theo dõi **gym** và **chi tiêu**, có trang tổng kết hôm nay. Email, tin nhắn, Facebook, YouTube sẽ làm sau.

## Yêu cầu

- **Node.js 22 LTS** (có file `.nvmrc`) và git.
- Không dùng Node quá mới (ví dụ 26): thư viện SQLite chưa có bản dựng sẵn, `npm install` sẽ đòi Python và công cụ build C++ rồi báo lỗi `node-gyp`.

## Chạy

```bash
npm install
npm run import:exercises   # tải ~880 bài tập (một lần)
npm run dev                # http://localhost:5173
```

Chạy bản production:

```bash
npm run build && npm start   # http://127.0.0.1:3000
```

Nhập chi tiêu bằng một dòng, ví dụ `ăn trưa 45k`, `cafe 1tr`, `hôm qua grab 50k`.

## Dùng trên điện thoại (cùng mạng nhà)

```bash
HOST=0.0.0.0 ORIGIN=http://<ip-máy-tính>:3000 npm start
```

Mở `http://<ip-máy-tính>:3000` trên điện thoại.

> **Cảnh báo:** app chưa có đăng nhập. Chỉ dùng trong mạng riêng. Không đưa lên internet công khai trước khi có xác thực, vì ai biết địa chỉ cũng xem được chi tiêu và lịch tập của bạn.

## Sao lưu

Toàn bộ dữ liệu nằm trong một file: `data/app.db` (đổi bằng biến `DB_PATH`). Sao lưu = copy file này.
