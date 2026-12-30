
/* ========================================
   YANG 2027
   SCRIPT
======================================== */

// 화면 요소 가져오기
const introScreen = document.getElementById("intro-screen");
const loadingScreen = document.getElementById("loading-screen");
const resultScreen = document.getElementById("result-screen");

const nameInput = document.getElementById("user-name");
const sheepButton = document.getElementById("sheep-button");
const sheepImage = document.getElementById("sheep-image");

const resultName = document.getElementById("result-name");
const fortuneWord = document.getElementById("fortune-word");
const fortuneMeaning = document.getElementById("fortune-meaning");


// 운세 데이터 파일 위치
const DATA_URL = "data/fortunes.json";

// 브라우저에 저장할 운세 이름
const STORAGE_KEY = "yang2027_fortune";


// ========================================
// 1. 양 클릭
// ========================================

let isProcessing = false;

sheepButton.addEventListener("click", startFortune);

function startFortune() {

  // 중복 클릭 방지
  if (isProcessing) return;

  // 입력한 이름 가져오기
  const name = nameInput.value.trim();

  // 이름을 입력하지 않았을 경우
  if (!name) {
    nameInput.focus();
    nameInput.placeholder = "이름부터 입력해 주세요!";
    return;
  }

  isProcessing = true;

  // 양 반응
  sheepButton.style.transform = "scale(0.85) rotate(-8deg)";

  setTimeout(() => {
    sheepButton.style.transform = "scale(1.08) rotate(5deg)";
  }, 150);

  setTimeout(() => {
    sheepButton.style.transform = "scale(1) rotate(0deg)";
  }, 350);

  // 로딩 화면 시작
  setTimeout(() => {
    showLoading(name);
  }, 500);
}


// ========================================
// 2. 로딩 화면
// ========================================

function showLoading(name) {

  introScreen.classList.add("hidden");
  loadingScreen.classList.remove("hidden");

  // 로딩 바 애니메이션 초기화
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
// 3. 운세 데이터 불러오기
// ========================================

async function loadFortune(name) {

  try {

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("운세 데이터를 불러오지 못했습니다.");
    }

    const data = await response.json();

    // 공통 운세 단어 목록
    const fortunes = data.fortunes;

    if (!Array.isArray(fortunes) || fortunes.length === 0) {
      throw new Error("등록된 운세가 없습니다.");
    }

    // 이전에 선택한 운세 확인
    let savedFortune = localStorage.getItem(STORAGE_KEY);

    let selectedFortune = null;

    if (savedFortune) {

      // 저장된 단어가 현재 데이터에도 있는지 확인
      selectedFortune = fortunes.find(
        fortune => fortune.word === savedFortune
      );

    }

    // 처음 방문했거나 기존 운세가 삭제된 경우
    if (!selectedFortune) {

      const randomIndex = Math.floor(
        Math.random() * fortunes.length
      );

      selectedFortune = fortunes[randomIndex];

      // 선택된 운세 저장
      localStorage.setItem(
        STORAGE_KEY,
        selectedFortune.word
      );

    }

    // 결과 화면 출력
    showResult(name, selectedFortune);

  } catch (error) {

    console.error(error);

    alert("운세를 불러오지 못했어요. 잠시 후 다시 시도해 주세요!");

    loadingScreen.classList.add("hidden");
    introScreen.classList.remove("hidden");

    isProcessing = false;

  }

}


// ========================================
// 4. 결과 화면
// ========================================

function showResult(name, fortune) {

  loadingScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  // 이름 표시
  resultName.textContent = name + " 양,";

  // 운세 단어 표시
  fortuneWord.textContent = fortune.word;

  // 운세 해석 표시
  fortuneMeaning.textContent = fortune.meaning;

  // 처리 상태 해제
  isProcessing = false;

}


// ========================================
// 5. Enter 키로도 양 클릭 가능
// ========================================

nameInput.addEventListener("keydown", function(event) {

  if (event.key === "Enter") {
    startFortune();
  }

});

const sheep = document.getElementById("sheep");

const sheepNormal = "assets/images/sheep.png";
const sheepClicked = "assets/images/sheep_click.png";

sheep.addEventListener("click", () => {
  sheep.src = sheepClicked;

  setTimeout(() => {
    sheep.src = sheepNormal;
  }, 500);
});
