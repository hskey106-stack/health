// 학생용 화면: 보건 퀴즈 게임, 레벨업, 튼튼샵, 오답 노트, 학급 랭킹

(function () {
  let activeTab = 'play'; // 'play' | 'level' | 'shop' | 'review' | 'rank'
  let activeShopSlot = 'all';
  let quizSession = null; // { questions, index, answered, selectedIdx, eliminatedIndices, useDouble, useShield, sessionEarned, sessionCorrect, feedback }
  let selectedCategory = '전체';
  let reviewState = {}; // qId -> { selectedIdx, result }

  function renderHud(student, state) {
    const lvInfo = window.Store.getLevelInfo(student.level);
    const mult = window.Store.getStreakMultiplier(student.streak);
    return `
      <div class="brand">
        <img src="assets/teacher-badge.jpg" alt="튼튼유니버스" class="brand-avatar" />
        <span>튼튼유니버스</span>
        <span class="brand-badge">${student.studentNo} ${student.name}</span>
      </div>
      <div class="hud-group">
        ${state.session.feverMode ? '<span class="hud-pill fever">🔥 피버 타임 튼튼 2배!</span>' : ''}
        <span class="hud-pill level">Lv.${student.level} ${lvInfo.title}</span>
        <span class="hud-pill teunteun">💰 ${student.teunteun.toLocaleString()} 튼튼</span>
        ${student.streak >= 2 ? `<span class="hud-pill streak">🔥 ${student.streak}연속 (x${mult})</span>` : ''}
        <button class="btn btn-outline btn-sm" onclick="window.App.logout()">나가기</button>
      </div>
    `;
  }

  function renderSidebar(student, state) {
    const lvInfo = window.Store.getLevelInfo(student.level);
    const parts = student.equippedParts || {};
    const avatarSvg = window.AvatarRenderer
      ? window.AvatarRenderer.renderSvg(parts, 108)
      : (student.equippedAvatar || '🧑');
    const equippedCount = Object.values(parts).filter(Boolean).length;
    const wrongCount = student.wrongQuestionIds.length;
    const tabs = [
      { id: 'play', label: '🎮 보건 게임' },
      { id: 'level', label: '⬆️ 레벨업 & 지갑' },
      { id: 'shop', label: '🛒 튼튼샵' },
      { id: 'review', label: '📝 오답 노트', badge: wrongCount > 0 ? wrongCount : null },
      { id: 'rank', label: '🏆 학급 랭킹' }
    ];
    return `
      <aside class="student-sidebar">
        <div class="sidebar-avatar-card">
          <div class="sidebar-avatar-circle" title="튼튼샵에서 옷·신발·모자·가방·가발·악세사리를 입혀보세요!">${avatarSvg}</div>
          <div class="sidebar-avatar-name">${student.studentNo} ${student.name}</div>
          <div class="sidebar-avatar-item">
            ${equippedCount > 0 ? `✨ 코디 ${equippedCount}개 착용 중` : `Lv.${student.level} ${lvInfo.title}`}
          </div>
        </div>
        <nav class="vertical-nav" aria-label="학생 주 메뉴">
          ${tabs.map((t) => `
            <button class="vnav-btn ${activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">
              <span>${t.label}</span>
              ${t.badge ? `<span class="badge ${activeTab === t.id ? 'badge-blue' : 'badge-red'}" style="${activeTab === t.id ? 'background:#fff; color:var(--primary-dark);' : ''}">${t.badge}</span>` : ''}
            </button>
          `).join('')}
        </nav>
      </aside>
    `;
  }

  function startQuiz(category) {
    const state = window.Store.getState();
    let pool = category === '전체' ? [...state.questions] : state.questions.filter((q) => q.category === category);
    if (pool.length === 0) {
      window.App.toast('선택한 영역에 등록된 문제가 없습니다.');
      return;
    }
    // 셔플
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    quizSession = {
      questions: pool,
      index: 0,
      answered: false,
      selectedIdx: null,
      eliminatedIndices: [],
      useDouble: false,
      useShield: false,
      sessionEarned: 0,
      sessionCorrect: 0,
      feedback: null
    };
    window.App.render();
  }

  function renderPlayTab(student, state) {
    if (!quizSession) {
      const teacherCat = state.session.activeCategory || '전체';
      const isLockedByTeacher = teacherCat !== '전체';
      const categories = ['전체', ...Array.from(new Set([...window.HEALTH_CATEGORIES, ...state.questions.map((q) => q.category)]))];
      if (isLockedByTeacher) {
        selectedCategory = teacherCat;
      } else if (!categories.includes(selectedCategory)) {
        selectedCategory = '전체';
      }
      const lockedCount = state.questions.filter((q) => q.category === teacherCat).length;

      return `
        <div class="card">
          <div class="card-title">
            <span>🩺 보건 학습평가 게임 시작하기</span>
            <span class="badge badge-blue">${state.session.gameMode === 'live' ? '실시간 수업 모드' : '자율 복습 모드'}</span>
          </div>
          <p style="color: var(--text-muted); margin-bottom: 18px;">
            문제를 풀고 <strong>튼튼</strong>을 벌어 레벨을 올려보세요! 연속 정답을 기록하면 획득 튼튼 배율이 올라갑니다.
          </p>
          <div class="form-group">
            <label>보건 교과 영역 ${isLockedByTeacher ? '(선생님 지정 영역)' : '선택'}</label>
            ${isLockedByTeacher ? `
              <div style="padding: 12px 14px; background: var(--primary-light); color: var(--primary-dark); border-radius: var(--radius-sm); font-weight: 800; display: flex; justify-content: space-between; align-items: center;">
                <span>📌 ${teacherCat}</span>
                <span class="badge" style="background:#fff; color:var(--primary-dark);">${lockedCount}문항</span>
              </div>
            ` : `
              <select id="quiz-cat-select" class="select">
                ${categories.map((c) => {
                  const cnt = c === '전체' ? state.questions.length : state.questions.filter((q) => q.category === c).length;
                  return `<option value="${c}" ${selectedCategory === c ? 'selected' : ''}>${c} (${cnt}문항)</option>`;
                }).join('')}
              </select>
            `}
          </div>
          <div style="margin-top: 16px;">
            <button class="btn btn-primary btn-lg" id="btn-start-quiz">🏆 도전하기</button>
          </div>
        </div>

        <div class="grid-3" style="margin-top: 18px;">
          <div class="stat-card">
            <span class="stat-label">내 정답률</span>
            <span class="stat-value">${student.totalAnswered > 0 ? Math.round((student.correctCount / student.totalAnswered) * 100) : 0}%</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">최고 연속 정답</span>
            <span class="stat-value">🔥 ${student.maxStreak}연속</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">보유 부스터</span>
            <span class="stat-value" style="font-size:1.1rem; margin-top:4px;">
              🔍 ${student.inventory.boost_5050 || 0} &nbsp; 🛡️ ${student.inventory.boost_shield || 0} &nbsp; ⚡ ${student.inventory.boost_double || 0}
            </span>
          </div>
        </div>
      `;
    }

    // 결과 화면
    if (quizSession.index >= quizSession.questions.length) {
      return `
        <div class="card quiz-box" style="text-align:center; padding: 36px 24px;">
          <div style="font-size: 3rem; margin-bottom: 10px;">🎉</div>
          <h2 style="font-size: 1.6rem; font-weight: 900; margin-bottom: 8px;">보건 학습평가 완료!</h2>
          <p style="color: var(--text-muted); margin-bottom: 24px;">
            총 ${quizSession.questions.length}문제 중 <strong>${quizSession.sessionCorrect}문제</strong>를 맞혔습니다!
          </p>
          <div class="grid-2" style="margin-bottom: 24px;">
            <div class="stat-card">
              <span class="stat-label">이번 게임 획득 튼튼</span>
              <span class="stat-value" style="color: var(--accent-dark);">+${quizSession.sessionEarned.toLocaleString()} 튼튼</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">현재 보유 튼튼</span>
              <span class="stat-value" style="color: var(--primary-dark);">${student.teunteun.toLocaleString()} 튼튼</span>
            </div>
          </div>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <button class="btn btn-primary" id="btn-quiz-again">다시 도전하기</button>
            <button class="btn btn-accent" id="btn-go-level">⬆️ 레벨업 하러 가기</button>
          </div>
        </div>
      `;
    }

    // 진행 중 문제 화면
    const q = quizSession.questions[quizSession.index];
    const progressPct = Math.round(((quizSession.index + (quizSession.answered ? 1 : 0)) / quizSession.questions.length) * 100);
    const inv = student.inventory || {};

    return `
      <div class="card quiz-box">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="quiz-category">${q.category}</span>
          <span style="font-weight:800; color:var(--text-muted);">${quizSession.index + 1} / ${quizSession.questions.length} (기본 +${q.reward} 튼튼)</span>
        </div>
        <div class="progress-wrap" style="margin-bottom: 18px;">
          <div class="progress-fill" style="width: ${progressPct}%;"></div>
        </div>

        ${!quizSession.answered ? `
          <div class="booster-bar">
            <button class="booster-chip" id="btn-use-5050" ${(inv.boost_5050 || 0) <= 0 || q.options.length <= 2 || quizSession.eliminatedIndices.length > 0 ? 'disabled' : ''}>
              🔍 50:50 힌트 (${inv.boost_5050 || 0})
            </button>
            <button class="booster-chip ${quizSession.useShield ? 'active' : ''}" id="btn-use-shield" ${(inv.boost_shield || 0) <= 0 ? 'disabled' : ''}>
              🛡️ 실드 ${quizSession.useShield ? '적용중' : `(${inv.boost_shield || 0})`}
            </button>
            <button class="booster-chip ${quizSession.useDouble ? 'active' : ''}" id="btn-use-double" ${(inv.boost_double || 0) <= 0 ? 'disabled' : ''}>
              ⚡ 튼튼 2배 ${quizSession.useDouble ? '적용중' : `(${inv.boost_double || 0})`}
            </button>
          </div>
        ` : ''}

        <div class="quiz-question">${q.question}</div>

        <div class="options-list">
          ${q.options.map((opt, idx) => {
            let cls = 'option-btn';
            if (quizSession.eliminatedIndices.includes(idx)) cls += ' eliminated';
            if (quizSession.answered) {
              if (idx === q.answerIndex) cls += ' correct';
              else if (idx === quizSession.selectedIdx) cls += ' wrong';
            }
            return `
              <button class="${cls}" data-opt-idx="${idx}" ${quizSession.answered ? 'disabled' : ''}>
                <span class="badge badge-blue">${idx + 1}</span>
                <span>${opt}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${quizSession.answered && quizSession.feedback ? `
          <div class="feedback-banner ${quizSession.feedback.isCorrect ? 'correct' : 'wrong'}">
            <div class="feedback-char-row">
              <img src="assets/teacher-char.jpg" alt="보건쌤" class="feedback-char-img" />
              <div>
                <div style="font-weight: 900; font-size: 1.05rem; margin-bottom: 6px;">
                  ${quizSession.feedback.isCorrect
                    ? `⭕ 정답입니다! (+${quizSession.feedback.earned} 튼튼 획득)`
                    : `❌ 아쉽습니다! ${quizSession.feedback.shieldUsed ? '(🛡️ 실드로 연속 정답 방어!)' : ''}`}
                </div>
                <div style="font-size: 0.94rem;">💡 <strong>보건쌤의 해설:</strong> ${q.explanation}</div>
              </div>
            </div>
          </div>
          <div style="margin-top: 16px; text-align: right;">
            <button class="btn btn-primary" id="btn-next-q">
              ${quizSession.index + 1 >= quizSession.questions.length ? '결과 보기 →' : '다음 문제 →'}
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderLevelTab(student, state) {
    const curLv = window.Store.getLevelInfo(student.level);
    const nextLv = state.levels.find((l) => l.level === student.level + 1);
    const cost = curLv.costToNext || 0;
    const pct = cost > 0 ? Math.min(100, Math.round((student.teunteun / cost) * 100)) : 100;
    const canLevelUp = cost > 0 && student.teunteun >= cost;
    const passivePct = (student.level - 1) * 5;

    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-title">🌟 내 성장 현황</div>
          <div style="display:flex; align-items:center; gap:16px; margin-bottom: 18px;">
            <div style="background: var(--primary-light); width:78px; height:90px; border-radius:20px; display:flex; align-items:center; justify-content:center; padding:4px;">
              ${window.AvatarRenderer ? window.AvatarRenderer.renderSvg(student.equippedParts, 64) : (student.equippedAvatar || curLv.icon)}
            </div>
            <div>
              <div style="font-size: 1.35rem; font-weight: 900;">Lv.${student.level} ${curLv.title}</div>
              <div style="color: var(--text-muted); font-size: 0.9rem;">정답 시 튼튼 보너스: <strong>+${passivePct}%</strong> 패시브 적용 중</div>
            </div>
          </div>

          ${nextLv ? `
            <div style="margin-bottom: 8px; display:flex; justify-content:space-between; font-size:0.9rem; font-weight:700;">
              <span>다음 레벨: Lv.${nextLv.level} ${nextLv.icon} ${nextLv.title}</span>
              <span>${student.teunteun.toLocaleString()} / ${cost.toLocaleString()} 튼튼</span>
            </div>
            <div class="progress-wrap" style="margin-bottom: 18px;">
              <div class="progress-fill" style="width: ${pct}%;"></div>
            </div>
            <button class="btn btn-accent btn-lg" id="btn-level-up" ${canLevelUp ? '' : 'disabled'}>
              ${canLevelUp ? `⬆️ ${cost.toLocaleString()} 튼튼으로 레벨업 하기!` : `🔒 ${(cost - student.teunteun).toLocaleString()} 튼튼 더 모아야 해요`}
            </button>
          ` : `
            <div class="badge badge-green" style="font-size:1rem; padding:10px 16px;">👑 최고 레벨(마스터 보건의)을 달성했습니다!</div>
          `}
        </div>

        <div class="card">
          <div class="card-title">💰 내 튼튼 지갑 & 기록</div>
          <div class="grid-2" style="gap: 12px;">
            <div class="stat-card">
              <span class="stat-label">현재 보유 튼튼</span>
              <span class="stat-value" style="color: var(--accent-dark);">${student.teunteun.toLocaleString()}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">누적 획득 튼튼</span>
              <span class="stat-value">${student.totalEarned.toLocaleString()}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">누적 정답</span>
              <span class="stat-value">${student.correctCount} / ${student.totalAnswered}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">역대 최고 레벨</span>
              <span class="stat-value">Lv.${student.bestLevelRecord || student.level}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top: 18px;">
        <div class="card-title">📊 전체 레벨 등급표</div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>레벨</th><th>칭호</th><th>다음 승급 비용</th><th>패시브 보너스</th></tr>
            </thead>
            <tbody>
              ${state.levels.map((l) => `
                <tr style="${l.level === student.level ? 'background: var(--primary-light); font-weight: 800;' : ''}">
                  <td>Lv.${l.level} ${l.icon}</td>
                  <td>${l.title} ${l.level === student.level ? '<span class="badge badge-blue">현재</span>' : ''}</td>
                  <td>${l.costToNext > 0 ? `${l.costToNext.toLocaleString()} 튼튼` : '최고 등급'}</td>
                  <td>+${(l.level - 1) * 5}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderShopTab(student, state) {
    const boosters = state.shopItems.filter((i) => i.category === 'booster');
    const avatars = state.shopItems.filter((i) => i.category === 'avatar');

    return `
      <div class="card" style="margin-bottom: 18px;">
        <div class="card-title">⚡ 게임 보조 부스터 (1회용)</div>
        <div class="grid-3">
          ${boosters.map((item) => `
            <div class="stat-card" style="justify-content:space-between;">
              <div>
                <div style="font-size: 2rem; margin-bottom: 6px;">${item.icon}</div>
                <div style="font-weight: 800; font-size: 1.05rem;">${item.name}</div>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin: 6px 0 12px;">${item.description}</p>
              </div>
              <div>
                <div style="font-size:0.84rem; margin-bottom:8px;">보유 중: <strong>${student.inventory[item.id] || 0}개</strong></div>
                <button class="btn btn-primary btn-sm" style="width:100%;" data-buy-item="${item.id}" ${student.teunteun < item.price ? 'disabled' : ''}>
                  ${item.price.toLocaleString()} 튼튼 구매
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card" style="margin-bottom: 18px;">
        <div class="card-title">
          <span>🎭 아바타 코스튬 (${avatars.length}종)</span>
        </div>
        <div class="tabs" style="margin-bottom: 14px;">
          ${(window.AVATAR_SLOTS || []).map((slot) => `
            <button class="tab-btn ${activeShopSlot === slot.id ? 'active' : ''}" data-shop-slot="${slot.id}" style="padding: 7px 14px; font-size: 0.85rem;">
              ${slot.label}
            </button>
          `).join('')}
        </div>
        <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 12px;">
          ${avatars
            .filter((item) => activeShopSlot === 'all' || item.slot === activeShopSlot)
            .map((item) => {
            const owned = student.ownedAvatars.includes(item.id);
            const parts = student.equippedParts || {};
            const equipped = item.slot ? parts[item.slot] === item.id : student.equippedAvatar === item.icon;
            const slotObj = (window.AVATAR_SLOTS || []).find((s) => s.id === item.slot);
            return `
              <div class="stat-card" style="justify-content:space-between; ${equipped ? 'border-color: var(--primary); background: var(--accent-light);' : ''}">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span style="font-size: 1.9rem;">${item.icon}</span>
                    ${slotObj ? `<span class="badge badge-blue">${slotObj.label}</span>` : ''}
                  </div>
                  <div style="font-weight: 800; font-size: 1rem;">${item.name}</div>
                  <p style="font-size: 0.82rem; color: var(--text-muted); margin: 6px 0 12px;">${item.description}</p>
                </div>
                ${owned
                  ? (equipped
                      ? `<button class="btn btn-outline btn-sm" style="width:100%;" data-unequip-slot="${item.slot}">✓ 착용 중 (해제)</button>`
                      : `<button class="btn btn-secondary btn-sm" style="width:100%;" data-equip-part="${item.id}">장착하기</button>`)
                  : `<button class="btn btn-primary btn-sm" style="width:100%;" data-buy-item="${item.id}" ${student.teunteun < item.price ? 'disabled' : ''}>
                      ${item.price.toLocaleString()} 튼튼 구매
                    </button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">🎟️ 학급 실물 보상 쿠폰</div>
        <div class="grid-3" style="margin-bottom: 16px;">
          ${state.coupons.map((cp) => `
            <div class="stat-card" style="justify-content:space-between;">
              <div>
                <div style="font-size: 2rem; margin-bottom: 6px;">${cp.icon}</div>
                <div style="font-weight: 800; font-size: 1.05rem;">${cp.name}</div>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin: 6px 0 12px;">${cp.description}</p>
              </div>
              <button class="btn btn-accent btn-sm" style="width:100%;" data-buy-coupon="${cp.id}" ${student.teunteun < cp.price ? 'disabled' : ''}>
                ${cp.price.toLocaleString()} 튼튼 교환 신청
              </button>
            </div>
          `).join('')}
        </div>

        ${student.couponRequests.length > 0 ? `
          <h4 style="margin-bottom: 8px; font-size: 0.95rem;">내 쿠폰 교환 내역</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>쿠폰명</th><th>신청 일시</th><th>상태</th></tr></thead>
              <tbody>
                ${student.couponRequests.map((r) => `
                  <tr>
                    <td>${r.icon} ${r.name}</td>
                    <td>${r.requestedAt}</td>
                    <td>${r.status === 'approved' ? '<span class="badge badge-green">선생님 승인 완료</span>' : '<span class="badge badge-amber">승인 대기중</span>'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderReviewTab(student, state) {
    const wrongQs = student.wrongQuestionIds
      .map((id) => state.questions.find((q) => q.id === id))
      .filter(Boolean);

    if (wrongQs.length === 0) {
      return `
        <div class="card" style="text-align:center; padding: 40px 20px;">
          <div style="font-size: 2.8rem; margin-bottom: 10px;">✨</div>
          <h3>오답 노트가 비어 있습니다!</h3>
          <p style="color: var(--text-muted); margin-top: 6px;">틀린 문제가 생기면 이곳에서 다시 풀고 <strong>+40 복습 튼튼</strong>을 받을 수 있어요.</p>
        </div>
      `;
    }

    return `
      <div class="card">
        <div class="card-title">📝 오답 노트 복습 (정답 시 +40 튼튼 지급)</div>
        <div style="display:flex; flex-direction:column; gap:16px;">
          ${wrongQs.map((q) => {
            const st = reviewState[q.id];
            return `
              <div style="border:1px solid var(--border); border-radius:12px; padding:16px;">
                <span class="quiz-category">${q.category}</span>
                <div style="font-weight:800; font-size:1.05rem; margin-bottom:12px;">${q.question}</div>
                <div class="options-list">
                  ${q.options.map((opt, idx) => `
                    <button class="option-btn ${st && st.selectedIdx === idx ? (st.isCorrect ? 'correct' : 'wrong') : ''}"
                      data-review-qid="${q.id}" data-review-idx="${idx}">
                      <span class="badge badge-blue">${idx + 1}</span>
                      <span>${opt}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderRankTab(student, state) {
    const list = Object.values(state.students).sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      return b.totalEarned - a.totalEarned;
    });
    return `
      <div class="card">
        <div class="card-title">🏆 우리반 튼튼유니버스 랭킹</div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>순위</th><th>학생</th><th>레벨 & 칭호</th><th>보유 튼튼</th><th>누적 튼튼</th></tr>
            </thead>
            <tbody>
              ${list.map((s, idx) => {
                const lv = window.Store.getLevelInfo(s.level);
                const isMe = s.id === student.id;
                return `
                  <tr style="${isMe ? 'background: var(--primary-light); font-weight:800;' : ''}">
                    <td>${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}</td>
                    <td>${s.equippedAvatar || lv.icon} ${s.studentNo} ${s.name} ${isMe ? '<span class="badge badge-blue">나</span>' : ''}</td>
                    <td>Lv.${s.level} ${lv.title}</td>
                    <td>${s.teunteun.toLocaleString()} 튼튼</td>
                    <td>${s.totalEarned.toLocaleString()} 튼튼</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function bindEvents(studentId) {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.onclick = () => {
        activeTab = btn.dataset.tab;
        window.App.render();
      };
    });

    const catSel = document.getElementById('quiz-cat-select');
    if (catSel) {
      catSel.onchange = () => { selectedCategory = catSel.value; };
    }
    const getTargetCategory = () => {
      const state = window.Store.getState();
      const teacherCat = state.session.activeCategory || '전체';
      return teacherCat !== '전체' ? teacherCat : selectedCategory;
    };
    const startQuizBtn = document.getElementById('btn-start-quiz');
    if (startQuizBtn) startQuizBtn.onclick = () => startQuiz(getTargetCategory());

    const againBtn = document.getElementById('btn-quiz-again');
    if (againBtn) againBtn.onclick = () => { quizSession = null; window.App.render(); };
    const goLvBtn = document.getElementById('btn-go-level');
    if (goLvBtn) goLvBtn.onclick = () => { quizSession = null; activeTab = 'level'; window.App.render(); };

    // 부스터
    const btn5050 = document.getElementById('btn-use-5050');
    if (btn5050 && quizSession) {
      btn5050.onclick = () => {
        const q = quizSession.questions[quizSession.index];
        if (!window.Store.consumeHint(studentId)) return;
        const wrongIndices = q.options.map((_, i) => i).filter((i) => i !== q.answerIndex);
        wrongIndices.sort(() => Math.random() - 0.5);
        quizSession.eliminatedIndices = wrongIndices.slice(0, 2);
        window.App.toast('🔍 50:50 힌트 사용! 오답 2개를 지웠습니다.');
        window.App.render();
      };
    }

    const btnShield = document.getElementById('btn-use-shield');
    if (btnShield && quizSession) {
      btnShield.onclick = () => {
        quizSession.useShield = !quizSession.useShield;
        window.App.render();
      };
    }

    const btnDouble = document.getElementById('btn-use-double');
    if (btnDouble && quizSession) {
      btnDouble.onclick = () => {
        quizSession.useDouble = !quizSession.useDouble;
        window.App.render();
      };
    }

    // 보기 선택
    document.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.onclick = () => {
        if (!quizSession || quizSession.answered) return;
        const idx = Number(btn.dataset.optIdx);
        const q = quizSession.questions[quizSession.index];
        const isCorrect = idx === q.answerIndex;
        const res = window.Store.recordAnswer(studentId, q.id, isCorrect, {
          useDouble: quizSession.useDouble,
          useShield: quizSession.useShield
        });
        quizSession.answered = true;
        quizSession.selectedIdx = idx;
        if (isCorrect) {
          quizSession.sessionCorrect += 1;
          quizSession.sessionEarned += res.earned;
        }
        quizSession.feedback = { isCorrect, earned: res.earned, shieldUsed: res.shieldUsed };
        window.App.render();
      };
    });

    const nextBtn = document.getElementById('btn-next-q');
    if (nextBtn && quizSession) {
      nextBtn.onclick = () => {
        quizSession.index += 1;
        quizSession.answered = false;
        quizSession.selectedIdx = null;
        quizSession.eliminatedIndices = [];
        quizSession.useDouble = false;
        quizSession.useShield = false;
        quizSession.feedback = null;
        window.App.render();
      };
    }

    // 레벨업
    const lvUpBtn = document.getElementById('btn-level-up');
    if (lvUpBtn) {
      lvUpBtn.onclick = () => {
        const res = window.Store.levelUpStudent(studentId);
        if (!res.ok) {
          window.App.toast(res.error);
          return;
        }
        window.App.showModal(`
          <div style="text-align:center; padding: 12px 0;">
            <div style="font-size: 4rem; margin-bottom: 10px;">${res.levelInfo.icon}</div>
            <h2 style="font-size: 1.6rem; font-weight: 900; margin-bottom: 8px;">축하합니다! 레벨업!</h2>
            <p style="font-size: 1.1rem; font-weight: 800; color: var(--primary-dark); margin-bottom: 12px;">
              Lv.${res.newLevel} ${res.levelInfo.title}
            </p>
            <p style="color: var(--text-muted); margin-bottom: 20px;">
              이제 문제를 맞힐 때마다 <strong>+${(res.newLevel - 1) * 5}%</strong> 보너스 튼튼을 받습니다!
            </p>
            <button class="btn btn-primary" onclick="window.App.closeModal()">확인</button>
          </div>
        `);
        window.App.render();
      };
    }

    // 상점 슬롯 필터 & 구매/장착/해제
    document.querySelectorAll('[data-shop-slot]').forEach((btn) => {
      btn.onclick = () => {
        activeShopSlot = btn.dataset.shopSlot;
        window.App.render();
      };
    });

    document.querySelectorAll('[data-buy-item]').forEach((btn) => {
      btn.onclick = () => {
        const res = window.Store.buyShopItem(studentId, btn.dataset.buyItem);
        if (!res.ok) window.App.toast(res.error);
        else window.App.toast(`${res.item.icon} ${res.item.name} 구매 및 착용 완료!`);
        window.App.render();
      };
    });

    document.querySelectorAll('[data-equip-part]').forEach((btn) => {
      btn.onclick = () => {
        window.Store.equipAvatarPart(studentId, btn.dataset.equipPart);
        window.App.toast('아바타에 코디를 적용했습니다!');
        window.App.render();
      };
    });

    document.querySelectorAll('[data-unequip-slot]').forEach((btn) => {
      btn.onclick = () => {
        window.Store.unequipAvatarPart(studentId, btn.dataset.unequipSlot);
        window.App.toast('해당 부위를 해제했습니다.');
        window.App.render();
      };
    });

    document.querySelectorAll('[data-buy-coupon]').forEach((btn) => {
      btn.onclick = () => {
        const res = window.Store.requestCoupon(studentId, btn.dataset.buyCoupon);
        if (!res.ok) window.App.toast(res.error);
        else window.App.toast(`🎟️ ${res.coupon.name} 교환을 신청했습니다!`);
        window.App.render();
      };
    });

    // 오답 노트 복습
    document.querySelectorAll('[data-review-qid]').forEach((btn) => {
      btn.onclick = () => {
        const qId = btn.dataset.reviewQid;
        const idx = Number(btn.dataset.reviewIdx);
        const state = window.Store.getState();
        const q = state.questions.find((item) => item.id === qId);
        if (!q) return;
        const isCorrect = idx === q.answerIndex;
        if (isCorrect) {
          const res = window.Store.recordReviewAnswer(studentId, qId, true);
          delete reviewState[qId];
          window.App.toast(`⭕ 복습 성공! +${res.earned} 튼튼 획득!`);
        } else {
          reviewState[qId] = { selectedIdx: idx, isCorrect: false };
          window.App.toast('❌ 다시 한번 생각해 보세요!');
        }
        window.App.render();
      };
    });
  }

  window.StudentView = {
    resetSession: () => {
      activeTab = 'play';
      quizSession = null;
    },
    render: (studentId) => {
      const state = window.Store.getState();
      const student = state.students[studentId];
      if (!student) {
        window.App.logout();
        return;
      }

      const topBar = document.getElementById('top-bar');
      topBar.classList.remove('hidden');
      topBar.innerHTML = renderHud(student, state);

      const main = document.getElementById('main-content');
      let bodyHtml = '';
      if (activeTab === 'play') bodyHtml = renderPlayTab(student, state);
      else if (activeTab === 'level') bodyHtml = renderLevelTab(student, state);
      else if (activeTab === 'shop') bodyHtml = renderShopTab(student, state);
      else if (activeTab === 'review') bodyHtml = renderReviewTab(student, state);
      else if (activeTab === 'rank') bodyHtml = renderRankTab(student, state);

      main.innerHTML = `
        <div class="student-layout">
          ${renderSidebar(student, state)}
          <section class="student-content">
            ${bodyHtml}
          </section>
        </div>
      `;
      bindEvents(studentId);
    }
  };
})();
