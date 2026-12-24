import multer from "multer";
import path from "node:path";
const storage = multer.diskStorage({
    destination: "uploads/BookCover",
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${Date.now()}${ext}`);
    },
});
const uploadBookCover = multer({ storage });
export { uploadBookCover };
//# sourceMappingURL=uploadBookCover_middleware.js.map