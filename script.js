
/* ========================================
   YANG 2027
   MAIN SCRIPT
======================================== */

// ========================================
// 0. 화면 요소 가져오기
// ========================================

const introScreen = document.getElementById("intro-screen");
const loadingScreen = document.getElementById("loading-screen");
const resultScreen = document.getElementById("result-screen");

const nameInput = document.getElementById("user-name");

const sheepButton = document.getElementById("sheep-button");
const sheepImage = document.getElementById("sheep-image");

const resultName = document.getElementById("result-name");
const fortuneWord = document.getElementById("fortune-word");
const fortuneMeaning = document.getElementById("fortune-meaning");

const saveButton = document.getElementById("save-button");
const fortuneCard = document.getElementById("fortune-card");


// ========================================
// 1. 기본 설정
// ========================================

const DATA_URL = "data/fortunes.json";

const STORAGE_KEY = "yang2027_fortune";

const SHEEP_NORMAL = "assets/images/sheep.png";
const SHEEP_CLICKED = "assets/images/sheep_click.png";

let isProcessing = false;
let isSaving = false;


// ========================================
// 2. 양 클릭
// ========================================

sheepButton.addEventListener("click", startFortune);

function startFortune() {

  // 중복 클릭 방지
  if (isProcessing) return;

  // 이름 확인
  const name = nameInput.value.trim();

  if (!name) {
    nameInput.placeholder = "이름부터 입력해 주세요!";
    nameInput.focus();
    return;
  }

  isProcessing = true;

  // 양 이미지 변경
  sheepImage.src = SHEEP_CLICKED;

  // 양 버튼 애니메이션
  sheepButton.style.transform = "scale(0.85) rotate(-8deg)";

  setTimeout(() => {
    sheepButton.style.transform = "scale(1.08) rotate(5deg)";
  }, 150);

  setTimeout(() => {
    sheepButton.style.transform = "scale(1) rotate(0deg)";
  }, 350);

  // 로딩 화면으로 이동
  setTimeout(() => {
    showLoading(name);
  }, 500);

}


// ========================================
// 3. Enter 키 입력
// ========================================

nameInput.addEventListener("keydown", function(event) {

  if (event.key === "Enter") {
    startFortune();
  }

});


// ========================================
// 4. 로딩 화면
// ========================================

function showLoading(name) {

  introScreen.classList.add("hidden");
  loadingScreen.classList.remove("hidden");

  // 기본 양 이미지로 복구
  sheepImage.src = SHEEP_NORMAL;

  // 로딩 바 초기화
  const progress = document.querySelector(".loading-progress");

  progress.style.animation = "none";

  void progress.offsetWidth;

  progress.style.animation = "loading 2.2s ease forwards";

  // 운세 데이터 불러오기
  setTimeout(() => {
    loadFortune(name);
  }, 2300);

}


// ========================================
// 5. 운세 데이터 불러오기
// ========================================

async function loadFortune(name) {

  try {

    const response = await fetch(DATA_URL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("운세 데이터를 불러오지 못했습니다.");
    }

    const data = await response.json();

    const fortunes = data.fortunes;

    // 데이터 유효성 검사
    if (!Array.isArray(fortunes) || fortunes.length === 0) {
      throw new Error("등록된 운세가 없습니다.");
    }

    const validFortunes = fortunes.filter(fortune =>
      fortune &&
      typeof fortune.word === "string" &&
      typeof fortune.meaning === "string"
    );

    if (validFortunes.length === 0) {
      throw new Error("운세 데이터 형식이 올바르지 않습니다.");
    }

    // 이전에 뽑은 운세 확인
    const savedFortune = localStorage.getItem(STORAGE_KEY);

    let selectedFortune = null;

    if (savedFortune) {

      selectedFortune = validFortunes.find(
        fortune => fortune.word === savedFortune
      );

    }

    // 저장된 운세가 없다면 랜덤 추첨
    if (!selectedFortune) {

      const randomIndex = Math.floor(
        Math.random() * validFortunes.length
      );

      selectedFortune = validFortunes[randomIndex];

      localStorage.setItem(
        STORAGE_KEY,
        selectedFortune.word
      );

    }

    // 결과 표시
    showResult(name, selectedFortune);

  } catch (error) {

    console.error("YANG2027 오류:", error);

    alert("운세를 불러오지 못했어요. 잠시 후 다시 시도해 주세요!");

    loadingScreen.classList.add("hidden");
    introScreen.classList.remove("hidden");

    isProcessing = false;

  }

}


// ========================================
// 6. 운세 결과 화면
// ========================================

function showResult(name, fortune) {

  loadingScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  // 이름 표시
  resultName.textContent = name + " 양,";

  // 운세 단어 표시
  fortuneWord.textContent = fortune.word;

  // 운세 풀이 표시
  fortuneMeaning.textContent = fortune.meaning;

  // 처리 상태 해제
  isProcessing = false;

}


// ========================================
// 7. 운세 이미지 저장
// ========================================

saveButton.addEventListener("click", saveFortuneImage);

async function saveFortuneImage() {

  if (isSaving) return;

  if (typeof html2canvas === "undefined") {
    alert("이미지 저장 기능을 불러오지 못했어요. 페이지를 새로고침해 주세요!");
    return;
  }

  isSaving = true;

  const originalText = saveButton.textContent;

  saveButton.disabled = true;
  saveButton.textContent = "이미지 만드는 중...";

  try {

    // 폰트 로딩 대기
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    // 운세 카드 이미지 생성
    const canvas = await html2canvas(fortuneCard, {
      scale: 2,
      backgroundColor: "#C81027",
      useCORS: true,
      allowTaint: false,
      logging: false
    });

    // PNG 변환
    const imageURL = canvas.toDataURL("image/png");

    // 파일 이름 생성
    const name = nameInput.value.trim() || "YANG";

    const safeName = name.replace(/[\\/:*?"<>|]/g, "_");

    const fileName = `YANG2027_${safeName}.png`;

    // 이미지 다운로드
    const downloadLink = document.createElement("a");

    downloadLink.href = imageURL;
    downloadLink.download = fileName;

    document.body.appendChild(downloadLink);

    downloadLink.click();

    downloadLink.remove();

    saveButton.textContent = "저장 완료!";

    setTimeout(() => {
      saveButton.textContent = originalText;
    }, 1800);

  } catch (error) {

    console.error("이미지 저장 오류:", error);

    alert("이미지 저장에 실패했어요. 다시 시도해 주세요!");

    saveButton.textContent = originalText;

  } finally {

    saveButton.disabled = false;
    isSaving = false;

  }

}
