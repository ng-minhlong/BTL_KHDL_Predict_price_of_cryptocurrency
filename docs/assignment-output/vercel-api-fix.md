# Khắc phục API `/api/predict` trên Vercel

## Lỗi và nguyên nhân

`POST /api/predict` trả HTTP 503 khi FastAPI gọi `pickle.load`. Artifact ban đầu được train bằng scikit-learn **1.9.1**, còn runtime của deployment cũ nạp **1.10.0**, khiến cây sklearn không deserialize được.

## Thay đổi đã triển khai

- Giữ `scikit-learn==1.9.1` trong `python/requirements.txt` để khớp với artifact.
- Nén bundle gốc `python/artifacts/models.pkl` thành `models.pkl.gz` (46,038,933 bytes); API dùng `gzip.open` để nạp cùng nội dung model.
- `python/.vercelignore` loại `artifacts/models.pkl` thô khỏi Function bundle. Pickle gốc vẫn ở Git LFS; bản nén nhỏ được dùng khi serving.
- Pipeline `train_multi_coin.py` nay tạo cả pickle gốc và bundle gzip sau mỗi lần train.
- `/health` trả thêm runtime sklearn version, tên artifact và kích thước artifact để kiểm tra deployment.

## Deployment

Project đúng là `btl-khdl-predict-price-of-cryptocurrency`, Root Directory `python`, gắn domain production `api-khdl-group39.vercel.app`. Deploy từ repository root để Vercel áp dụng Root Directory đúng; dùng archive `tgz` vì source pickle gốc vượt giới hạn upload mặc định. `--force` bỏ build cache để cài lại dependency từ manifest.

```powershell
cd C:\Users\Thinkpad\Desktop\KHDL\BTL
vercel deploy --prod --force --yes --archive=tgz
```

## Kết quả smoke test production

| Request | Kết quả |
|---|---|
| `GET /health` | 200; runtime scikit-learn 1.9.1; artifact `models.pkl.gz` |
| BTC, M1, horizon 1 | 200; schedule có 1 bước |
| ETH, M4, horizon 7 | 200; schedule có 7 bước |
| SOL, M10, horizon 30 | 200; schedule có 30 bước |

Kiểm tra được thực hiện trên `https://api-khdl-group39.vercel.app`. Đây là smoke test cho các horizon/model đã nêu, không thay thế kiểm thử tải hoặc kiểm định chất lượng dự báo.
