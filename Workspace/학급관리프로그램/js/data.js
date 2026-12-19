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
  {
    id: 'avatar_coat',
    category: 'avatar',
    name: '하얀 의사 가운',
    icon: '🥼',
    price: 400,
    description: '프로필 아바타를 의사 가운으로 꾸밀 수 있습니다.'
  },
  {
    id: 'avatar_kit',
    category: 'avatar',
    name: '황금 구급가방',
    icon: '🧰',
    price: 600,
    description: '프로필 아바타에 황금 구급가방 배지를 장착합니다.'
  },
  {
    id: 'avatar_hero',
    category: 'avatar',
    name: '보건 히어로 망토',
    icon: '🦸',
    price: 1000,
    description: '진정한 보건 히어로의 상징! 특별 아바타 아이콘을 해금합니다.'
  }
];

window.DEFAULT_COUPONS = [
  {
    id: 'cp_seat',
    name: '원하는 자리 1일 선택권',
    icon: '💺',
    price: 800,
    description: '보건실/수업 시간 원하는 자리에 앉을 수 있는 쿠폰'
  },
  {
    id: 'cp_time',
    name: '자유시간 5분 쿠폰',
    icon: '⏰',
    price: 1200,
    description: '수업 마무리 시간 5분 자유시간 또는 보드게임권'
  },
  {
    id: 'cp_snack',
    name: '튼튼 건강 간식 교환권',
    icon: '🍎',
    price: 1500,
    description: '선생님이 준비한 건강한 간식과 교환할 수 있는 쿠폰'
  }
];
