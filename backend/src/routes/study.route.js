const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const c = require("../controllers/study.controller");

router.use(auth);
router.post("/explain", c.explain);
router.post("/summarize", c.summarize);
router.post("/quiz", c.quiz);
router.post("/flashcards", c.flashcards);

module.exports = router;
