// localStorage 기반 상태 관리 및 BroadcastChannel 실시간 탭 동기화

(function () {
  const STORAGE_KEY = 'teunteun_hero_state_v1';
  const CHANNEL_NAME = 'teunteun_hero_sync';

  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
  const listeners = new Set();

  function createInitialState() {
    return {
      session: {
        pin: '2026',
        className: '우리반 보건교실',
        feverMode: false,
        gameMode: 'live', // 'live' | 'practice'
        activeCategory: '전체',
        season: 1
      },
      levels: JSON.parse(JSON.stringify(window.DEFAULT_LEVELS)),
      questions: JSON.parse(JSON.stringify(window.DEFAULT_QUESTIONS)),
      shopItems: JSON.parse(JSON.stringify(window.DEFAULT_SHOP_ITEMS)),
      coupons: JSON.parse(JSON.stringify(window.DEFAULT_COUPONS)),
      students: {
        // 데모용 샘플 학생 2명
        '101_김튼튼': {
          id: '101_김튼튼',
          studentNo: '101',
          name: '김튼튼',
          teunteun: 450,
          totalEarned: 750,
          level: 2,
          streak: 2,
          maxStreak: 4,
          correctCount: 6,
          totalAnswered: 7,
          categoryStats: {
            '일상생활과 건강': { correct: 3, total: 3 },
            '응급처치': { correct: 2, total: 3 },
            '질병 예방': { correct: 1, total: 1 }
          },
          wrongQuestionIds: ['q8'],
          inventory: { boost_5050: 1, boost_shield: 0, boost_double: 0 },
          ownedAvatars: [],
          equippedAvatar: '🧑‍⚕️',
          couponRequests: [],
          bestLevelRecord: 2
        },
        '102_이건강': {
          id: '102_이건강',
          studentNo: '102',
          name: '이건강',
          teunteun: 220,
          totalEarned: 220,
          level: 1,
          streak: 0,
          maxStreak: 2,
          correctCount: 2,
          totalAnswered: 3,
          categoryStats: {
            '질병 예방': { correct: 2, total: 3 }
          },
          wrongQuestionIds: ['q4'],
          inventory: { boost_5050: 0, boost_shield: 1, boost_double: 0 },
          ownedAvatars: [],
          equippedAvatar: '🐣',
          couponRequests: [],
          bestLevelRecord: 1
        }
      },
      questionStats: {
        // qId: { attempts, correct }
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = createInitialState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
        return init;
      }
      const parsed = JSON.parse(raw);
      if (parsed && parsed.session && !parsed.session.activeCategory) {
        parsed.session.activeCategory = '전체';
      }
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  let state = loadState();

  function saveState(broadcast = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (broadcast && channel) {
        channel.postMessage({ type: 'STATE_UPDATED', ts: Date.now() });
      }
    } catch (e) {
      console.error('Failed to save state:', e);
    }
    notify();
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (e) {
        console.error(e);
      }
    });
  }

  if (channel) {
    channel.onmessage = (ev) => {
      if (ev.data && ev.data.type === 'STATE_UPDATED') {
        state = loadState();
        notify();
      }
    };
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = loadState();
      notify();
    }
  });

  function getLevelInfo(levelNum) {
    const found = state.levels.find((l) => l.level === levelNum);
    return found || state.levels[state.levels.length - 1];
  }

  function getStreakMultiplier(streak) {
    if (streak >= 5) return 2.0;
    if (streak >= 3) return 1.5;
    if (streak >= 2) return 1.2;
    return 1.0;
  }

  window.Store = {
    getState: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getLevelInfo,
    getStreakMultiplier,

    // 학생 로그인 / 자동 등록
    loginStudent: (pin, studentNo, name) => {
      const cleanPin = String(pin || '').trim();
      const cleanNo = String(studentNo || '').trim();
      const cleanName = String(name || '').trim();
      if (cleanPin !== state.session.pin) {
        return { ok: false, error: '방 코드(PIN)가 올바르지 않습니다.' };
      }
      if (!cleanNo || !cleanName) {
        return { ok: false, error: '학번(번호)과 이름을 모두 입력해 주세요.' };
      }
      const id = `${cleanNo}_${cleanName}`;
      if (!state.students[id]) {
        state.students[id] = {
          id,
          studentNo: cleanNo,
          name: cleanName,
          teunteun: 0,
          totalEarned: 0,
          level: 1,
          streak: 0,
          maxStreak: 0,
          correctCount: 0,
          totalAnswered: 0,
          categoryStats: {},
          wrongQuestionIds: [],
          inventory: { boost_5050: 0, boost_shield: 0, boost_double: 0 },
          ownedAvatars: [],
          equippedAvatar: '🌱',
          couponRequests: [],
          bestLevelRecord: 1
        };
        saveState();
      }
      return { ok: true, studentId: id };
    },

    // 퀴즈 정답/오답 처리
    recordAnswer: (studentId, questionId, isCorrect, options = {}) => {
      const student = state.students[studentId];
      const q = state.questions.find((item) => item.id === questionId);
      if (!student || !q) return { earned: 0 };

      student.totalAnswered += 1;
      if (!student.categoryStats[q.category]) {
        student.categoryStats[q.category] = { correct: 0, total: 0 };
      }
      student.categoryStats[q.category].total += 1;

      if (!state.questionStats[q.id]) {
        state.questionStats[q.id] = { attempts: 0, correct: 0 };
      }
      state.questionStats[q.id].attempts += 1;

      let earned = 0;
      let shieldUsed = false;

      if (isCorrect) {
        student.correctCount += 1;
        student.categoryStats[q.category].correct += 1;
        state.questionStats[q.id].correct += 1;
        student.streak += 1;
        if (student.streak > student.maxStreak) {
          student.maxStreak = student.streak;
        }

        const base = Number(q.reward) || 100;
        const streakMult = getStreakMultiplier(student.streak);
        const feverMult = state.session.feverMode ? 2 : 1;
        const doubleMult = options.useDouble ? 2 : 1;
        const levelPassiveBonus = 1 + (student.level - 1) * 0.05; // 레벨당 +5% 보너스

        earned = Math.round(base * streakMult * feverMult * doubleMult * levelPassiveBonus);
        student.teunteun += earned;
        student.totalEarned += earned;

        // 오답 노트에 있던 문제면 유지하되 복습은 별도 처리
      } else {
        if (options.useShield && student.inventory.boost_shield > 0) {
          student.inventory.boost_shield -= 1;
          shieldUsed = true;
        } else {
          student.streak = 0;
        }
        if (!student.wrongQuestionIds.includes(q.id)) {
          student.wrongQuestionIds.push(q.id);
        }
      }

      if (options.useDouble && student.inventory.boost_double > 0) {
        student.inventory.boost_double -= 1;
      }

      saveState();
      return { earned, shieldUsed, streak: student.streak };
    },

    // 50:50 힌트 소모
    consumeHint: (studentId) => {
      const student = state.students[studentId];
      if (!student || (student.inventory.boost_5050 || 0) <= 0) return false;
      student.inventory.boost_5050 -= 1;
      saveState();
      return true;
    },

    // 오답 노트 복습 정답 처리
    recordReviewAnswer: (studentId, questionId, isCorrect) => {
      const student = state.students[studentId];
      if (!student) return { earned: 0 };
      let earned = 0;
      if (isCorrect) {
        earned = 40;
        student.teunteun += earned;
        student.totalEarned += earned;
        student.wrongQuestionIds = student.wrongQuestionIds.filter((id) => id !== questionId);
        saveState();
      }
      return { earned };
    },

    // 레벨업 (튼튼 소모 -> Lv 상승)
    levelUpStudent: (studentId) => {
      const student = state.students[studentId];
      if (!student) return { ok: false, error: '학생 정보를 찾을 수 없습니다.' };
      const curInfo = getLevelInfo(student.level);
      if (!curInfo || curInfo.costToNext <= 0) {
        return { ok: false, error: '이미 최고 레벨에 도달했습니다!' };
      }
      if (student.teunteun < curInfo.costToNext) {
        return { ok: false, error: `튼튼이 부족합니다. (필요: ${curInfo.costToNext} 튼튼)` };
      }
      student.teunteun -= curInfo.costToNext;
      student.level += 1;
      if (student.level > (student.bestLevelRecord || 1)) {
        student.bestLevelRecord = student.level;
      }
      const nextInfo = getLevelInfo(student.level);
      saveState();
      return { ok: true, newLevel: student.level, levelInfo: nextInfo };
    },

    // 상점 아이템 구매
    buyShopItem: (studentId, itemId) => {
      const student = state.students[studentId];
      const item = state.shopItems.find((i) => i.id === itemId);
      if (!student || !item) return { ok: false, error: '상품을 찾을 수 없습니다.' };
      if (student.teunteun < item.price) {
        return { ok: false, error: '보유 튼튼이 부족합니다.' };
      }
      if (item.category === 'avatar' && student.ownedAvatars.includes(item.id)) {
        return { ok: false, error: '이미 보유한 아바타입니다.' };
      }
      student.teunteun -= item.price;
      if (item.category === 'booster') {
        student.inventory[item.id] = (student.inventory[item.id] || 0) + 1;
      } else if (item.category === 'avatar') {
        student.ownedAvatars.push(item.id);
        student.equippedAvatar = item.icon;
      }
      saveState();
      return { ok: true, item };
    },

    equipAvatar: (studentId, icon) => {
      const student = state.students[studentId];
      if (!student) return;
      student.equippedAvatar = icon;
      saveState();
    },

    // 학급 쿠폰 교환 신청
    requestCoupon: (studentId, couponId) => {
      const student = state.students[studentId];
      const coupon = state.coupons.find((c) => c.id === couponId);
      if (!student || !coupon) return { ok: false, error: '쿠폰을 찾을 수 없습니다.' };
      if (student.teunteun < coupon.price) {
        return { ok: false, error: '보유 튼튼이 부족합니다.' };
      }
      student.teunteun -= coupon.price;
      student.couponRequests.unshift({
        reqId: 'cr_' + Date.now(),
        couponId: coupon.id,
        name: coupon.name,
        icon: coupon.icon,
        status: 'pending', // 'pending' | 'approved'
        requestedAt: new Date().toLocaleString('ko-KR')
      });
      saveState();
      return { ok: true, coupon };
    },

    // === 교사용 기능 ===
    updateSession: (patch) => {
      state.session = { ...state.session, ...patch };
      saveState();
    },

    adjustTeunteun: (studentId, amount) => {
      const student = state.students[studentId];
      if (!student) return;
      student.teunteun = Math.max(0, student.teunteun + amount);
      if (amount > 0) student.totalEarned += amount;
      saveState();
    },

    adjustAllTeunteun: (amount) => {
      Object.values(state.students).forEach((s) => {
        s.teunteun = Math.max(0, s.teunteun + amount);
        if (amount > 0) s.totalEarned += amount;
      });
      saveState();
    },

    approveCoupon: (studentId, reqId) => {
      const student = state.students[studentId];
      if (!student) return;
      const req = student.couponRequests.find((r) => r.reqId === reqId);
      if (req) {
        req.status = 'approved';
        saveState();
      }
    },

    addQuestion: (q) => {
      const newQ = {
        ...q,
        id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 1000)
      };
      state.questions.unshift(newQ);
      saveState();
      return newQ;
    },

    addQuestionsBulk: (list) => {
      const baseTs = Date.now();
      const created = list.map((q, idx) => ({
        ...q,
        id: `q_${baseTs}_${idx}_${Math.floor(Math.random() * 1000)}`
      }));
      state.questions = [...created, ...state.questions];
      saveState();
      return created.length;
    },

    deleteQuestion: (qId) => {
      state.questions = state.questions.filter((q) => q.id !== qId);
      saveState();
    },

    addCoupon: (coupon) => {
      state.coupons.push({
        ...coupon,
        id: 'cp_' + Date.now()
      });
      saveState();
    },

    deleteCoupon: (couponId) => {
      state.coupons = state.coupons.filter((c) => c.id !== couponId);
      saveState();
    },

    updateLevels: (newLevels) => {
      state.levels = newLevels;
      saveState();
    },

    resetSeason: (keepBestRecord = true) => {
      state.session.season += 1;
      Object.values(state.students).forEach((s) => {
        if (keepBestRecord) {
          s.bestLevelRecord = Math.max(s.bestLevelRecord || 1, s.level);
        } else {
          s.bestLevelRecord = 1;
        }
        s.teunteun = 0;
        s.totalEarned = 0;
        s.level = 1;
        s.streak = 0;
        s.correctCount = 0;
        s.totalAnswered = 0;
        s.categoryStats = {};
        s.wrongQuestionIds = [];
        s.couponRequests = [];
      });
      state.questionStats = {};
      saveState();
    },

    resetAllDemoData: () => {
      state = createInitialState();
      saveState();
    }
  };
})();
