const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const c = require("../controllers/chat.controller");

router.use(auth);
router.post("/stream", c.sendMessageStream);
router.post("/", c.sendMessage);
router.get("/", c.getChats);
router.get("/:id", c.getChat);
router.delete("/:id", c.deleteChat);

module.exports = router;
