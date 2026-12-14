require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const Diary = require("./models/Diary");

const app = express();
const port = process.env.PORT || 3000;

// 화면을 EJS로 만들도록 설정
app.set("view engine", "ejs");

// 작성 화면에서 보내는 데이터 읽기
app.use(express.urlencoded({ extended: true }));

// 일기 목록 조회
app.get("/", async (req, res) => {
  try {
    const diaries = await Diary.find().sort({ createdAt: -1 });
    res.render("index", { diaries });
  } catch (error) {
    res.status(500).send("일기 목록을 불러오지 못했습니다.");
  }
});

// 일기 작성 화면 열기
app.get("/diaries/new", (req, res) => {
  res.render("write");
});

// 작성한 일기를 DB에 저장
app.post("/diaries", async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const content = (req.body.content || "").trim();

    if (!title || !content) {
      return res.status(400).send("제목과 내용을 모두 입력해주세요.");
    }

    await Diary.create({ title, content });

    res.redirect("/");
  } catch (error) {
    res.status(500).send("일기를 저장하지 못했습니다.");
  }
});

// 수정할 일기 불러오기
app.get("/diaries/:id/edit", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).send("잘못된 일기 주소입니다.");
    }

    const diary = await Diary.findById(req.params.id);

    if (!diary) {
      return res.status(404).send("일기를 찾을 수 없습니다.");
    }

    res.render("edit", { diary });
  } catch (error) {
    res.status(500).send("수정 화면을 불러오지 못했습니다.");
  }
});

// 수정한 내용 저장하기
app.post("/diaries/:id/edit", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).send("잘못된 일기 주소입니다.");
    }

    const title = (req.body.title || "").trim();
    const content = (req.body.content || "").trim();

    if (!title || !content) {
      return res.status(400).send("제목과 내용을 모두 입력해주세요.");
    }

    const diary = await Diary.findByIdAndUpdate(
      req.params.id,
      { title, content },
      { runValidators: true }
    );

    if (!diary) {
      return res.status(404).send("일기를 찾을 수 없습니다.");
    }

    res.redirect("/");
  } catch (error) {
    res.status(500).send("일기를 수정하지 못했습니다.");
  }
});

// 선택한 일기 삭제하기
app.post("/diaries/:id/delete", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).send("잘못된 일기 주소입니다.");
    }

    const diary = await Diary.findByIdAndDelete(req.params.id);

    if (!diary) {
      return res.status(404).send("일기를 찾을 수 없습니다.");
    }

    res.redirect("/");
  } catch (error) {
    res.status(500).send("일기를 삭제하지 못했습니다.");
  }
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB 연결 성공!");

    app.listen(port, () => {
      console.log(`서버 실행: http://localhost:${port}`);
    });
  } catch (error) {
    console.error("MongoDB 연결 실패:", error.message);
    process.exit(1);
  }
}

startServer();
startServer();

module.exports = app;