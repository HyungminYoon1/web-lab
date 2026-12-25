const siteOrigin = "https://hyungminyoon1.github.io";
const codeOrigin = "https://github.com/HyungminYoon1";

export const categories = Object.freeze([
  { id: "all", label: "전체" },
  { id: "experiment", label: "실험" },
  { id: "learning", label: "학습" },
  { id: "game", label: "게임" },
  { id: "creative", label: "창작" },
]);

const catalog = [
  {
    id: "internet-security-study", number: "21", name: "인터넷보안 학습실", subtitle: "원리·예제·사건 분석·복습", category: "learning", categoryLabel: "인터넷보안 학습",
    description: "보안의 원리를 이해하고 예제와 문제로 중간·기말 범위를 익힙니다.",
    purpose: "공식 기술 근거로 개념 이해·풀이 예제·문제 적용을 이어갑니다. 진도는 로그인 없이 이 브라우저에 저장되며, WEB LAB 계정을 연결하면 다른 기기에서도 이어갈 수 있습니다. 정보처리기사와 계정은 공유하고 기록·초기화는 앱별로 분리합니다. 기존 기록은 확인 후 계정에 가져옵니다.",
    features: ["144개 개념 · 631문항 · 중간 1–7주·기말 9–14주", "6개 학습 경로 · 기말 핵심 복습(O/X·주관식) · 보기별 해설", "60분 모의고사 · 가상 사건 분석·선택적 계정 동기화·파일 백업"],
    build: "로그인 없이 이 브라우저에 기록을 저장하며, WEB LAB 공통 계정으로 Neon 진도 동기화를 선택할 수 있습니다. 정보처리기사와 같은 계정을 사용하고 기록·초기화는 앱별로 분리됩니다. 기존 브라우저 기록은 확인 후 계정에 가져옵니다.",
    tags: ["인터넷보안 / 중간·기말", "원리 / 사건 분석", "문제 / 복습"], difficulty: "기초~응용", entry: "intro", duration: "10~60분"
  },
  {
    id: "engineer-practice", number: "20", name: "정보처리기사 실기 학습실", subtitle: "개념·답안 작성·복습", category: "learning", categoryLabel: "국가자격 학습",
    description: "학습 길잡이에서 시작해 C·Java·Python·SQL과 개발 이론을 익힙니다.",
    purpose: "2026 출제기준의 개념·실행 과정·오답 복습을 연결하세요. 로그인 없이 시작하고, 여러 기기에서 이어 풀려면 WEB LAB 계정을 연결하세요. 기록·초기화는 앱별로 분리하며 기존 기록은 확인 후 계정에 가져옵니다. 모의 점수는 공식 합격 가능성을 뜻하지 않습니다.",
    features: ["134개 개념 · 응용 70유형·개념 단답, 조건 변형 포함 583문항", "6개 학습 길잡이·24단계 · 예제에서 다른 조건의 문제로 연결", "20문항 진단·150분 모의시험 · 선택적 계정 동기화·백업·인쇄"],
    build: "진도는 브라우저에 저장되며 WEB LAB 계정을 연결하면 기기 간에 동기화합니다. 인터넷보안 학습실에서 쓰던 계정도 그대로 사용할 수 있습니다. 기록·초기화는 앱별로 분리되며, 기존 기록은 확인 후 계정에 가져옵니다. 코드·SQL 정답은 실제 실행으로 검증합니다.",
    tags: ["정보처리기사 / 실기", "C / Java / Python / SQL", "답안 / 복습"], difficulty: "기초~응용", entry: "intro", duration: "15~150분"
  },
  {
    id: "draw-desk", number: "17", name: "DRAW DESK", subtitle: "그림 공방", category: "creative", categoryLabel: "드로잉 도구",
    description: "펜압 브러시와 레이어로 그리고 PNG·SVG로 저장합니다.",
    purpose: "해안선 편집 연습으로 시작해 레이어·패턴을 만들고 위치·크기·각도를 정밀하게 편집하세요.",
    features: ["펜압·보정 브러시, 도형·글자·레이어·실행 취소", "0.1px 이동·숫자 편집 · 끌어당김·회전 패턴 레이어", "최대 8192px·32MP PNG, 벡터 SVG와 편집 JSON"],
    build: "벡터 좌표를 유지하고 출력 해상도에서 다시 렌더링합니다.",
    tags: ["드로잉 / 레이어", "PNG / SVG", "정밀 편집"], difficulty: "입문~심화", entry: "intro", duration: "10~60분"
  },
  {
    id: "music-room", formerIds: ["score-lab"], number: "18", name: "MUSIC ROOM", subtitle: "작곡실", category: "creative", categoryLabel: "음악 편집 도구",
    description: "현악·관악·타악기를 편곡하고 음악과 악보로 저장합니다.",
    purpose: "오케스트라 예제나 MIDI 파일을 가져와 악기와 음표를 바꿔 보세요. 가져올 트랙을 선택하고 원래 템포·박자 변화를 유지해 다시 저장합니다.",
    features: ["최대 16트랙 · 30개 음색 · 실제 오케스트라 녹음 180개", "MIDI 가져오기·트랙 선택 · 템포·박자 변화 보존 · 코드·세기 편집", "960 PPQ · 48kHz 24bit WAV · MIDI·MusicXML·SVG·PDF"],
    build: "파일은 브라우저에서만 처리합니다. 기존 SCORE LAB 저장 곡을 유지하며 music-room 주소에서 운영합니다.",
    tags: ["오케스트라 / 피아노 롤", "작곡 / 악보", "WAV / MIDI"], difficulty: "입문~심화", entry: "intro", duration: "10~60분"
  },
  {
    id: "clay-room", number: "19", name: "CLAY ROOM", subtitle: "3D 조각 공방", category: "creative", categoryLabel: "3D 조각 도구",
    description: "여러 덩어리를 조각하고 평면·부피 비율로 나눕니다.",
    purpose: "두 조각 편집 연습으로 분할·개별 재질·이동을 익히세요. 여러 객체를 조각해 GLB·STL로 저장합니다.",
    features: ["최대 8객체 · 클릭 선택·드래그·정밀 키보드 이동·복제", "평면·1–99% 부피 분할과 닫힌 단면 · 전체 131072 정점", "다중 객체 GLB·mm STL·4K PNG·편집 JSON·옛 파일 읽기"],
    build: "실제 정점 좌표를 바꾸고 변형된 메시를 그대로 내보냅니다.",
    tags: ["WebGL / 조각", "GLB / STL", "고밀도 메시"], difficulty: "입문~심화", entry: "intro", duration: "10~60분"
  },
  {
    id: "element-atlas", number: "16", name: "ELEMENT ATLAS", subtitle: "화학 실험실", appTitle: "원소 도감", category: "learning", categoryLabel: "화학 학습",
    description: "전자 상태부터 결합과 물성까지, 원소를 이해하는 규칙을 배웁니다.",
    purpose: "10개 학습 단원에서 전자배치를 익히고, 원소 도감에서 기호나 원자번호로 표본과 물성을 찾아 비교하세요.",
    features: ["10개 학습 규칙·추론 도전 · 1–30 전자배치 · 수소 1s 확률", "118원소 · 97종 사진 100장 · 표본·관측 구분 · 결정 89종", "4단계 난이도·10유형 무작위 문제·해설·오답 복습"],
    build: "출처가 있는 데이터와 사진을 사용하고 알려지지 않은 값은 비워 둡니다.",
    tags: ["주기율표", "원소 / 결정", "문제 / 복습"], difficulty: "입문~심화", entry: "intro", duration: "5~30분"
  },
  {
    "id": "echo-vault",
    "number": "13",
    "name": "ECHO VAULT",
    "subtitle": "시간의 금고",
    "category": "game",
    "categoryLabel": "시간 루프 퍼즐",
    "description": "이동을 기록하고 잔상을 이용해 금고를 탈출하는 시간 퍼즐.",
    "purpose": "잔상으로 잠금장치를 조작하고, 정해진 순서로 코어를 회수하세요.",
    "features": [
      "15개 금고 · 잔상 해제·재방문·시간 회로",
      "15초 실시간 기록 / 한 박자 계획 · 기록 타임라인",
      "주기 레이저 · 64회 되돌리기 · 개념 힌트 감점"
    ],
    "build": "이동 기록을 고정 박자로 재생합니다.",
    "tags": [
      "시간 루프",
      "기록 / 재생",
      "15개 금고"
    ],
    "difficulty": "입문~최상",
    "entry": "intro",
    "duration": "10~30분"
  },
  {
    "id": "parcel-panic",
    "number": "14",
    "name": "PARCEL PANIC",
    "subtitle": "컨베이어 대작전",
    "category": "game",
    "categoryLabel": "물류 자동화 퍼즐",
    "description": "설비를 배치해 주문을 마감 전에 출고하는 물류 퍼즐.",
    "purpose": "벨트·버퍼·분류기를 조합해 제한된 비용으로 모든 주문을 처리하세요.",
    "features": [
      "14개 계약 · 순서 공정·반품 재검수·마감과 예산",
      "실제 상태에 맞춘 기본 연습 · 칸 선택/연속 설치 · 방향 버튼",
      "설계 저장·복원 · 최종 계약 공개 기록"
    ],
    "build": "화물 이동·합류·마감 시간을 같은 규칙으로 계산합니다.",
    "tags": [
      "공장 자동화",
      "대기열 / 분류",
      "14개 계약"
    ],
    "difficulty": "입문~최상",
    "entry": "intro",
    "duration": "15~40분"
  },
  {
    "id": "neon-tactics",
    "number": "15",
    "name": "NEON TACTICS",
    "subtitle": "내일의 공격",
    "category": "game",
    "categoryLabel": "위치 전술 퍼즐",
    "description": "적의 공격을 예측하고 위치를 바꾸는 턴제 전술 게임.",
    "purpose": "세 기체의 이동·밀치기·끌기·교환으로 임무 목표를 달성하세요.",
    "features": [
      "16개 임무 · 호송·탈출·거점 유지·최종 방어",
      "순서대로 계산하는 공격 예고·명령 피해 미리보기",
      "광선·폭탄 연쇄·증원 · 최종 임무 공개 기록"
    ],
    "build": "명령 미리보기와 실행에 같은 규칙을 적용합니다.",
    "tags": [
      "턴제 전술",
      "공격 예고",
      "16개 임무"
    ],
    "difficulty": "입문~최상",
    "entry": "intro",
    "duration": "10~30분"
  },
  {
    "id": "sense-lab",
    "number": "01",
    "name": "SENSE LAB",
    "subtitle": "감각 아케이드",
    "category": "experiment",
    "categoryLabel": "감각 실험",
    "description": "6종의 감각 과제에 도전하고 기본·심화 결과를 비교합니다.",
    "purpose": "미세한 색과 음높이 차이, 방해 신호 속 반응, 긴 위치 순서와 두 점의 등장 순서를 구별하세요.",
    "features": [
      "색감·음높이 심화 모드 · 방해 신호를 무시하는 반응 도전",
      "5×5 위치 기억 · 6×6 최대 13칸 역순 기억 · 무작위 고주파 반복 확인",
      "시각 시간 순서 구분 12라운드 · 6종 체험 완료 표시 · 원하는 상세 결과만 저장"
    ],
    "build": "문제마다 색·위치·대기 시간을 무작위로 선택합니다.",
    "tags": [
      "Web Audio",
      "Canvas",
      "감각"
    ],
    "difficulty": "입문~심화",
    "entry": "intro",
    "duration": "2~5분"
  },
  {
    "id": "packet-journey",
    "number": "02",
    "name": "PACKET JOURNEY",
    "subtitle": "웹 요청 탐정",
    "appTitle": "연결을 복구하라",
    "category": "experiment",
    "categoryLabel": "웹 구조 실험",
    "description": "캐시·DNS·인증서·전송 문제를 해결하는 네트워크 실험.",
    "purpose": "연결 경로와 복구 방법을 선택해 제한 시간 안에 응답을 받으세요.",
    "features": [
      "4개 연결 작전 × 3개 조건, 시간·조치 예산의 하드 모드",
      "다중 홉·TLS 복구·누락 패킷 선택 재전송과 판단 기록",
      "캐시 만료·재시도 연쇄 진단 · 기초 사건 6개"
    ],
    "build": "네트워크 요청을 모델로 재현합니다.",
    "tags": [
      "DNS / HTTP",
      "캐시",
      "시뮬레이션"
    ],
    "difficulty": "입문~심화",
    "entry": "intro",
    "duration": "5~15분"
  },
  {
    "id": "think-forge",
    "number": "03",
    "name": "THINK FORGE",
    "subtitle": "수학·컴퓨터과학 문제은행",
    "appTitle": "수학·컴퓨터과학 트레이닝",
    "category": "learning",
    "categoryLabel": "학습 도구",
    "description": "수학·컴퓨터과학 문제를 풀고 오답을 복습합니다.",
    "purpose": "범주와 난이도를 선택해 학습하거나 10문제 도전에 참여하세요.",
    "features": [
      "수학 8개·컴퓨터과학 8개 범주, 4단계 난이도·48개 유형",
      "독창 41개·MIT 시험 변형 7개 유형 · 반례·조건 변경 도전 10개",
      "20–40분 10문제 도전·미응답 포함 전체 복습·버전별 오답 재현"
    ],
    "build": "같은 문제 코드와 버전으로 조건을 재현합니다.",
    "tags": [
      "문제 생성",
      "수학 / CS",
      "오답 복습"
    ],
    "difficulty": "입문~최상",
    "entry": "intro",
    "duration": "10~40분"
  },
  {
    "id": "orbit-courier",
    "number": "04",
    "name": "ORBIT COURIER",
    "subtitle": "궤도 임무 연구소",
    "category": "game",
    "categoryLabel": "중력 게임",
    "description": "초기 속도와 분사 시점을 조절하는 궤도 시뮬레이션.",
    "purpose": "탐사선으로 행성을 돌거나, 행성에서 벗어나거나, 정거장에 도착하세요.",
    "features": [
      "행성 한 바퀴 돌기·탈출·정거장 도착 등 6개 임무",
      "발사 방향·속도·엔진 분사 시점 조절",
      "예상/실행 궤적 구분·최근 3회 비교·일시정지·임무 해금"
    ],
    "build": "고정 행성의 중력을 일정한 시간 간격으로 계산합니다.",
    "tags": [
      "Canvas",
      "중력 / 궤도",
      "6개 임무"
    ],
    "difficulty": "심화~최상",
    "entry": "advanced",
    "duration": "5~20분"
  },
  {
    "id": "light-route",
    "number": "05",
    "name": "LIGHT ROUTE",
    "subtitle": "빛의 미궁",
    "category": "game",
    "categoryLabel": "광선 퍼즐",
    "description": "거울·분기·색 변환으로 목표를 밝히는 광선 퍼즐.",
    "purpose": "필수 경유지와 색 조건을 맞추고 금지 센서를 피하세요.",
    "features": [
      "6개 장·18단계, 최대 4목표·경유지·금지 센서",
      "대각선 SVG 거울·분기·색 변환·고정 장치",
      "즉시 광선 추적·되돌리기·단계 힌트·코드별 재현"
    ],
    "build": "장치를 조작할 때마다 광선 경로를 계산합니다.",
    "tags": [
      "광선 추적",
      "퍼즐",
      "18단계"
    ],
    "difficulty": "입문~최상",
    "entry": "intro",
    "duration": "5~20분"
  },
  {
    "id": "pocket-city",
    "number": "06",
    "name": "POCKET CITY",
    "subtitle": "작은 땅, 큰 선택",
    "category": "game",
    "categoryLabel": "도시 전략",
    "description": "도로·전력·서비스를 배치하는 20턴 도시 전략 게임.",
    "purpose": "예산과 주민 신뢰를 유지하며 도시별 목표를 달성하세요.",
    "features": [
      "서로 다른 목표와 점검·11턴 위기가 있는 3개 임무",
      "6종 시설·다음 3턴 카드 예고·건설 정산 미리보기",
      "신뢰 기반 승패·같은 조건 재도전·기기 내 이어하기"
    ],
    "build": "건설 행동을 재생해 진행 중 도시를 복원합니다.",
    "tags": [
      "턴제 전략",
      "시드 / 재생",
      "20턴"
    ],
    "difficulty": "심화~최상",
    "entry": "advanced",
    "duration": "10~20분"
  },
  {
    "id": "pixel-kitchen",
    "number": "07",
    "name": "PIXEL KITCHEN",
    "subtitle": "픽셀 복원 실험실",
    "appTitle": "이미지 가공실",
    "category": "experiment",
    "categoryLabel": "이미지 실험",
    "description": "목표 이미지의 필터와 처리 순서를 재현합니다.",
    "purpose": "커널·Sobel·문턱값을 조합하고 결과의 픽셀 오차를 확인하세요.",
    "features": [
      "시드 기반 5단계 복원 과제·연산 제약·실패 단서",
      "최대 4단계 파이프라인·MAE/RMSE·차이 지도·와이프",
      "픽셀 검사·히스토그램 · 레시피 JSON·프리셋 저장"
    ],
    "build": "사진은 기기에서만 처리합니다.",
    "tags": [
      "이미지 필터",
      "3×3 커널",
      "로컬 파일"
    ],
    "difficulty": "입문~심화",
    "entry": "intro",
    "duration": "5~15분"
  },
  {
    "id": "swarm-garden",
    "number": "08",
    "name": "SWARM GARDEN",
    "subtitle": "군집 정원",
    "category": "experiment",
    "categoryLabel": "군집 실험",
    "description": "군집 규칙과 유도점을 조절해 무리를 이동시킵니다.",
    "purpose": "장애물과 바람을 피해 세 집결지의 도착 조건을 맞추세요.",
    "features": [
      "바늘문·횡풍·구조 3개 미션, 실제 이동 기반 집결 판정",
      "24초 유도 예산·누적 위험·시드 재도전·키보드 조준",
      "종료 구간 분석·같은 시드 비교 · 자유 실험"
    ],
    "build": "같은 시드로 무리의 초기 조건을 재현합니다.",
    "tags": [
      "Boids",
      "군집 규칙",
      "Canvas"
    ],
    "difficulty": "심화",
    "entry": "advanced",
    "duration": "3~10분"
  },
  {
    "id": "traffic-lab",
    "number": "09",
    "name": "TRAFFIC LAB",
    "subtitle": "정체 연구소",
    "category": "experiment",
    "categoryLabel": "교통 실험",
    "description": "속도·차간 정책으로 정체 파동을 완화합니다.",
    "purpose": "같은 도로의 무개입 결과와 비교하며 교통 흐름을 개선하세요.",
    "features": [
      "3개 도전·중간 점검·시간 및 개입 예산",
      "30/60초 속도·차간 정책과 실제 검지기 통과량 비교",
      "정책 저장·재생·JSON 공유 · 구간 처리량 비교"
    ],
    "build": "단일 차로의 차량 이동을 일정한 간격으로 계산합니다.",
    "tags": [
      "IDM 참고 모델",
      "정체 파동",
      "시뮬레이션"
    ],
    "difficulty": "심화",
    "entry": "advanced",
    "duration": "5~15분"
  },
  {
    "id": "logic-foundry",
    "number": "10",
    "name": "LOGIC FOUNDRY",
    "subtitle": "논리회로 작업대",
    "category": "learning",
    "categoryLabel": "논리회로 학습",
    "description": "논리 게이트를 연결하고 진리표로 검증합니다.",
    "purpose": "가산기·디코더·선택기 등의 회로를 설계하세요.",
    "features": [
      "13개 미션, 최대 7입력·4출력·24게이트",
      "128행까지 전수 검증·첫 반례 적용·불일치 필터",
      "회로 JSON·기기 저장·편집 취소 · 독립 완료"
    ],
    "build": "모든 입력 조합을 검사해 잘못된 출력을 찾습니다.",
    "tags": [
      "논리 게이트",
      "진리표",
      "DAG"
    ],
    "difficulty": "입문~최상",
    "entry": "intro",
    "duration": "5~30분"
  },
  {
    "id": "route-race",
    "number": "11",
    "name": "ROUTE RACE",
    "subtitle": "길찾기 알고리즘 경주",
    "appTitle": "길찾기 전략 실험실",
    "category": "learning",
    "categoryLabel": "알고리즘 학습",
    "description": "지도를 편집하고 네 길찾기 알고리즘을 비교합니다.",
    "purpose": "경로 비용과 탐색 과정을 비교하며 반례 지도를 만드세요.",
    "features": [
      "5종 시드 지도·예측 및 비용 차이 설계 미션",
      "BFS·Dijkstra·A*·Weighted A*의 경로와 확장 수",
      "전체 편집 지도 코드 공유 · g/h/후보 추적"
    ],
    "build": "BFS·Dijkstra·A*·Weighted A*를 같은 지도에서 실행합니다.",
    "tags": [
      "BFS / Dijkstra / A*",
      "가중치 지도",
      "탐색 비교"
    ],
    "difficulty": "입문~심화",
    "entry": "intro",
    "duration": "5~15분"
  },
  {
    "id": "data-mirage",
    "number": "12",
    "name": "DATA MIRAGE",
    "subtitle": "통계 학습실",
    "category": "learning",
    "categoryLabel": "통계 학습",
    "description": "기초 확률부터 수리통계·대학원 입문까지 개념과 문제를 연결합니다.",
    "purpose": "핵심 규칙·풀이 예제·새 문제를 공부하고, 보조 실험으로 가정을 확인하세요.",
    "features": [
      "18개 개념 · 확률·표본·추정·검정·충분통계량·델타 방법",
      "24개 다단계 수치 유형·해석 과제 9개 · 답별 비교·해설",
      "기존 6개 보조 실험 · 원자료·시드 재현·JSON"
    ],
    "build": "같은 시드로 원자료를 재현합니다.",
    "tags": [
      "통계 / 추론",
      "문제 / 해설",
      "개념 / 실험"
    ],
    "difficulty": "기초~대학원 입문",
    "entry": "intro",
    "duration": "10~60분"
  }
];

export const projects = Object.freeze(catalog.map(project => Object.freeze({
  ...project,
  image: `assets/previews/${project.id}.jpg`,
  url: `${siteOrigin}/${project.id}/`,
  source: `${codeOrigin}/${project.id}`,
  formerIds: Object.freeze(project.formerIds ?? []),
  features: Object.freeze(project.features),
  tags: Object.freeze(project.tags),
})));

export function countProjects(entries = projects) {
  const counts = Object.fromEntries(categories.map(category => [category.id, 0]));
  for (const project of entries) {
    if (project.category === "all" || !Object.hasOwn(counts, project.category)) throw new RangeError("Unknown project category");
    counts.all++;
    counts[project.category]++;
  }
  return Object.freeze(counts);
}

const aliases = new Map([
  ["engineer-practice", ["정처기", "파이썬", "자바", "진도", "자격증"]],
  ["draw-desk", ["그림판", "그리기"]],
  ["clay-room", ["조형", "클레이", "찰흙"]],
]);
const searchText = new Map(projects.map(project => {
  const ids = [project.id, ...project.formerIds].map(id => `#${id}`);
  const names = [...ids, project.name, project.subtitle, project.categoryLabel, project.appTitle].filter(Boolean);
  const joinedNames = names.map(name => name.replace(/[\s·-]+/g, ""));
  const category = categories.find(item => item.id === project.category);
  const fields = [...names, ...joinedNames, category.label, ...(aliases.get(project.id) ?? []),
    project.description, project.purpose, ...project.features, ...project.tags];
  return [project.id, {
    title: project.name.normalize("NFC").toLocaleLowerCase("ko").replace(/[\s·-]+/g, ""),
    text: fields.join(" ").normalize("NFC").toLocaleLowerCase("ko"),
  }];
}));

export function selectProjects(category = "all", query = "", difficulty = "all") {
  if (!categories.some(item => item.id === category)) throw new RangeError("Unknown project category");
  if (typeof query !== "string" || query.length > 120) throw new TypeError("Invalid catalog query");
  if (!["all", "intro", "advanced"].includes(difficulty)) throw new RangeError("Invalid difficulty filter");
  const terms = query.normalize("NFC").trim().toLocaleLowerCase("ko").split(/\s+/).filter(Boolean);
  const groups = new Set(), levels = new Set();
  const keywords = terms.filter(term => {
    const group = categories.find(item => item.label === term);
    if (group) {
      if (group.id !== "all") groups.add(group.id);
      return false;
    }
    if (["입문", "입문부터", "심화", "심화부터"].includes(term)) {
      levels.add(term.startsWith("입문") ? "intro" : "advanced");
      return false;
    }
    return true;
  });
  if (groups.size > 1 || levels.size > 1) return [];
  const titleQuery = keywords.join("").replace(/[·-]+/g, "");
  const numbered = [], titles = [], others = [];
  for (const project of projects) {
    if (category !== "all" && project.category !== category) continue;
    if (difficulty !== "all" && project.entry !== difficulty) continue;
    if (levels.size && !levels.has(project.entry)) continue;
    if (groups.size && !groups.has(project.category)) continue;
    const { title, text } = searchText.get(project.id);
    const matchesNumber = term => term === project.number || term === "#" + project.number;
    if (keywords.every(term => /^#\d{2}$/.test(term) ? matchesNumber(term) : matchesNumber(term) || text.includes(term))) {
      if (keywords.some(matchesNumber)) {
        numbered.push(project);
        continue;
      }
      if (titleQuery && title.includes(titleQuery)) titles.push(project);
      else others.push(project);
    }
  }
  return [...numbered, ...titles, ...others];
}

export function pickProject(entries, entropy, previousId = null) {
  if (!Array.isArray(entries) || !Number.isFinite(entropy) || entropy < 0 || entropy >= 1) throw new TypeError("Invalid recommendation");
  const candidates = entries.length > 1 ? entries.filter(project => project.id !== previousId) : entries;
  return candidates.length ? candidates[Math.floor(entropy * candidates.length)] : null;
}

export function getProject(id) {
  return projects.find(project => project.id === id || project.formerIds.includes(id)) ?? null;
}
