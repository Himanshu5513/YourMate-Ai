const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const c = require("../controllers/pdf.controller");

router.use(auth);
router.post("/upload", upload.single("file"), c.upload);
router.get("/", c.list);
router.post("/:id/ask", c.ask);
router.delete("/:id", c.remove);

module.exports = router;
