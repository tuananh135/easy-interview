# Easy Interview

Ứng dụng desktop hỗ trợ phỏng vấn theo thời gian thực: nghe âm thanh hệ thống, chép lời trực tiếp, và trả lời câu hỏi từ transcript hoặc ảnh chụp màn hình bằng API key của chính bạn.

Mọi thứ chạy trên máy bạn: không cần đăng nhập, không có backend. Các request AI và Speech-to-Text đi thẳng từ máy bạn đến nhà cung cấp bạn chọn.

## Yêu cầu

- [Bun](https://bun.sh) 1.3+
- Node.js 22+

## Chạy

```bash
bun install
bun run electron:dev
```

Một cửa sổ app riêng sẽ mở ra. Nhấn **Alt+S** (macOS: **⌥S**) để mở Settings và nhập:

- **LLM**: OpenAI, hoặc dịch vụ tương thích OpenAI (Groq, OpenRouter, Gemini, Ollama…).
- **Speech-to-Text**: OpenAI hoặc Deepgram.

Xem thêm [docs/providers.md](./docs/providers.md).

## Đóng gói

```bash
bun run electron:build
```

File cài đặt nằm trong `dist/`.

## Tính năng chính

- **Copilot**: tự phát hiện câu hỏi phỏng vấn trong transcript và trả lời (Auto-Answer), hoặc trả lời khi bấm.
- **Summarize**: tóm tắt toàn bộ cuộc gọi thành ghi chú.
- **Ask AI**: chat tự do, hỏi bằng giọng nói, chụp màn hình rồi hỏi.
- **Bối cảnh phỏng vấn**: resume (txt/pdf/docx), job description, ghi chú.
- **Notes**: lưu, tìm kiếm, export Markdown/PDF.
- **Overlay**: chế độ compact, click-through, ẩn khỏi chia sẻ màn hình, Stealth Lock.

Dữ liệu (notes, bối cảnh, transcript) được lưu trong localStorage/IndexedDB; API key được mã hóa AES-256-GCM trong main process của Electron.

## Phím tắt toàn hệ thống

| Chức năng | macOS | Windows |
| --- | --- | --- |
| Tạo / dừng câu trả lời | ⌘⇧G | Ctrl+Shift+G |
| Tóm tắt / dừng | ⌘⇧S | Ctrl+Shift+S |
| Chụp màn hình rồi hỏi AI | ⌘⇧1 | Ctrl+Shift+1 |
| Hỏi bằng giọng nói | ⌘⇧M | Ctrl+Shift+M |
| Bật / tắt nghe và chép lời | ⌘⇧L | Ctrl+Shift+L |
| Hiện / ẩn overlay | ⌘⇧H | Ctrl+Shift+H |
| Bật / tắt Stealth Lock | ⌘⇧E | Ctrl+Shift+E |
| Cuộn câu trả lời lên / xuống | ⌘⇧U · ⌘⇧D | Ctrl+Shift+U · Ctrl+Shift+D |

## License

Apache License 2.0, xem [LICENSE](./LICENSE) và [NOTICE](./NOTICE).

Dự án được phát triển từ [Realtime Interview Copilot](https://github.com/innovatorved/realtime-interview-copilot) của Ved Prakash Gupta.
