# 구름 감정사

사진 한 장과 관측 단서로 그날의 하늘을 복원하는 3D 브라우저 퍼즐입니다. 구름의 종류와 씨앗, 밀도, 빛을 조율해 의뢰 사진과 닮은 구름을 만들어 보세요.

**[브라우저에서 바로 플레이](https://sigco3111.github.io/cloud-appraiser/)**

![새 의뢰 화면. 노을에 물든 권운 사진 옆에 복원 단서가 표시됩니다.](case.png)

## 플레이 방법

1. **기본 사건**은 12개의 사건을 순서대로 풉니다. **새 의뢰**는 매번 새로 생성되는 문제입니다. 두 모드의 진행 상황은 브라우저에 따로 저장됩니다.
2. 의뢰서에서 사진과 관측 단서를 읽은 뒤, 작업실에서 구름 종류·씨앗·밀도·조명·태양 방위각을 조정합니다.
3. **비교**를 누르면 같은 카메라로 촬영한 목표와 현재 구름을 슬라이더로 겹쳐 보거나, 나란히 보기와 차이 표시로 살펴볼 수 있습니다. 단면 그래프도 함께 제공됩니다.
4. **감정 제출**을 눌러 유사도 90% 이상을 얻으면 통과합니다. 유사도는 화면의 픽셀이 아니라 조율한 값으로 계산합니다.

## 실제 플레이 화면

<img src="compare-mobile.png" alt="모바일 비교 화면. 왼쪽은 목표 구름, 오른쪽은 현재 구름이며 중앙 슬라이더를 움직여 비교합니다. 아래에는 밀도 단면 그래프가 표시됩니다." width="375">

모바일에서는 조율 패널을 접어 구름을 더 넓게 볼 수 있습니다. 작업실에서 화면을 드래그해 회전하고, PC에서는 휠, 모바일에서는 핀치로 확대·축소합니다.

## 로컬 실행

WebGL 2를 지원하는 브라우저와 Python 3가 필요합니다. 별도 패키지 설치나 빌드는 필요하지 않습니다.

```sh
git clone https://github.com/sigco3111/cloud-appraiser.git
cd cloud-appraiser
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000`을 엽니다. 그래픽 가속이 꺼져 있으면 WebGL 2가 동작하지 않을 수 있습니다. 엔진은 `cells.dat`를 로컬에서 먼저 찾고, 없으면 GitHub Pages 미러에서 가져옵니다. 웹 글꼴도 CDN에서 불러오므로 네트워크 연결을 권장합니다.

## 기술 메모

- HTML/CSS와 JavaScript 모듈, WebGL 2 및 GLSL로 동작합니다. `index.html`이 게임 화면, `game-v25.js`가 사건·조작·채점을 담당합니다.
- Cloud Lab 엔진은 볼륨 구름을 실시간으로 렌더링합니다. 합성·거리장·침식·그림자·산란·타원체·복셀 뷰로 구름 내부를 살펴볼 수 있습니다.
- 사건 진행과 기록은 브라우저의 로컬 저장소에 남습니다.

## 원작 및 라이선스

- 구름 렌더러는 Lovis Odin의 [Cloud Lab](https://github.com/lovisdotio/cloud-lab)과 [한국어 포크](https://github.com/sigco3111/cloud-lab-ko)를 바탕으로 합니다. 엔진의 원본 저작권 고지는 [Cloud Lab MIT 라이선스](LICENSE-Cloud-Lab.txt)에 있습니다.
- 글꼴은 [Pretendard](https://github.com/orioncactus/pretendard)이며 SIL Open Font License 1.1을 따릅니다.
