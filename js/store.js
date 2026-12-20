// localStorage + Supabase 실시간 동기화 및 교사 인증 상태 관리

(function () {
  const STORAGE_KEY = 'teunteun_hero_state_v1';
  const CHANNEL_NAME = 'teunteun_hero_sync';

  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
  const listeners = new Set();

  // Supabase 초기화
  const cfg = window.SUPABASE_CONFIG || {};
  const hasCloudConfig = Boolean(cfg.url && cfg.anonKey && window.supabase);
  const sb = hasCloudConfig ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;

  let currentTeacherUser = null;
  let localTeacherUnlocked = false;
  let cloudReady = false;

  function createInitialState() {
    return {
      session: {
        pin: '2026',
        className: '우리반 보건교실',
        feverMode: false,
        gameMode: 'live', // 'live' | 'practice'
        activeCategory: '전체',
        teacherPin: 'teacher1234',
        season: 1
      },
      levels: JSON.parse(JSON.stringify(window.DEFAULT_LEVELS)),
      questions: JSON.parse(JSON.stringify(window.DEFAULT_QUESTIONS)),
      shopItems: JSON.parse(JSON.stringify(window.DEFAULT_SHOP_ITEMS)),
      coupons: JSON.parse(JSON.stringify(window.DEFAULT_COUPONS)),
      students: hasCloudConfig ? {} : {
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
      questionStats: {}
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
      if (parsed && parsed.session) {
        if (!parsed.session.activeCategory) parsed.session.activeCategory = '전체';
        if (!parsed.session.teacherPin) parsed.session.teacherPin = 'teacher1234';
      }
      const hasSlots = Array.isArray(parsed.shopItems) && parsed.shopItems.some((i) => i.category === 'avatar' && i.slot);
      if (parsed && (!Array.isArray(parsed.shopItems) || parsed.shopItems.length <= 6 || !hasSlots)) {
        parsed.shopItems = JSON.parse(JSON.stringify(window.DEFAULT_SHOP_ITEMS));
      }
      if (parsed && parsed.students) {
        Object.values(parsed.students).forEach((s) => {
          if (!s.equippedParts) {
            s.equippedParts = { hair: null, hat: null, outfit: null, shoes: null, bag: null, acc: null };
          }
        });
      }
      if (parsed && Array.isArray(parsed.coupons)) {
        const hasOldDefault = parsed.coupons.some((c) => c.id === 'cp_seat' || c.id === 'cp_time' || c.id === 'cp_snack');
        if (hasOldDefault) {
          parsed.coupons = JSON.parse(JSON.stringify(window.DEFAULT_COUPONS));
        }
      }
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  let state = loadState();

  function saveLocal(broadcast = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (broadcast && channel) {
        channel.postMessage({ type: 'STATE_UPDATED', ts: Date.now() });
      }
    } catch (e) {
      console.error('Failed to save local state:', e);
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

  // === Supabase 변환 및 동기화 헬퍼 ===
  function mapStudentFromDb(row) {
    let equippedParts = { hair: null, hat: null, outfit: null, shoes: null, bag: null, acc: null };
    let equippedAvatar = row.equipped_avatar || '🧑';
    if (typeof row.equipped_avatar === 'string' && row.equipped_avatar.startsWith('{')) {
      try {
        const parsed = JSON.parse(row.equipped_avatar);
        equippedParts = { ...equippedParts, ...parsed };
        equippedAvatar = '🧑';
      } catch (e) {}
    }
    return {
      id: row.id,
      studentNo: row.student_no,
      name: row.name,
      teunteun: row.teunteun || 0,
      totalEarned: row.total_earned || 0,
      level: row.level || 1,
      streak: row.streak || 0,
      maxStreak: row.max_streak || 0,
      correctCount: row.correct_count || 0,
      totalAnswered: row.total_answered || 0,
      categoryStats: row.category_stats || {},
      wrongQuestionIds: row.wrong_question_ids || [],
      inventory: row.inventory || { boost_5050: 0, boost_shield: 0, boost_double: 0 },
      ownedAvatars: row.owned_avatars || [],
      equippedAvatar,
      equippedParts,
      couponRequests: row.coupon_requests || [],
      bestLevelRecord: row.best_level_record || 1
    };
  }

  function mapStudentToDb(s) {
    const partsJson = JSON.stringify(s.equippedParts || { hair: null, hat: null, outfit: null, shoes: null, bag: null, acc: null });
    return {
      id: s.id,
      student_no: s.studentNo,
      name: s.name,
      teunteun: s.teunteun,
      total_earned: s.totalEarned,
      level: s.level,
      streak: s.streak,
      max_streak: s.maxStreak,
      correct_count: s.correctCount,
      total_answered: s.totalAnswered,
      category_stats: s.categoryStats,
      wrong_question_ids: s.wrongQuestionIds,
      inventory: s.inventory,
      owned_avatars: s.ownedAvatars,
      equipped_avatar: partsJson,
      coupon_requests: s.couponRequests,
      best_level_record: s.bestLevelRecord || 1,
      updated_at: new Date().toISOString()
    };
  }

  async function syncClassConfigToCloud() {
    if (!sb) return;
    const payload = {
      id: 'default',
      pin: state.session.pin,
      class_name: state.session.className,
      fever_mode: state.session.feverMode,
      game_mode: state.session.gameMode,
      active_category: state.session.activeCategory || '전체',
      season: state.session.season,
      levels: state.levels,
      questions: state.questions,
      shop_items: state.shopItems,
      coupons: state.coupons,
      updated_at: new Date().toISOString()
    };
    const { error } = await sb.from('class_config').upsert(payload);
    if (error) console.error('Supabase class_config sync error:', error);
  }

  async function syncStudentToCloud(studentId) {
    if (!sb) return;
    const s = state.students[studentId];
    if (!s) return;
    const { error } = await sb.from('students').upsert(mapStudentToDb(s));
    if (error) console.error('Supabase student sync error:', error);
  }

  async function syncQuestionStatToCloud(qId) {
    if (!sb) return;
    const st = state.questionStats[qId];
    if (!st) return;
    const { error } = await sb.from('question_stats').upsert({
      question_id: qId,
      attempts: st.attempts,
      correct: st.correct
    });
    if (error) console.error('Supabase question_stats sync error:', error);
  }

  async function initCloud() {
    if (!sb) return;
    try {
      const { data: authData } = await sb.auth.getSession();
      currentTeacherUser = authData?.session?.user || null;

      sb.auth.onAuthStateChange((_event, session) => {
        currentTeacherUser = session?.user || null;
        if (currentTeacherUser) {
          // 교사가 처음 로그인했을 때 class_config가 비어 있으면 초기값 업로드
          ensureCloudConfigSeeded();
        }
        notify();
      });

      await fetchAllCloudData();
      subscribeRealtime();
      cloudReady = true;
      notify();
    } catch (e) {
      console.error('Supabase init error:', e);
    }
  }

  async function ensureCloudConfigSeeded() {
    if (!sb || !currentTeacherUser) return;
    const { data } = await sb.from('class_config').select('id').eq('id', 'default').maybeSingle();
    if (!data) {
      await syncClassConfigToCloud();
    }
  }

  async function fetchAllCloudData() {
    if (!sb) return;
    const [cfgRes, stuRes, statRes] = await Promise.all([
      sb.from('class_config').select('*').eq('id', 'default').maybeSingle(),
      sb.from('students').select('*'),
      sb.from('question_stats').select('*')
    ]);

    if (cfgRes.data) {
      const c = cfgRes.data;
      state.session = {
        ...state.session,
        pin: c.pin,
        className: c.class_name,
        feverMode: c.fever_mode,
        gameMode: c.game_mode,
        activeCategory: c.active_category || '전체',
        season: c.season
      };
      if (Array.isArray(c.levels) && c.levels.length > 0) state.levels = c.levels;
      if (Array.isArray(c.questions) && c.questions.length > 0) state.questions = c.questions;
      if (Array.isArray(c.shop_items) && c.shop_items.length > 0) state.shopItems = c.shop_items;
      if (Array.isArray(c.coupons) && c.coupons.length > 0) state.coupons = c.coupons;
    }

    if (Array.isArray(stuRes.data)) {
      const map = {};
      stuRes.data.forEach((row) => {
        map[row.id] = mapStudentFromDb(row);
      });
      state.students = map;
    }

    if (Array.isArray(statRes.data)) {
      const qMap = {};
      statRes.data.forEach((row) => {
        qMap[row.question_id] = { attempts: row.attempts, correct: row.correct };
      });
      state.questionStats = qMap;
    }

    saveLocal(false);
  }

  function subscribeRealtime() {
    if (!sb) return;
    sb.channel('teunteun-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'class_config' }, (payload) => {
        const c = payload.new;
        if (!c) return;
        state.session = {
          ...state.session,
          pin: c.pin,
          className: c.class_name,
          feverMode: c.fever_mode,
          gameMode: c.game_mode,
          activeCategory: c.active_category || '전체',
          season: c.season
        };
        if (Array.isArray(c.levels) && c.levels.length > 0) state.levels = c.levels;
        if (Array.isArray(c.questions) && c.questions.length > 0) state.questions = c.questions;
        if (Array.isArray(c.shop_items) && c.shop_items.length > 0) state.shopItems = c.shop_items;
        if (Array.isArray(c.coupons) && c.coupons.length > 0) state.coupons = c.coupons;
        saveLocal(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, (payload) => {
        if (payload.eventType === 'DELETE' && payload.old) {
          delete state.students[payload.old.id];
        } else if (payload.new) {
          state.students[payload.new.id] = mapStudentFromDb(payload.new);
        }
        saveLocal(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'question_stats' }, (payload) => {
        if (payload.eventType === 'DELETE' && payload.old) {
          delete state.questionStats[payload.old.question_id];
        } else if (payload.new) {
          state.questionStats[payload.new.question_id] = {
            attempts: payload.new.attempts,
            correct: payload.new.correct
          };
        }
        saveLocal(false);
      })
      .subscribe();
  }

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
    isCloudEnabled: () => Boolean(sb),
    isCloudReady: () => cloudReady,
    getTeacherUser: () => currentTeacherUser,
    isTeacherAuthenticated: () => (sb ? Boolean(currentTeacherUser) : localTeacherUnlocked),

    // 교사 인증
    signInTeacher: async (email, password) => {
      if (sb) {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          return { ok: false, error: '이메일 또는 비밀번호가 올바르지 않습니다.' };
        }
        currentTeacherUser = data.user;
        await ensureCloudConfigSeeded();
        await fetchAllCloudData();
        return { ok: true };
      }
      const expected = state.session.teacherPin || 'teacher1234';
      if (password !== expected) {
        return { ok: false, error: '교사 비밀번호가 올바르지 않습니다.' };
      }
      localTeacherUnlocked = true;
      return { ok: true };
    },

    signOutTeacher: async () => {
      if (sb) {
        await sb.auth.signOut();
        currentTeacherUser = null;
      }
      localTeacherUnlocked = false;
      notify();
    },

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
          equippedAvatar: '🧑',
          equippedParts: { hair: null, hat: null, outfit: null, shoes: null, bag: null, acc: null },
          couponRequests: [],
          bestLevelRecord: 1
        };
        saveLocal();
        syncStudentToCloud(id);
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
        const levelPassiveBonus = 1 + (student.level - 1) * 0.05;

        earned = Math.round(base * streakMult * feverMult * doubleMult * levelPassiveBonus);
        student.teunteun += earned;
        student.totalEarned += earned;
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

      saveLocal();
      syncStudentToCloud(studentId);
      syncQuestionStatToCloud(q.id);
      return { earned, shieldUsed, streak: student.streak };
    },

    consumeHint: (studentId) => {
      const student = state.students[studentId];
      if (!student || (student.inventory.boost_5050 || 0) <= 0) return false;
      student.inventory.boost_5050 -= 1;
      saveLocal();
      syncStudentToCloud(studentId);
      return true;
    },

    recordReviewAnswer: (studentId, questionId, isCorrect) => {
      const student = state.students[studentId];
      if (!student) return { earned: 0 };
      let earned = 0;
      if (isCorrect) {
        earned = 40;
        student.teunteun += earned;
        student.totalEarned += earned;
        student.wrongQuestionIds = student.wrongQuestionIds.filter((id) => id !== questionId);
        saveLocal();
        syncStudentToCloud(studentId);
      }
      return { earned };
    },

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
      saveLocal();
      syncStudentToCloud(studentId);
      return { ok: true, newLevel: student.level, levelInfo: nextInfo };
    },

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
        if (!student.equippedParts) {
          student.equippedParts = { hair: null, hat: null, outfit: null, shoes: null, bag: null, acc: null };
        }
        if (item.slot) {
          student.equippedParts[item.slot] = item.id;
        }
        student.equippedAvatar = item.icon;
      }
      saveLocal();
      syncStudentToCloud(studentId);
      return { ok: true, item };
    },

    equipAvatarPart: (studentId, itemId) => {
      const student = state.students[studentId];
      const item = state.shopItems.find((i) => i.id === itemId);
      if (!student || !item || !item.slot) return;
      if (!student.equippedParts) {
        student.equippedParts = { hair: null, hat: null, outfit: null, shoes: null, bag: null, acc: null };
      }
      student.equippedParts[item.slot] = item.id;
      student.equippedAvatar = item.icon;
      saveLocal();
      syncStudentToCloud(studentId);
    },

    unequipAvatarPart: (studentId, slot) => {
      const student = state.students[studentId];
      if (!student || !student.equippedParts) return;
      student.equippedParts[slot] = null;
      saveLocal();
      syncStudentToCloud(studentId);
    },

    equipAvatar: (studentId, icon) => {
      const student = state.students[studentId];
      if (!student) return;
      student.equippedAvatar = icon;
      saveLocal();
      syncStudentToCloud(studentId);
    },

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
        status: 'pending',
        requestedAt: new Date().toLocaleString('ko-KR')
      });
      saveLocal();
      syncStudentToCloud(studentId);
      return { ok: true, coupon };
    },

    // === 교사용 기능 ===
    updateSession: (patch) => {
      state.session = { ...state.session, ...patch };
      saveLocal();
      syncClassConfigToCloud();
    },

    adjustTeunteun: (studentId, amount) => {
      const student = state.students[studentId];
      if (!student) return;
      student.teunteun = Math.max(0, student.teunteun + amount);
      if (amount > 0) student.totalEarned += amount;
      saveLocal();
      syncStudentToCloud(studentId);
    },

    adjustAllTeunteun: (amount) => {
      Object.values(state.students).forEach((s) => {
        s.teunteun = Math.max(0, s.teunteun + amount);
        if (amount > 0) s.totalEarned += amount;
        syncStudentToCloud(s.id);
      });
      saveLocal();
    },

    approveCoupon: (studentId, reqId) => {
      const student = state.students[studentId];
      if (!student) return;
      const req = student.couponRequests.find((r) => r.reqId === reqId);
      if (req) {
        req.status = 'approved';
        saveLocal();
        syncStudentToCloud(studentId);
      }
    },

    addQuestion: (q) => {
      const newQ = {
        ...q,
        id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 1000)
      };
      state.questions.unshift(newQ);
      saveLocal();
      syncClassConfigToCloud();
      return newQ;
    },

    addQuestionsBulk: (list) => {
      const baseTs = Date.now();
      const created = list.map((q, idx) => ({
        ...q,
        id: `q_${baseTs}_${idx}_${Math.floor(Math.random() * 1000)}`
      }));
      state.questions = [...created, ...state.questions];
      saveLocal();
      syncClassConfigToCloud();
      return created.length;
    },

    deleteQuestion: (qId) => {
      state.questions = state.questions.filter((q) => q.id !== qId);
      saveLocal();
      syncClassConfigToCloud();
    },

    addCoupon: (coupon) => {
      state.coupons.push({
        ...coupon,
        id: 'cp_' + Date.now()
      });
      saveLocal();
      syncClassConfigToCloud();
    },

    deleteCoupon: (couponId) => {
      state.coupons = state.coupons.filter((c) => c.id !== couponId);
      saveLocal();
      syncClassConfigToCloud();
    },

    updateLevels: (newLevels) => {
      state.levels = newLevels;
      saveLocal();
      syncClassConfigToCloud();
    },

    resetSeason: async (keepBestRecord = true) => {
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
        syncStudentToCloud(s.id);
      });
      state.questionStats = {};
      saveLocal();
      syncClassConfigToCloud();
      if (sb) {
        await sb.from('question_stats').delete().neq('question_id', '');
      }
    },

    resetAllDemoData: () => {
      state = createInitialState();
      saveLocal();
      syncClassConfigToCloud();
    }
  };

  initCloud();
})();
