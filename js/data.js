// 보건교과 기본 데이터 (영역, 기본 문항 18개, 레벨 테이블, 상점 아이템, 학급 쿠폰)

window.HEALTH_CATEGORIES = [
  '일상생활과 건강',
  '질병 예방',
  '응급처치',
  '약물·흡연 예방',
  '성건강',
  '정신건강'
];

window.DEFAULT_LEVELS = [
  { level: 1, title: '보건 새싹', icon: '🌱', costToNext: 300 },
  { level: 2, title: '손씻기 지킴이', icon: '🧼', costToNext: 500 },
  { level: 3, title: '건강 탐험가', icon: '🧭', costToNext: 800 },
  { level: 4, title: '위생 파수꾼', icon: '🛡️', costToNext: 1200 },
  { level: 5, title: '주니어 구급대원', icon: '🚑', costToNext: 1700 },
  { level: 6, title: '영양 밸런서', icon: '🥗', costToNext: 2300 },
  { level: 7, title: '응급처치 히어로', icon: '🦸', costToNext: 3000 },
  { level: 8, title: '마음 건강 멘토', icon: '💚', costToNext: 4000 },
  { level: 9, title: '수석 보건 요원', icon: '🩺', costToNext: 5200 },
  { level: 10, title: '마스터 보건의', icon: '👑', costToNext: 0 }
];

window.DEFAULT_QUESTIONS = [
  {
    id: 'q1',
    category: '일상생활과 건강',
    type: 'ox',
    question: '올바른 손씻기는 비누를 사용하여 흐르는 물에 최소 30초 이상 씻어야 한다.',
    options: ['O (그렇다)', 'X (아니다)'],
    answerIndex: 0,
    reward: 100,
    explanation: '질병관리청 권장 올바른 손씻기 6단계는 비누를 사용해 흐르는 물에 30초 이상 씻는 것입니다.'
  },
  {
    id: 'q2',
    category: '일상생활과 건강',
    type: 'choice',
    question: '스마트폰이나 책을 볼 때 눈 건강을 지키기 위한 올바른 습관은?',
    options: [
      '어두운 방에서 밝기를 최대로 높여 본다',
      '30~40분 사용 후 5~10분 정도 먼 곳을 보며 눈을 쉬게 한다',
      '화면을 눈에서 10cm 이내로 가까이 대고 본다',
      '누워서 옆으로 돌아누운 자세로 본다'
    ],
    answerIndex: 1,
    reward: 120,
    explanation: '근거리 작업 시 30~40분마다 휴식을 취하고 먼 곳을 바라보면 눈의 피로와 근시 예방에 도움이 됩니다.'
  },
  {
    id: 'q3',
    category: '일상생활과 건강',
    type: 'choice',
    question: '식사 후 올바른 칫솔질 방법으로 옳은 것은?',
    options: [
      '좌우로 세게 문질러 닦는다',
      '잇몸에서 치아 방향으로 회전하듯 쓸어내리며 닦는다',
      '치약에 물을 많이 묻혀 거품을 크게 내어 10초만 닦는다',
      '혀는 절대 닦지 않는다'
    ],
    answerIndex: 1,
    reward: 120,
    explanation: '회전법(잇몸에서 치아 끝 방향으로 쓸어내리기)으로 3분 이상 닦고 혀도 부드럽게 닦아야 합니다.'
  },
  {
    id: 'q4',
    category: '질병 예방',
    type: 'choice',
    question: '기침이나 재채기를 할 때 감염병 예방을 위한 올바른 기침 예절은?',
    options: [
      '손바닥으로 입을 막고 기침한다',
      '휴지가 없으면 옷소매 위쪽(팔꿈치 안쪽)으로 입과 코를 가린다',
      '고개를 위로 들고 기침한다',
      '주변 사람을 피해 바닥을 보고 그냥 기침한다'
    ],
    answerIndex: 1,
    reward: 100,
    explanation: '손바닥으로 가리면 손에 묻은 바이러스가 문손잡이 등으로 전파되므로 옷소매 위쪽으로 가려야 합니다.'
  },
  {
    id: 'q5',
    category: '질병 예방',
    type: 'ox',
    question: '예방접종은 특정 감염병에 대한 면역력을 미리 길러 병에 걸리지 않거나 가볍게 앓고 지나가도록 돕는다.',
    options: ['O (그렇다)', 'X (아니다)'],
    answerIndex: 0,
    reward: 100,
    explanation: '예방접종(백신)은 우리 몸의 면역 체계가 병원체를 기억하게 하여 감염병을 효과적으로 예방합니다.'
  },
  {
    id: 'q6',
    category: '질병 예방',
    type: 'choice',
    question: '여름철 식중독을 예방하기 위한 3대 요령에 해당하지 않는 것은?',
    options: [
      '손 씻기',
      '익혀 먹기',
      '끓여 먹기',
      '남은 음식을 실온에 하루 보관했다가 먹기'
    ],
    answerIndex: 3,
    reward: 110,
    explanation: '식중독 예방 3대 요령은 손 씻기, 익혀 먹기, 끓여 먹기입니다. 조리된 음식은 신속히 냉장 보관해야 합니다.'
  },
  {
    id: 'q7',
    category: '응급처치',
    type: 'choice',
    question: '[보건 미션] 운동장에서 친구가 갑자기 코피를 흘리고 있습니다. 가장 올바른 응급처치는?',
    options: [
      '고개를 뒤로 젖히고 목 뒤를 두드린다',
      '고개를 앞으로 약간 숙이고 콧망울을 10분 정도 눌러준다',
      '코피가 멈출 때까지 누워서 쉰다',
      '휴지를 코 깊숙이 세게 쑤셔 넣는다'
    ],
    answerIndex: 1,
    reward: 150,
    explanation: '고개를 뒤로 젖히면 피가 목으로 넘어가 구토나 기도 막힘을 유발할 수 있어 앞으로 숙이고 콧망울을 압박해야 합니다.'
  },
  {
    id: 'q8',
    category: '응급처치',
    type: 'choice',
    question: '심폐소생술(CPR)을 시행할 때 성인/청소년 기준 가슴 압박의 올바른 위치와 속도는?',
    options: [
      '명치 끝 부분, 분당 60회',
      '가슴뼈(흉골) 아래쪽 절반 부위, 분당 100~120회',
      '왼쪽 갈비뼈 바깥쪽, 분당 80회',
      '배꼽 위쪽, 분당 140회'
    ],
    answerIndex: 1,
    reward: 150,
    explanation: '가슴뼈 아래쪽 절반 부위를 약 5cm 깊이로 분당 100~120회 속도로 강하고 빠르게 압박합니다.'
  },
  {
    id: 'q9',
    category: '응급처치',
    type: 'ox',
    question: '음식물이 기도에 걸려 숨을 못 쉬고 목을 감싸 쥐는 사람에게는 등을 세게 때리기보다 복부 밀어내기(하임리히법)를 시행한다.',
    options: ['O (그렇다)', 'X (아니다)'],
    answerIndex: 0,
    reward: 130,
    explanation: '기도 폐쇄 환자가 기침을 못 하고 의식이 있을 때는 즉시 하임리히법(복부 밀어내기)을 시행해야 합니다.'
  },
  {
    id: 'q10',
    category: '응급처치',
    type: 'choice',
    question: '[보건 미션] 뜨거운 물에 손등을 데어 화상을 입었습니다. 가장 먼저 해야 할 응급처치는?',
    options: [
      '치약이나 된장을 바른다',
      '물집을 즉시 터뜨린다',
      '흐르는 차가운 물(15~20분)로 화상 부위를 식힌다',
      '얼음을 피부에 직접 문지른다'
    ],
    answerIndex: 2,
    reward: 140,
    explanation: '화상 시 흐르는 찬물로 충분히 열기를 식혀야 하며, 얼음 직접 접촉이나 치약/된장 도포, 물집 터뜨리기는 감염 위험이 있어 금지됩니다.'
  },
  {
    id: 'q11',
    category: '약물·흡연 예방',
    type: 'choice',
    question: '의약품을 복용할 때 올바른 행동은?',
    options: [
      '증상이 비슷해 보이면 친구가 처방받은 약을 함께 먹는다',
      '물 대신 탄산음료나 우유와 함께 삼킨다',
      '정해진 용법과 용량을 지키고 충분한 물과 함께 복용한다',
      '증상이 조금 나아지면 처방받은 항생제를 마음대로 중단한다'
    ],
    answerIndex: 2,
    reward: 120,
    explanation: '약은 반드시 미지근한 물과 함께 정해진 용법·용량대로 복용해야 하며, 타인의 약을 먹거나 임의로 중단하면 안 됩니다.'
  },
  {
    id: 'q12',
    category: '약물·흡연 예방',
    type: 'ox',
    question: '전자담배에는 일반 담배와 달리 니코틴이나 유해 물질이 전혀 들어있지 않아 청소년이 피워도 안전하다.',
    options: ['O (그렇다)', 'X (아니다)'],
    answerIndex: 1,
    reward: 110,
    explanation: '전자담배에도 중독성 물질인 니코틴과 각종 발암·유해 물질이 포함되어 있어 성장기 청소년에게 매우 해롭습니다.'
  },
  {
    id: 'q13',
    category: '약물·흡연 예방',
    type: 'choice',
    question: '고카페인 에너지 음료를 청소년이 과다 섭취했을 때 나타날 수 있는 부작용이 아닌 것은?',
    options: [
      '심장 두근거림 및 불면증',
      '집중력 저하 및 불안감',
      '칼슘 흡수 방해로 인한 뼈 건강 악화',
      '면역력 급격 향상 및 키 성장 촉진'
    ],
    answerIndex: 3,
    reward: 120,
    explanation: '카페인 과다 섭취는 불면, 두근거림, 위장 장애, 칼슘 흡수 방해 등을 유발합니다.'
  },
  {
    id: 'q14',
    category: '성건강',
    type: 'ox',
    question: '사춘기에는 성호르몬의 분비가 늘어나면서 신체적 변화뿐만 아니라 감정 기복 등 심리적 변화도 자연스럽게 나타난다.',
    options: ['O (그렇다)', 'X (아니다)'],
    answerIndex: 0,
    reward: 100,
    explanation: '사춘기는 2차 성징과 함께 정서적·사회적 성장이 일어나는 자연스러운 발달 과정입니다.'
  },
  {
    id: 'q15',
    category: '성건강',
    type: 'choice',
    question: '디지털 성범죄(불법 촬영, 유포 협박 등) 피해를 입었거나 목격했을 때 올바른 대처 방법은?',
    options: [
      '부끄러워서 혼자 숨기고 삭제해 달라고 돈을 보낸다',
      '증거를 캡처·보관하고 즉시 보호자, 선생님, 경찰(112) 또는 디지털성범죄피해자지원센터에 도움을 요청한다',
      '가해자와 직접 만나 해결하려 한다',
      '피해 사실을 SNS에 그대로 다시 공유한다'
    ],
    answerIndex: 1,
    reward: 140,
    explanation: '디지털 성범죄는 피해자의 잘못이 아니며, 증거를 확보하고 즉시 신뢰할 수 있는 어른과 전문 기관에 도움을 요청해야 합니다.'
  },
  {
    id: 'q16',
    category: '정신건강',
    type: 'choice',
    question: '스트레스를 건강하게 해소하는 방법으로 가장 적절한 것은?',
    options: [
      '밤새 게임을 하거나 폭식을 한다',
      '가벼운 운동, 심호흡, 취미 활동, 믿을 수 있는 사람과 대화하기',
      '감정을 무조건 참으며 혼자 방에 틀어박힌다',
      '주변 친구에게 화풀이를 한다'
    ],
    answerIndex: 1,
    reward: 110,
    explanation: '규칙적인 신체 활동, 이완 요법(심호흡/명상), 긍정적 대인 소통은 건강한 스트레스 관리법입니다.'
  },
  {
    id: 'q17',
    category: '정신건강',
    type: 'ox',
    question: '마음이 힘들고 우울한 감정이 오래 지속될 때 전문가나 상담실(Wee클래스, 1388 등)에 도움을 청하는 것은 부끄러운 일이 아니다.',
    options: ['O (그렇다)', 'X (아니다)'],
    answerIndex: 0,
    reward: 100,
    explanation: '마음의 병도 몸의 감기처럼 전문가의 도움을 받아 회복할 수 있으며, 도움을 청하는 것은 용기 있는 행동입니다.'
  },
  {
    id: 'q18',
    category: '정신건강',
    type: 'choice',
    question: '친구가 힘든 고민을 털어놓을 때 가장 바람직한 경청 태도는?',
    options: [
      '"별것도 아닌 일로 왜 그래?"라며 가볍게 넘긴다',
      '말을 끊고 내 경험담만 길게 이야기한다',
      '비판하지 않고 고개를 끄덕이며 친구의 감정에 공감해 준다',
      '다른 친구들에게 비밀을 퍼뜨린다'
    ],
    answerIndex: 2,
    reward: 120,
    explanation: '공감적 경청은 판단이나 비난 없이 상대의 감정을 있는 그대로 받아들이고 지지해 주는 태도입니다.'
  }
];

window.DEFAULT_SHOP_ITEMS = [
  {
    id: 'boost_5050',
    category: 'booster',
    name: '50:50 힌트권',
    icon: '🔍',
    price: 150,
    description: '4지선다 문제에서 오답 2개를 지워줍니다. (1회용)'
  },
  {
    id: 'boost_shield',
    category: 'booster',
    name: '오답 방어 실드',
    icon: '🛡️',
    price: 200,
    description: '문제를 틀려도 연속 정답(스트릭)이 끊기지 않도록 지켜줍니다. (1회용)'
  },
  {
    id: 'boost_double',
    category: 'booster',
    name: '튼튼 2배 부스터',
    icon: '⚡',
    price: 250,
    description: '다음 정답 문제에서 획득하는 튼튼이 2배가 됩니다! (1회용)'
  },
  // === 옷 (9종) ===
  { id: 'outfit_doctor', category: 'avatar', slot: 'outfit', styleKey: 'doctor', color: '#ffffff', name: '하얀 의사 가운', icon: '🥼', price: 250, description: '보건쌤처럼 멋진 하얀 의사 가운!' },
  { id: 'outfit_vest', category: 'avatar', slot: 'outfit', styleKey: 'vest', color: '#f97316', name: '주니어 구급대원복', icon: '🦺', price: 300, description: '안전을 지키는 주황색 구급대원 조끼.' },
  { id: 'outfit_hero', category: 'avatar', slot: 'outfit', styleKey: 'hero', color: '#2563eb', name: '보건 히어로 슈트', icon: '🦸', price: 500, description: '빨간 망토가 달린 멋진 히어로 슈트!' },
  { id: 'outfit_school', category: 'avatar', slot: 'outfit', styleKey: 'school', color: '#1e3a8a', name: '단정한 스쿨룩', icon: '👔', price: 200, description: '빨간 넥타이가 포인트인 깔끔한 스쿨룩.' },
  { id: 'outfit_overall_blue', category: 'avatar', slot: 'outfit', styleKey: 'overall', color: '#3b82f6', name: '데님 멜빵바지', icon: '👖', price: 200, description: '활동하기 편한 파란색 멜빵바지!' },
  { id: 'outfit_overall_pink', category: 'avatar', slot: 'outfit', styleKey: 'overall', color: '#ec4899', name: '딸기우유 멜빵바지', icon: '🩷', price: 250, description: '상큼한 핑크빛 멜빵 코디.' },
  { id: 'outfit_dress_sky', category: 'avatar', slot: 'outfit', styleKey: 'dress', color: '#38bdf8', name: '하늘빛 원피스', icon: '👗', price: 300, description: '시원한 하늘색 원피스 코디.' },
  { id: 'outfit_space', category: 'avatar', slot: 'outfit', styleKey: 'space', color: '#f8fafc', name: '튼튼 우주복', icon: '🧑‍🚀', price: 600, description: '튼튼유니버스 우주 탐험 전용 우주복!' },
  { id: 'outfit_mint', category: 'avatar', slot: 'outfit', styleKey: 'default', color: '#10b981', name: '민트 스포츠 티셔츠', icon: '👕', price: 150, description: '운동할 때 딱 좋은 민트색 티셔츠.' },

  // === 가발 (9종) ===
  { id: 'hair_bob_brown', category: 'avatar', slot: 'hair', styleKey: 'bob', color: '#4a3222', name: '초코 단발 가발', icon: '💇‍♀️', price: 150, description: '단정하고 귀여운 초코 브라운 단발.' },
  { id: 'hair_long_black', category: 'avatar', slot: 'hair', styleKey: 'long', color: '#1e293b', name: '생머리 블랙 가발', icon: '👩', price: 200, description: '차분한 긴 생머리 블랙 헤어.' },
  { id: 'hair_pink_long', category: 'avatar', slot: 'hair', styleKey: 'pink_long', color: '#f43f5e', name: '노담핑 핑크 가발', icon: '🌸', price: 350, description: '노담핑처럼 상큼한 핑크 롱 헤어!' },
  { id: 'hair_twin_gold', category: 'avatar', slot: 'hair', styleKey: 'twin', color: '#eab308', name: '금발 양갈래 가발', icon: '🎀', price: 300, description: '통통 튀는 발랄한 금발 양갈래!' },
  { id: 'hair_ponytail', category: 'avatar', slot: 'hair', styleKey: 'ponytail', color: '#5c3a21', name: '보건쌤 올림 포니테일', icon: '💁‍♀️', price: 250, description: '활동적인 포니테일 스타일.' },
  { id: 'hair_spiky_blue', category: 'avatar', slot: 'hair', styleKey: 'spiky', color: '#2563eb', name: '블루 스파이크 가발', icon: '⚡', price: 300, description: '시원하고 쿨한 파란색 숏컷!' },
  { id: 'hair_spiky_black', category: 'avatar', slot: 'hair', styleKey: 'spiky', color: '#0f172a', name: '멋쟁이 스파이크 컷', icon: '🧑', price: 200, description: '씩씩해 보이는 블랙 스파이크 헤어.' },
  { id: 'hair_wave_purple', category: 'avatar', slot: 'hair', styleKey: 'wave', color: '#8b5cf6', name: '라벤더 웨이브 가발', icon: '🍇', price: 350, description: '신비로운 보랏빛 웨이브 헤어.' },
  { id: 'hair_mint_bob', category: 'avatar', slot: 'hair', styleKey: 'bob', color: '#14b8a6', name: '민트초코 단발 가발', icon: '🌿', price: 250, description: '상쾌한 민트 컬러 단발 헤어.' },

  // === 모자 (8종) ===
  { id: 'hat_cap_blue', category: 'avatar', slot: 'hat', styleKey: 'cap', color: '#2563eb', name: '블루 야구모자', icon: '🧢', price: 150, description: '햇빛을 가려주는 시원한 파란 캡.' },
  { id: 'hat_cap_red', category: 'avatar', slot: 'hat', styleKey: 'cap', color: '#ef4444', name: '레드 스포츠 캡', icon: '🧢', price: 150, description: '에너지 넘치는 빨간 야구모자.' },
  { id: 'hat_nurse', category: 'avatar', slot: 'hat', styleKey: 'nurse', color: '#ffffff', name: '보건 요원 캡', icon: '🩺', price: 250, description: '빨간 십자 마크가 있는 보건 캡.' },
  { id: 'hat_beret', category: 'avatar', slot: 'hat', styleKey: 'beret', color: '#f43f5e', name: '화가 베레모', icon: '🎨', price: 250, description: '예술 감성이 물씬 풍기는 베레모.' },
  { id: 'hat_bunny', category: 'avatar', slot: 'hat', styleKey: 'bunny', color: '#ffffff', name: '토끼 귀 머리띠', icon: '🐰', price: 350, description: '귀여움 200% 상승 토끼 머리띠!' },
  { id: 'hat_helmet', category: 'avatar', slot: 'hat', styleKey: 'helmet', color: '#38bdf8', name: '자전거 안전 헬멧', icon: '⛑️', price: 200, description: '자전거 탈 땐 필수! 안전 헬멧.' },
  { id: 'hat_wizard', category: 'avatar', slot: 'hat', styleKey: 'wizard', color: '#6366f1', name: '마법사 뾰족 모자', icon: '🧙', price: 450, description: '건강 마법을 부리는 마법사 모자.' },
  { id: 'hat_crown', category: 'avatar', slot: 'hat', styleKey: 'crown', color: '#facc15', name: '전설의 황금 왕관', icon: '👑', price: 800, description: '우리반 퀴즈왕을 위한 황금 왕관!' },

  // === 신발 (8종) ===
  { id: 'shoes_white', category: 'avatar', slot: 'shoes', styleKey: 'default', color: '#ffffff', stroke: '#64748b', name: '새하얀 운동화', icon: '👟', price: 100, description: '어디에나 잘 어울리는 기본 흰 운동화.' },
  { id: 'shoes_blue', category: 'avatar', slot: 'shoes', styleKey: 'default', color: '#2563eb', stroke: '#1e3a8a', name: '블루 스니커즈', icon: '👟', price: 150, description: '튼튼유니버스 시그니처 파란 운동화.' },
  { id: 'shoes_pink', category: 'avatar', slot: 'shoes', styleKey: 'default', color: '#f472b6', stroke: '#db2777', name: '핑크 리본 슈즈', icon: '🩰', price: 180, description: '사랑스러운 핑크빛 단화.' },
  { id: 'shoes_red_boots', category: 'avatar', slot: 'shoes', styleKey: 'boots', color: '#ef4444', stroke: '#991b1b', name: '히어로 레드 부츠', icon: '🥾', price: 250, description: '히어로 슈트와 찰떡인 빨간 부츠!' },
  { id: 'shoes_yellow_boots', category: 'avatar', slot: 'shoes', styleKey: 'boots', color: '#facc15', stroke: '#a16207', name: '노랑 장화', icon: '👢', price: 200, description: '비 오는 날에도 뽀송뽀송 노랑 장화.' },
  { id: 'shoes_gold_boots', category: 'avatar', slot: 'shoes', styleKey: 'boots', color: '#fbbf24', stroke: '#b45309', name: '황금 챔피언 부츠', icon: '🏆', price: 450, description: '반짝반짝 빛나는 황금 부츠!' },
  { id: 'shoes_roller_blue', category: 'avatar', slot: 'shoes', styleKey: 'roller', color: '#0ea5e9', stroke: '#0369a1', name: '블루 롤러스케이트', icon: '🛼', price: 350, description: '씽씽 달리는 스카이 블루 롤러.' },
  { id: 'shoes_roller_pink', category: 'avatar', slot: 'shoes', styleKey: 'roller', color: '#ec4899', stroke: '#9d174d', name: '핑크 롤러스케이트', icon: '🛼', price: 350, description: '반짝이는 핑크 롤러스케이트.' },

  // === 가방 (8종) ===
  { id: 'bag_medkit', category: 'avatar', slot: 'bag', styleKey: 'medkit', color: '#ffffff', name: '응급 구급가방', icon: '🧰', price: 250, description: '반창고와 약이 들어있는 든든한 구급가방.' },
  { id: 'bag_backpack_blue', category: 'avatar', slot: 'bag', styleKey: 'backpack', color: '#2563eb', name: '블루 책가방', icon: '🎒', price: 150, description: '학교 갈 때 메는 튼튼한 파란 백팩.' },
  { id: 'bag_backpack_yellow', category: 'avatar', slot: 'bag', styleKey: 'backpack', color: '#facc15', name: '병아리 노랑 백팩', icon: '🎒', price: 180, description: '귀여운 노란색 어린이 책가방.' },
  { id: 'bag_backpack_pink', category: 'avatar', slot: 'bag', styleKey: 'backpack', color: '#f472b6', name: '핑크 하트 백팩', icon: '🎒', price: 180, description: '화사한 핑크빛 책가방.' },
  { id: 'bag_crossbag', category: 'avatar', slot: 'bag', styleKey: 'crossbag', color: '#f59e0b', name: '탐험가 크로스백', icon: '👜', price: 220, description: '가볍게 메고 다니기 좋은 크로스백.' },
  { id: 'bag_tote', category: 'avatar', slot: 'bag', styleKey: 'tote', color: '#10b981', name: '친환경 에코백', icon: '🛍️', price: 150, description: '지구를 지키는 초록 에코백!' },
  { id: 'bag_wings', category: 'avatar', slot: 'bag', styleKey: 'wings', color: '#ffffff', name: '하얀 천사 날개', icon: '👼', price: 550, description: '등 뒤에 달리는 순백의 천사 날개!' },
  { id: 'bag_jetpack', category: 'avatar', slot: 'bag', styleKey: 'jetpack', color: '#64748b', name: '우주 로켓 제트팩', icon: '🚀', price: 650, description: '우주로 날아갈 수 있는 로켓 추진기!' },

  // === 악세사리 (8종) ===
  { id: 'acc_glasses_blue', category: 'avatar', slot: 'acc', styleKey: 'glasses', color: '#2563eb', name: '동글이 블루 안경', icon: '👓', price: 120, description: '똑똑해 보이는 동그란 파란 안경.' },
  { id: 'acc_glasses_orange', category: 'avatar', slot: 'acc', styleKey: 'glasses', color: '#ea580c', name: '보건쌤 주황 안경', icon: '🤓', price: 200, description: '우리 보건쌤의 시그니처 주황 안경!' },
  { id: 'acc_sunglasses', category: 'avatar', slot: 'acc', styleKey: 'sunglasses', color: '#0f172a', name: '멋쟁이 선글라스', icon: '🕶️', price: 250, description: '자외선을 차단하는 쿨한 선글라스.' },
  { id: 'acc_stethoscope', category: 'avatar', slot: 'acc', styleKey: 'stethoscope', color: '#334155', name: '반짝 청진기', icon: '🩺', price: 300, description: '목에 거는 진짜 같은 청진기!' },
  { id: 'acc_mask', category: 'avatar', slot: 'acc', styleKey: 'mask', color: '#38bdf8', name: 'KF94 보건 마스크', icon: '😷', price: 100, description: '감염병 예방의 기본, 깨끗한 마스크.' },
  { id: 'acc_bowtie', category: 'avatar', slot: 'acc', styleKey: 'bowtie', color: '#ef4444', name: '레드 나비넥타이', icon: '🎀', price: 150, description: '깔끔한 포인트 레드 나비넥타이.' },
  { id: 'acc_star', category: 'avatar', slot: 'acc', styleKey: 'star', color: '#facc15', name: '황금 별 배지', icon: '⭐', price: 200, description: '가슴에 다는 반짝이는 별 브로치.' },
  { id: 'acc_wand', category: 'avatar', slot: 'acc', styleKey: 'wand', color: '#facc15', name: '별빛 마법 지팡이', icon: '🪄', price: 450, description: '손에 쥐는 반짝반짝 마법 지팡이!' }
];

window.DEFAULT_COUPONS = [
  {
    id: 'cp_tenten',
    name: '텐텐 교환권',
    icon: '🍬',
    price: 100,
    description: '선생님이 준비한 맛있는 텐텐과 교환할 수 있는 쿠폰'
  }
];
