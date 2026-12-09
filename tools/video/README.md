# Công cụ làm video (lexvid)

Từ kịch bản trong dashboard và giọng bạn thu, ra video (mp4; 9:16, 16:9 hoặc 1:1) kèm phụ đề (.srt).
Phần tiếng do Python lo; phần hình do Remotion vẽ (`studio/`, xem `studio/README.md`).

- **Ảnh mẫu từng kiểu cảnh: `catalog/README.md`**
- Plan: `.agents/cong-cu-video-plan-2026-12.md`
- Issue tổng: hoanglongne/cortex#194, bộ máy hình: hoanglongne/cortex#201 (`.agents/bo-may-video-plan-2026-12.md`)

| Chế độ | Bạn làm | Máy làm |
|---|---|---|
| `faceless` | Thu **phần tiếng Việt** | Lọc ồn, tách đoạn, đọc câu `{tiếng Anh}` bằng Kokoro (cùng họ giọng với app), Remotion vẽ cảnh và phụ đề |
| `cam` | Quay **cả kịch bản** | Lọc ồn, cắt khoảng lặng (auto-editor), Remotion vẽ chữ trên hình và phụ đề, cắt khung, xuất project Kdenlive |

## Cài (một lần)

```bash
# Cần Python 3.10+, Node.js 20+ và ffmpeg (Mac: brew install ffmpeg node · Windows: winget install ffmpeg OpenJS.NodeJS)
python3 -m venv .venv
.venv/bin/pip install -r tools/video/requirements.txt
.venv/bin/python tools/video/lexvid.py setup    # tải giọng Anh Kokoro (~120 MB) vào ~/.cache/lexvid
(cd tools/video/studio && npm ci)                # phần vẽ hình (Remotion)
.venv/bin/python tools/video/lexvid.py check
```

## Làm một video

1. **Dashboard → Nội dung → mở video.** Trong kịch bản, câu tiếng Anh để trong `{ }`:
   ```
   [4-12s]
   NÓI: Người ta nhắn gọn vầy thôi: {Running late, be there in 15.}
   CHỮ: Running late, be there in 15.
   ```
   Bấm **Tải gói dựng** để tải file `<tên>.video.json`.
2. **Thu hoặc quay:**
   - **faceless:** Teleprompter → bật **Thu tiếng Việt**. Đọc các đoạn có số theo thứ tự, **nghỉ khoảng 1 giây giữa các đoạn**. Câu chữ mờ là máy đọc, bạn bỏ qua. Thu bằng app ghi âm của điện thoại (m4a là được).
   - **cam:** Teleprompter như thường, quay dọc cả kịch bản, **nghỉ khoảng 1 giây giữa các cảnh**. Vấp thì cứ dừng rồi nói lại câu đó; máy cắt khoảng lặng, còn đoạn nói hỏng thì bạn cắt trong Kdenlive.
3. **Chạy:**
   ```bash
   .venv/bin/python tools/video/lexvid.py faceless running-late.video.json giong.m4a
   .venv/bin/python tools/video/lexvid.py cam running-late.video.json clip.mp4
   ```
   Kết quả nằm trong `out/`:
   - `<tên>.mp4`
   - `<tên>.srt`
   - `<tên>.cover.png`: ảnh bìa. Chữ lấy từ câu mở (hook) nếu ngắn, không thì lấy tiêu đề.
   - với `cam`, thêm `<tên>.kdenlive` và file gốc đã lọc ồn mà project đó dùng.

Không muốn cài gì thì gửi gói dựng và file giọng cho Claude trong một phiên, Claude chạy giúp.

## Slide giải thích (file `.md`)

Viết slide bằng Markdown đơn giản, rồi chạy `faceless` với file đó. Xem mẫu `samples/push-back.md`.

```
# Tựa video                 ← slide mở đầu; dòng NÓI: ngay dưới là lời đọc của slide này
KHUNG: 16:9                 ← tuỳ chọn: 9:16, 16:9 (mặc định), 1:1
GIỌNG: en                   ← tuỳ chọn: mọi dòng NÓI là tiếng Anh, Kokoro đọc hết, không cần thu
NHÃN: giải thích            ← tuỳ chọn: chữ trên nhãn ở đầu khung

## Tiêu đề slide
- ý 1                       ← có gạch đầu dòng: slide danh sách, từng ý hiện ra lần lượt
- ý 2
NÓI: lời đọc cho slide này, câu tiếng Anh trong {ngoặc nhọn}

## Slide chỉ có tiêu đề      ← không gạch đầu dòng: slide tựa; dòng chữ thường bên dưới là phụ đề nhỏ

## Slide kiểu khác
KIỂU: sai đúng              ← mọi KIỂU và dòng CHỮ như kịch bản
CHỮ: ✗ …
CHỮ: ✓ …
```

```bash
.venv/bin/python tools/video/lexvid.py faceless tools/video/samples/push-back.md            # toàn tiếng Anh: không cần thu
.venv/bin/python tools/video/lexvid.py faceless slide.md giong.m4a                          # có lời tiếng Việt: thu như kịch bản
```

Thu phần tiếng Việt: mỗi dòng `NÓI` là một hoặc nhiều đoạn, đọc theo thứ tự, nghỉ khoảng 1 giây giữa các đoạn (phần trong `{ }` máy đọc). Slide không có `NÓI` hiện 1,5–6 giây tuỳ lượng chữ.

## Video giới thiệu tính năng

Quay app thật bằng Playwright rồi dựng thành video có khung điện thoại: xem `flows/README.md`.

## Kiểm kịch bản trước khi dựng

```bash
python tools/video/lexvid.py lint kich-ban.txt
```

Không cần cài thư viện âm thanh. Báo tiếng Anh nằm ngoài `{ }`, KIỂU lạ, cảnh thiếu dòng. Cùng luật với phần kiểm lỗi trong dashboard. Người viết kịch bản bằng AI: xem `tools/video/AUTHORING.md`.

## Kiểu cảnh (`KIỂU:`)

Thêm dòng `KIỂU:` vào một đoạn kịch bản để máy vẽ cảnh đó theo kiểu khác thẻ chữ. Mỗi dòng `CHỮ:` là một ý:

| KIỂU | Dòng CHỮ |
|---|---|
| (không ghi) | Thẻ chữ to, mỗi dòng một hàng |
| `mở đầu` | Dòng 1 là tựa, dòng 2 là phụ đề nhỏ. Không có CHỮ thì lấy tên video |
| `tin nhắn` | `Sếp: …` là tin người khác gửi; không có tên (hoặc `Tôi:`) là tin của bạn |
| `thư` | `Tới: …`, `Tiêu đề: …`, còn lại là các dòng trong thư |
| `hội thoại` | `Tên: …` mỗi lượt nói; `Bạn:` luôn ở bên phải |
| `sai đúng` | `✗ câu sai`, `✓ câu đúng`, dòng còn lại là ghi chú |
| `danh sách` | Dòng kết thúc bằng `:` là tiêu đề, còn lại là từng ý |
| `so sánh` | Dòng đầu là hai tiêu đề `Trước | Sau`, mỗi dòng sau là một hàng `trái | phải` (hiện từng hàng theo lời đọc) |
| `các bước` | Dòng kết thúc bằng `:` là tiêu đề, còn lại là từng bước, nối bằng một đường |
| `hỏi đáp` | Dòng đầu là câu hỏi, các dòng sau là lựa chọn; đánh `✓` ở đáp án đúng, nó sẽ sáng lên sau lựa chọn cuối |
| `số` | Dòng 1 là con số lớn (`87%`), dòng 2 là nhãn, dòng 3 trở đi là chú thích nhỏ |
| `trích dẫn` | Dòng 1 là câu trích, dòng 2 là người nói (có thể bắt đầu bằng `—`) |
| `kết` | Dòng 1 chữ to, dòng 2 chữ nhỏ |
| `hình` | Một dòng là tên file `.svg` (đặt cạnh gói dựng hoặc kịch bản), dòng còn lại là chú thích. Máy vẽ dần từng nét rồi tô màu, đổi màu sang bảng màu style C. SVG lấy từ Figma, bộ icon có giấy phép mở, hoặc ảnh đổi sang SVG (issue hoanglongne/cortex#202) |

- `✗` ở đầu dòng: câu sai, bị gạch đi. `✓`: câu đúng, tô xanh.
- Ý nào trùng câu `{tiếng Anh}` đang đọc thì hiện đúng lúc câu đó được đọc.
- Viết sai `KIỂU` thì máy báo ⚠ và vẽ thành thẻ chữ.
- Đoạn không có `NÓI:` (chỉ có chữ) vẫn hiện, theo số giây ghi trong kịch bản (từ 1,5 đến 6 giây); chế độ `cam` bỏ qua đoạn đó.

## Khi máy tách sai

- **"Thu được 5 đoạn, kịch bản cần 6":** có hai đoạn bị dính nhau. Thu lại và nghỉ lâu hơn chút, hoặc tự chỉ chỗ cắt.
- **Tách lệch** (chữ hiện không khớp lời): lệnh in ra `Cắt đoạn ở giây: 2.99,4.85,…`. Mở file giọng trong một app có thời gian, sửa số rồi chạy lại:
  ```bash
  .venv/bin/python tools/video/lexvid.py faceless goi.video.json giong.m4a --cuts 3.1,4.9,7.2,9.6,12.0
  ```
- **Nhiều tiếng ồn:** thử `--denoise deep`. Cần `pip install deepfilternet` (kéo theo torch, nặng). **Chưa thử trên máy của Claude.**
- **Cắt khoảng lặng gắt quá** (chế độ `cam`): tăng `--margin 0.3`.

## Phụ đề, tiếng động, thanh tiến độ

Ba thứ này bật sẵn trong mọi video:

- **Phụ đề sáng từng chữ.** Mỗi lần hiện vài chữ, chữ đang nói được tô lime. Giờ của từng chữ ước theo độ dài chữ trong câu, nên có thể lệch một chút. Muốn hiện cả câu như trước thì đặt `"captionStyle": "line"` trong spec.
- **Tiếng động nhỏ.** Có tiếng khi đổi cảnh, khi mỗi ý hiện ra, khi chạm trong cảnh quay app, và tiếng riêng cho câu sai/đúng. Âm thanh lấy từ bộ Kenney *Interface Sounds* (CC0), nằm trong `studio/src/sfx/`. Muốn đổi tiếng thì thay file wav cùng tên. Tắt bằng `"sfx": false`.
- **Thanh tiến độ** mảnh ở mép trên. Tắt bằng `"progress": false`.

Ảnh bìa riêng: `node studio/render.mjs spec.json bia.png --cover`. Đổi chữ trên bìa bằng `"cover": {"title": "…", "sub": "…"}`.

## Tuỳ chọn khác

| Tuỳ chọn | Tác dụng |
|---|---|
| `-o thu-muc` | Đổi thư mục ra |
| `--size 16:9` | Khung YouTube; `1:1` cho bài vuông; mặc định `9:16` |
| `--en-voice am_michael` | Đổi giọng tiếng Anh (danh sách giọng ở kokoro-onnx) |
| `--no-kdenlive` | Không xuất project Kdenlive |
| `LEXVID_HOME=…` | Đổi chỗ để model và cache giọng |

## Cách tách đoạn

Biết trước có N đoạn, máy lấy **N−1 khoảng lặng dài nhất** làm chỗ cắt. Không cần máy nghe chép, nên chạy nhanh và không cần mạng. Hỏng khi bạn nghỉ giữa câu lâu hơn nghỉ giữa đoạn; lúc đó lệnh báo ⚠ chỗ nghi ngờ.

Phụ đề:
- **faceless:** khớp chính xác, vì máy tự ghép từng đoạn.
- **cam:** chia theo độ dài chữ trong từng cảnh; căn từng chữ bằng WhisperX là việc của issue hoanglongne/cortex#191.

## Test

```bash
cd tools/video && ../../.venv/bin/python -m unittest discover -s tests -t .
cd tools/video/studio && npm test
```

Test chạy trọn vẹn được bỏ qua nếu chưa tải model hoặc chưa có auto-editor. Test `script` dùng chung `fixtures/scripts.json` với `apps/dashboard/app/lib/script.test.ts`, nên sửa luật kịch bản phải sửa cả hai.

## Giấy phép

| Thành phần | Giấy phép |
|---|---|
| Kokoro-82M | Apache 2.0 |
| kokoro-onnx | MIT |
| auto-editor | Unlicense (bản build có kèm thành phần giấy phép khác) |
| ffmpeg | LGPL/GPL |
| DeepFilterNet | MIT/Apache 2.0 |
| Tiếng động Kenney Interface Sounds | CC0 (`studio/src/sfx/LICENSE-kenney.txt`) |

Không đưa video, giọng thu hay model vào repo (đã có `.gitignore`).

## Phong cách (theme)
Tuỳ chọn `theme` trong gói dựng (`options.theme`): `kem` (mặc định), `toi`, `toi-gian`, `so-tay`. Trên dashboard: hàng nút "Phong cách:" ngay khu "Làm video". Mỗi phong cách là một bộ màu và hình khối trong `studio/src/theme.ts` (`makeTheme`); thẻ luôn sáng, chữ trên thẻ luôn tối, nên chỉ nền, đường viền và bóng đổi. Thêm một phong cách: xem `.agents/style-video-plan-2026-12.md` mục 0.3. Kế hoạch các phong cách tiếp theo cũng ở file đó.

## Hình khối, nền, font, màu nhấn
`shape` (`auto` mặc định = theo phong cách, `khoi`, `mem`, `vuong`, `vien`), `backdrop` (`doi-mau` mặc định, `tron`, `cham`, `ke-dong`, `luoi`, `vet-mau`, `hat`; tên khác `background`, là video quay), `font` (`inter` mặc định, `be-vietnam`, `lexend`, `nunito`, `mono`); thêm 5 màu nhấn (`vang`, `cam`, `hong`, `xanh-duong`, `do`) và hai phong cách `pastel`, `tuong-phan`. Nền hoạ tiết vẽ bằng SVG đơn giản (không dùng gradient tròn hay mask vì dựng web không vẽ được). Bản dựng web phải `await loadFont()` trước khi dựng (đã có trong `web/entry.ts`), vì chỉ font đang chọn được nạp.

## Khung, dấu góc, ảnh bìa
`progressStyle` (`thanh` mặc định, `doan`, `cham`; chỉ có tác dụng khi `progress` bật), `counter` (huy hiệu "2/5" trên các cảnh có nội dung, bỏ title/outro), `watermark` (`khong` mặc định, `chu`, `anh`) kèm `watermarkText`, `watermarkPos`, `watermarkOpacity`, `watermarkImage` (data URL png/svg/webp ≤ 280 000 ký tự; sai thì bỏ, `anh` mà không có ảnh thì thành `chu`), `coverLayout` (`khoi` mặc định, `chu-lon`). Trong spec, dấu góc là một đối tượng `watermark: {kind, text, pos, opacity, image?}`. Logo chỉ vẽ qua `<img>`, không bao giờ chèn SVG thô vào trang. Migration 0011 giới hạn cỡ `dash_video_presets.options` (400 000 byte). Chưa làm: bố cục bìa `khung-hinh`.

## Chi tiết cảnh (`sceneStyle`)
`goc` (mặc định, hình như cũ từng điểm ảnh) hoặc `dep`: chat có bong bóng "đang gõ…", "Đã xem", giờ gửi, chấm "đang hoạt động"; email có 3 chấm cửa sổ và gõ chữ; dialog làm người nói to hơn, người kia mờ; wrong-right rung dấu ✗ và ghi chú dán; list mờ mục cũ; steps có ✓ ở bước đã qua; compare có mũi tên "→"; quiz nghiêng đáp án sai; number đếm từ 0; quote và title hiện từng chữ; outro có nút "Lưu lại"; card chữ to theo độ dài. Chưa làm: vòng đếm ngược của quiz, vòng tròn tiến độ của number, nút "Gửi" của email, biến thể xếp chồng của list, nền chuyển màu ở outro. Mỗi cảnh đọc `useDep()` (`src/anim.ts`).

## Trang trí, nhấn chữ, nhãn dán
`decor` (`khong` mặc định, `it`, `nhieu`): hình nhỏ vẽ tay (sao, nét nguệch ngoạc, mũi tên, vòng, dấu +) trong dải quanh khung cảnh (`src/decor/`), cộng vòng khoanh tự vẽ ở cảnh sai-đúng và so sánh. Khi `motion` là `vui`/`manh`, quiz và sai-đúng bắn giấy màu (`Confetti`, công thức theo thời gian nên mọi khung giống nhau). Nhấn chữ trong dòng `CHỮ:` (`*…*`, `_…_`, `~…~`) tách ở bộ vẽ bằng `parseInline` (`src/inline.ts`), luôn bật. Dòng `NHÃN:` của kịch bản thành trường `sticker` của cảnh (≤ 24 ký tự). Chưa làm: nhấn từ khoá trong phụ đề (P3) và phụ đề hai dòng Anh–Việt (P4), vì chạm vào giọng đọc và thời gian phụ đề.

## Chuyển cảnh và độ nảy
Hai tuỳ chọn `transition` (`mo` mặc định, `truot`, `day-len`, `phong`, `lat`, `quet`, `cat`) và `motion` (`nhe`, `vua` mặc định, `vui`, `manh`); trên dashboard ở mục "Chuyển cảnh" và "Độ nảy" của Làm video. Thời gian từng kiểu nằm trong `studio/src/transitions.ts` (`TIMING`); `motion` đổi độ nảy mọi thứ hiện ra (`studio/src/anim.ts`). Cảnh dùng `usePop()` thay cho hàm `pop` cũ. Kiểu mặc định giữ đúng hình cũ từng điểm ảnh.

## Phụ đề
Tuỳ chọn trong gói dựng (`options`): `captionLook` (`khung` mặc định, `vien-chu`, `karaoke`, `bong-bong`, `toi-gian`), `captionPos` (`duoi`, `giua`, `tren`), `captionSize` (`nho`, `vua`, `lon`), `captionWords` (0 = tự động, 3 đến 8 chữ mỗi trang). Ở chế độ phụ đề "Cả dòng", `karaoke` và `bong-bong` vẽ như `khung` vì không có từng chữ để sáng. Vẽ ở `studio/src/ui/Captions.tsx`.

## Biến thể, DÁNG, trôi máy, phong cách dựng sẵn (#270)

- `drift`: camera trôi rất nhẹ trong cảnh. `variety`: `tat` | `tu-dong` (tự đổi dáng xen kẽ giữa các cảnh).
- Dòng `DÁNG:` trong kịch bản (tối, nhấn, to, nghiêng, nhãn, thẻ/xếp) gán `look` cho một cảnh.
- Phong cách dựng sẵn nằm ở `STYLE_PRESETS` (dashboard `video-options.ts`); tab Nội dung có lưới xem thử mọi phong cách trên chính kịch bản đang mở.
- Kiểm thử dựng: `studio/test/render.test.mjs` (4 look); đo tốc độ trình duyệt: `NODE_PATH=$(npm root -g) node scripts/bench-web.mjs --frames 6`.

## Chất lượng hình (#248, mục 1.6)

`quality`: `cao` (mặc định, 1080 cạnh ngắn) hoặc `nhe` (720, file nhỏ hơn). Bản dựng trên GitHub (`studio.render`) tự dựng lại ở 720p nếu mp4 nặng hơn 45 MB (bucket Free giới hạn 50 MB) và ghi một lưu ý vào lần dựng. Bản dựng trong trình duyệt chỉ đổi theo tuỳ chọn, không tự hạ vì file lưu về máy, không qua bucket. Đã thử: cùng một cảnh 4 giây ra 1080×1920 (123 KB) và 720×1280 (84 KB). Chưa làm: bitrate tuỳ chọn; mục 1.2 (thử Kokoro thật trên Chrome/Edge) và 1.3 (nghe chỉnh tiếng động) cần máy và tai người thật.

## Nhạc nền của bạn (#249, mục 3.3)

`python tools/video/lexvid.py faceless goi.video.json giong.m4a --music nhac.mp3`, hoặc chọn file ở ô "Nhạc nền" trong dashboard (lưu cạnh file giọng với tên `nhac.<đuôi>`; `job.py` tự tìm tên đó, không cần cột mới). Nhạc tự lặp cho đủ độ dài, nhỏ đi khi có lời (side-chain compression), rồi cân âm tổng `loudnorm` -14 LUFS. Độ to: tuỳ chọn `musicLevel` (`nho`, `vua` mặc định, `to`). Không đóng gói nhạc sẵn; chỉ dùng nhạc bạn có quyền dùng. Chỉ có ở bản dựng trên GitHub và CLI; bản dựng trong trình duyệt chưa trộn nhạc. Cân âm tổng (loudnorm) đã có từ trước. Chưa làm: 3.1 (phụ đề theo mốc từ: Kokoro ONNX không trả mốc từ trong bản đang dùng, chưa kiểm cách khác), 3.2 (lọc ồn cho bản trình duyệt; bản GitHub đã lọc), 3.4 (khung dọc).

## Độ bền (#251)

- CI có job **Video tool** (`.github/workflows/ci.yml`): test Python (options, spec, lint, script, audio, job) và test của studio (không gồm `render.test.mjs`, cần Chrome nên chạy trên máy). Test `test_every_option_is_in_the_shared_fixture` báo ngay nếu thêm tuỳ chọn mà quên đưa vào `fixtures/make_specs.py`.
- Dọn bucket (5.4): workflow **Video cleanup** (chạy tay, mặc định chỉ liệt kê). `python tools/video/job.py --cleanup 30 [--apply]` xoá lần dựng xong/lỗi cũ hơn N ngày cùng file của chúng; lần đang chờ hoặc đang chạy không bao giờ bị đụng.
- Chưa làm: 5.1 (chạy thử cả đường Actions với Supabase local; `test_job` đã thử job.py với Supabase giả), 5.3 (ghi thời gian dựng thật vào dashboard; số giây của từng lần dựng đã hiện ở hàng lần dựng).

## Hình của bạn (#250, mục 4.2)

Cảnh `hình`: `KIỂU: hình` + một dòng `CHỮ: ten-file.png` (png, jpg, webp hoặc svg), các dòng CHỮ còn lại là chú thích. Trong dashboard, mục **Hình của tôi** (trong "Tuỳ chỉnh dựng") thêm file: ảnh được thu nhỏ còn tối đa 1080 px và lưu trong trình duyệt (khoảng 3 MB tổng, mỗi hình ≤ 600 000 ký tự data URL). Xem trước và dựng trên máy này dùng thẳng; gói `.video.json` mang theo **chỉ những hình kịch bản nhắc tới** (`images`), nên dựng trên GitHub cũng thấy. Trên dòng lệnh vẫn đặt file cạnh gói như trước. SVG vẽ dần từng nét và đổi sang bảng màu; png/jpg/webp hiện nguyên bản. Hình chỉ lưu trong trình duyệt nên đổi máy phải thêm lại. Chưa làm: 4.3 (chèn clip quay trong cảnh: bộ dựng trên trình duyệt chưa chắc dựng được video lồng, chưa thử).

## Chuyển cảnh tự đổi và CHUYỂN: (hai việc sau #276)

- Tuỳ chọn `transition: tu-dong`: mỗi lần cắt dùng một kiểu khác, lần lượt trượt → đẩy lên → phóng → quét rồi lặp, không bao giờ hai lần liền cùng kiểu.
- Dòng `CHUYỂN:` trong kịch bản (mờ, trượt, đẩy lên, phóng, lật, quét, cắt) gán kiểu cho **cảnh đó vào** (cảnh đầu bỏ qua). Cảnh có `CHUYỂN:` không chiếm lượt trong vòng tự đổi. Cảnh liền trước rời bằng cùng kiểu nên hai bên chỗ cắt luôn khớp. Spec: `scenes[i].transition`. Từ khoá sai thì bị bỏ qua và có lưu ý.
- Logic chọn kiểu nằm ở `studio/src/transitions.ts` (`resolveTransitions`, có test).

## Thời gian dựng và nhịp chữ (#249 mục 3.1 một phần, #251 mục 5.3 một phần)

- Hàng lần dựng trong dashboard hiện "dựng mất N phút" (từ lúc bắt đầu đến lúc xong, theo giờ của GitHub), nên thấy ngay lần dựng chậm bất thường. Chưa có biểu đồ theo thời gian.
- Chữ sáng từng từ (`captions: word`, kiểu karaoke, bong bóng) chia thời gian theo **âm tiết** (tiếng Anh) hoặc đều từng từ (tiếng Việt, mỗi từ một âm tiết) cộng quãng nghỉ ở dấu phẩy, dấu chấm, thay vì theo số chữ cái. Đây vẫn là ước lượng: Kokoro không trả mốc từ nên chưa đạt tiêu chí "lệch >0,3 giây dưới 10%" và chưa có số liệu chấm tay.

## Clip quay (#250 mục 4.3) và lọc ồn nhẹ trên trình duyệt (#249 mục 3.2)

- Cảnh `clip`: `KIỂU: clip` + `CHỮ: ten-file.mp4` (mp4, mov, webm, m4v), các dòng CHỮ còn lại là chú thích. Clip phát từ đầu trong khung, tắt tiếng clip, lặp nếu cảnh dài hơn (`studio/src/scenes/Clip.tsx`, dùng `Video` của `@remotion/media`). Đã thử cả hai bộ dựng: Remotion trên Node (khung 2,5 giây đúng là khung thứ 75 của clip) và bộ dựng trình duyệt (khung đổi theo thời gian).
- Dashboard: mục **Clip của tôi** (trong "Tuỳ chỉnh dựng") lưu clip trong IndexedDB của trình duyệt (mỗi clip ≤ 40 MB vì bucket Free giới hạn 50 MB/file, tổng ≤ 300 MB). Xem trước và dựng trên máy này dùng thẳng; dựng trên GitHub tải lên đúng những clip kịch bản nhắc tới (`<job id>/clip-<tên>`), `job.py` lưu lại dưới tên gốc để cảnh tìm thấy. Dòng lệnh: đặt file cạnh gói như hình. Clip chỉ lưu trong trình duyệt nên đổi máy phải thêm lại. Chưa có: cắt đoạn trong clip (trường `trim` của spec đã có, chưa có chữ lệnh trong kịch bản), clip làm nền cả video, kiểm cỡ clip khi quá dài so với dung lượng bộ nhớ trình duyệt.
- Lọc ồn nhẹ (bản trình duyệt, bật mặc định, tắt được): lọc thông cao 80 Hz và hạ tiếng xì giữa các câu (`denoise` trong `lib/video-audio.ts`). Test bằng tín hiệu giả: tiếng xì và ù trong chỗ nghỉ giảm hơn 10 dB, đoạn nói lệch dưới 1 dB. Chưa nghe A/B bằng tai trên giọng thật nên chưa biết nghe có sạch hơn rõ rệt không; "Để máy dựng" (ffmpeg afftdn) vẫn lọc kỹ hơn.

## Đầy khung (#250, mục 3.4)

`fill`: `chuan` (mặc định, như cũ) hoặc `day`. Chỉ có tác dụng ở khung dọc 9:16 (không khi cảnh nằm trên clip quay): vùng nội dung cao hơn (340–1300 thay vì 400–1250), phụ đề lùi xuống, và nội dung mỗi cảnh phóng to tới ~90% vùng đó (tối đa 1,5 lần; quá cao thì thu nhỏ). Đã thử trên 13 cảnh mẫu qua bản dựng trình duyệt: chiều cao nội dung tăng từ 231–703 lên 344–867 (đơn vị khung 1920), không cảnh nào bị cắt cạnh. Chưa nghe/duyệt bằng mắt trên bản Node render.

## Tranh, thẻ từ, checklist

Ba kiểu cảnh mới, mỗi kiểu có đủ ở Python, dashboard và studio (kịch bản → spec giống hệt nhau, có fixture).
- `KIỂU: tranh`: 18 hình vẽ phẳng tự vẽ bằng SVG (`studio/src/artwork/index.tsx`, không dùng bộ hình của ai), chọn theo tên. Danh sách tên có ở ba nơi (studio, `lexvid/spec.py`, `apps/dashboard/app/lib/script.ts`); `artwork-names.test.ts` bắt lệch. Thêm hình mới = thêm vào cả ba.
- `KIỂU: từ vựng`: từ to, phiên âm, nghĩa, ví dụ có vạch màu bên trái.
- `KIỂU: kiểm tra`: ô tích hiện sau khi dòng xuất hiện; `✗` gạch ngang.

Bốn kiểu dùng được cho nhiều chủ đề (không riêng tiếng Anh):
- `KIỂU: mốc`: lộ trình/quy trình dọc một đường, mỗi mốc một chấm.
- `KIỂU: mẹo`: hộp ghi chú có thẻ nhỏ (`✗` ở dòng đầu = cảnh báo hồng).
- `KIỂU: lưới`: 2–6 thẻ màu hai cột, mỗi thẻ `chữ to | chữ nhỏ`.
- `KIỂU: phần trăm`: vòng tô theo con số dòng đầu.
Đã xem ảnh tĩnh qua bản dựng trình duyệt; chưa xem chuyển động và chưa dựng thử trên GitHub Actions.

## Cảnh biểu đồ (#250, mục 5.3)

`KIỂU: biểu đồ`: cột ngang để so 2–6 con số. Dòng đầu kết thúc `:` là tiêu đề (tuỳ chọn); mỗi dòng sau là `Nhãn: số` hoặc `Nhãn | số`, số có thể kèm đơn vị (`40%`). Cột dài nhất tô màu nhấn, các cột hiện lần lượt cùng nhịp với lời. Ít hơn hai dòng đúng dạng thì vẽ thành thẻ chữ kèm cảnh báo. Máy không bịa số: số nào lên hình là số bạn viết, nên ghi "ví dụ minh hoạ" nếu chưa có số thật. Đã thử qua bản dựng trình duyệt (3 cột, cột 75% tô nhấn). Chưa làm: biểu đồ đường/tròn, trục số.

Clip có thể bắt đầu giữa chừng: dòng `CHỮ: ten-file.mp4 @2,5` phát từ giây 2,5 của clip (chỉ điểm bắt đầu; chưa có điểm kết thúc, vì cảnh dài bao nhiêu thì clip phát bấy nhiêu, lặp nếu hết). Chưa làm: clip làm nền sau chữ.

## Kiểu thể hiện khác cho cảnh (chống lặp component)

Mặc định mọi cảnh vẽ bằng cùng một khối viền dày + bóng cứng, nên video dễ thấy lặp. Có hai kiểu vẽ khác, chọn theo cảnh bằng `DÁNG:` hoặc tự xen kẽ cho cả video:
- `DÁNG: thật`: tin nhắn kiểu app nhắn tin (bong bóng xanh/xám, thanh tên, ô nhập) và thư kiểu app mail (Tới, Tiêu đề, nút Gửi).
- `DÁNG: trần`: không khung. Sai đúng gạch thẳng lên câu, thẻ chữ và trích dẫn là chữ lớn có vệt màu, danh sách kẻ dòng, các bước số lớn, so sánh hai cột kẻ, số tràn nền màu, hỏi đáp A/B, biểu đồ thanh mảnh, hội thoại không bong bóng.
- Tuỳ chọn `variety: da-dang` ("Bố cục cảnh" trong Tuỳ chỉnh dựng): mỗi cảnh lần lượt dùng một trong các kiểu mà loại cảnh đó có (gốc, thật, trần); cảnh nào chỉ có kiểu gốc thì giữ nguyên.
Cảnh có kiểu "thật": chat, email. Có kiểu "trần": wrong-right, card, quote, list, steps, compare, number, quiz, chart, dialog. Còn lại (mở đầu, kết, hình, clip) giữ như cũ. Mặc định vẫn là kiểu gốc. Đã thử qua bản dựng trình duyệt: ép cả 13 cảnh mẫu sang từng kiểu và xem ảnh; chưa xem chuyển động và chưa dựng bằng Node.
