// 교사용 대시보드: 수업 운영, 문제 은행, 경제·레벨 관리, 학습평가 리포트

(function () {
  let activeTab = 'session'; // 'session' | 'questions' | 'economy' | 'reports'
  let questionFilter = '전체';
  let newQType = 'choice';

  function renderHud(state) {
    const isCloud = window.Store.isCloudEnabled();
    return `
      <div class="brand">
        <img src="assets/teacher-badge.jpg" alt="튼튼유니버스" class="brand-avatar" />
        <span>튼튼유니버스</span>
        <span class="brand-badge">교사 관리자 · 시즌 ${state.session.season}</span>
      </div>
      <div class="hud-group">
        <span class="hud-pill">${isCloud ? '☁️ 실시간 연동 중' : '💻 로컬 모드'}</span>
        <span class="hud-pill">방 코드(PIN): <strong>${state.session.pin}</strong></span>
        ${state.session.feverMode ? '<span class="hud-pill fever">🔥 피버 타임 ON</span>' : ''}
        <button class="btn btn-outline btn-sm" onclick="window.App.logout()">로그아웃</button>
      </div>
    `;
  }

  function renderTabs(state) {
    const pendingCoupons = Object.values(state.students).reduce(
      (acc, s) => acc + s.couponRequests.filter((r) => r.status === 'pending').length,
      0
    );
    const tabs = [
      { id: 'session', label: `📡 수업 운영${pendingCoupons > 0 ? ` (${pendingCoupons})` : ''}` },
      { id: 'questions', label: `📚 문제 은행 (${state.questions.length})` },
      { id: 'economy', label: '💰 경제·레벨 관리' },
      { id: 'reports', label: '📊 학습평가 리포트' }
    ];
    return `
      <div class="tabs">
        ${tabs.map((t) => `<button class="tab-btn ${activeTab === t.id ? 'active' : ''}" data-t-tab="${t.id}">${t.label}</button>`).join('')}
      </div>
    `;
  }

  function renderSessionTab(state) {
    const students = Object.values(state.students).sort((a, b) => b.level - a.level || b.teunteun - a.teunteun);
    const pendingList = [];
    students.forEach((s) => {
      s.couponRequests.forEach((r) => {
        if (r.status === 'pending') pendingList.push({ student: s, req: r });
      });
    });

    const allCategories = ['전체', ...Array.from(new Set([...window.HEALTH_CATEGORIES, ...state.questions.map((q) => q.category)]))];
    const currentCat = state.session.activeCategory || '전체';

    return `
      <div class="grid-2" style="margin-bottom: 18px;">
        <div class="card">
          <div class="card-title">⚙️ 수업 세션 설정</div>
          <div class="form-group">
            <label>학급 이름</label>
            <input id="inp-class-name" class="input" value="${state.session.className}" />
          </div>
          <div class="grid-2" style="gap: 10px;">
            <div class="form-group">
              <label>입장 방 코드 (PIN)</label>
              <input id="inp-pin" class="input" value="${state.session.pin}" />
            </div>
            <div class="form-group">
              <label>진행 모드</label>
              <select id="sel-game-mode" class="select">
                <option value="live" ${state.session.gameMode === 'live' ? 'selected' : ''}>실시간 수업 모드</option>
                <option value="practice" ${state.session.gameMode === 'practice' ? 'selected' : ''}>자율 복습 모드</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>출제 문제 영역</label>
            <select id="sel-active-category" class="select">
              ${allCategories.map((c) => {
                const cnt = c === '전체' ? state.questions.length : state.questions.filter((q) => q.category === c).length;
                return `<option value="${c}" ${currentCat === c ? 'selected' : ''}>${c === '전체' ? '전체 영역 (학생 자유 선택)' : c} (${cnt}문항)</option>`;
              }).join('')}
            </select>
          </div>
          ${!window.Store.isCloudEnabled() ? `
            <div class="form-group">
              <label>교사 로그인 비밀번호 (로컬 모드)</label>
              <input id="inp-teacher-pin" type="password" class="input" value="${state.session.teacherPin || 'teacher1234'}" />
            </div>
          ` : ''}
          <button class="btn btn-primary" id="btn-save-session">설정 저장</button>
        </div>

        <div class="card">
          <div class="card-title">🔥 실시간 이벤트 & 보상</div>
          <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 14px;">
            피버 타임을 켜면 학생 화면에 배지가 표시되고 모든 문제 보상이 <strong>2배</strong>가 됩니다.
          </p>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom: 16px;">
            <button class="btn ${state.session.feverMode ? 'btn-danger' : 'btn-accent'}" id="btn-toggle-fever">
              ${state.session.feverMode ? '🔥 피버 타임 끄기' : '🔥 피버 타임 켜기 (2배)'}
            </button>
            <button class="btn btn-secondary" id="btn-all-bonus">+100 튼튼 전체 지급</button>
          </div>
          <div style="font-size: 0.86rem; color: var(--text-muted); background: var(--surface-alt); padding: 10px 12px; border-radius: 10px;">
            ${window.Store.isCloudEnabled()
              ? '☁️ <strong>Supabase 클라우드 연동 활성:</strong> 학생 기기와 실시간으로 동기화됩니다. (교사 전용 주소: <code>?teacher=1</code>)'
              : '💡 <strong>로컬 모드 실행 중:</strong> 여러 기기(태블릿/PC)를 실시간 연동하려면 <code>supabase-schema.sql</code>을 실행한 뒤 <code>js/supabase-config.js</code>에 URL과 Key를 입력하세요.'}
          </div>
        </div>
      </div>

      ${pendingList.length > 0 ? `
        <div class="card" style="margin-bottom: 18px; border-color: var(--accent);">
          <div class="card-title">🎟️ 학급 쿠폰 교환 승인 대기 (${pendingList.length}건)</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>학생</th><th>요청 쿠폰</th><th>신청 일시</th><th>처리</th></tr></thead>
              <tbody>
                ${pendingList.map(({ student, req }) => `
                  <tr>
                    <td>${student.studentNo} ${student.name}</td>
                    <td>${req.icon} ${req.name}</td>
                    <td>${req.requestedAt}</td>
                    <td>
                      <button class="btn btn-secondary btn-sm" data-approve-sid="${student.id}" data-approve-rid="${req.reqId}">승인 완료</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-title">👥 참여 학생 현황 (${students.length}명)</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>학번/이름</th><th>레벨</th><th>보유 튼튼</th><th>정답률</th><th>연속 정답</th></tr></thead>
            <tbody>
              ${students.map((s) => {
                const lv = window.Store.getLevelInfo(s.level);
                const acc = s.totalAnswered > 0 ? Math.round((s.correctCount / s.totalAnswered) * 100) : 0;
                return `
                  <tr>
                    <td>${s.equippedAvatar || lv.icon} ${s.studentNo} ${s.name}</td>
                    <td>Lv.${s.level} ${lv.title}</td>
                    <td><strong>${s.teunteun.toLocaleString()} 튼튼</strong></td>
                    <td>${acc}% (${s.correctCount}/${s.totalAnswered})</td>
                    <td>🔥 ${s.streak}연속</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderQuestionsTab(state) {
    const categories = ['전체', ...window.HEALTH_CATEGORIES];
    const filtered = questionFilter === '전체'
      ? state.questions
      : state.questions.filter((q) => q.category === questionFilter);

    return `
      <div class="card" style="margin-bottom: 18px; border-color: var(--primary);">
        <div class="card-title">📊 엑셀(XLSX / CSV) 문제은행 일괄 업로드</div>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 12px;">
          엑셀 파일로 여러 문제를 한 번에 등록할 수 있습니다.
          열 순서: <code>영역 | 유형(객관식/OX) | 문제 | 보기1 | 보기2 | 보기3 | 보기4 | 정답(1~4 또는 O/X) | 보상 | 해설</code>
        </p>
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
          <button class="btn btn-outline btn-sm" id="btn-download-q-template">📥 엑셀 양식 다운로드</button>
          <button class="btn btn-outline btn-sm" id="btn-export-q-excel">📤 현재 문제은행 내보내기</button>
          <input type="file" id="inp-q-excel" accept=".xlsx,.xls,.csv" style="display:none;" />
          <button class="btn btn-primary btn-sm" id="btn-upload-q-excel">📁 엑셀/CSV 파일 선택하여 업로드</button>
        </div>
      </div>

      <div class="card" style="margin-bottom: 18px;">
        <div class="card-title">➕ 새 보건 문제 등록 (개별 입력)</div>
        <div class="grid-3" style="gap: 12px;">
          <div class="form-group">
            <label>보건 영역</label>
            <select id="nq-cat" class="select">
              ${window.HEALTH_CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>문제 유형</label>
            <select id="nq-type" class="select">
              <option value="choice" ${newQType === 'choice' ? 'selected' : ''}>4지선다 객관식</option>
              <option value="ox" ${newQType === 'ox' ? 'selected' : ''}>O / X 퀴즈</option>
            </select>
          </div>
          <div class="form-group">
            <label>기본 보상 (튼튼)</label>
            <input id="nq-reward" type="number" class="input" value="120" min="10" step="10" />
          </div>
        </div>
        <div class="form-group">
          <label>문제 내용</label>
          <input id="nq-question" class="input" placeholder="예: 심폐소생술(CPR) 시 분당 권장 압박 속도는?" />
        </div>
        ${newQType === 'ox' ? `
          <div class="form-group">
            <label>정답 선택</label>
            <select id="nq-ox-ans" class="select">
              <option value="0">O (그렇다)</option>
              <option value="1">X (아니다)</option>
            </select>
          </div>
        ` : `
          <div class="grid-2" style="gap: 10px;">
            <div class="form-group"><label>보기 1</label><input id="nq-opt-0" class="input" placeholder="보기 1" /></div>
            <div class="form-group"><label>보기 2</label><input id="nq-opt-1" class="input" placeholder="보기 2" /></div>
            <div class="form-group"><label>보기 3</label><input id="nq-opt-2" class="input" placeholder="보기 3" /></div>
            <div class="form-group"><label>보기 4</label><input id="nq-opt-3" class="input" placeholder="보기 4" /></div>
          </div>
          <div class="form-group">
            <label>정답 번호</label>
            <select id="nq-ans" class="select">
              <option value="0">1번</option>
              <option value="1">2번</option>
              <option value="2">3번</option>
              <option value="3">4번</option>
            </select>
          </div>
        `}
        <div class="form-group">
          <label>보건 해설</label>
          <input id="nq-exp" class="input" placeholder="정답/오답 후 학생에게 보여줄 보건 지식을 입력하세요." />
        </div>
        <button class="btn btn-primary" id="btn-add-q">문제 등록하기</button>
      </div>

      <div class="card">
        <div class="card-title">
          <span>📚 등록된 보건 문제 (${filtered.length}문항)</span>
          <select id="sel-q-filter" class="select" style="width:auto;">
            ${categories.map((c) => `<option value="${c}" ${questionFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>영역</th><th>문제</th><th>보상</th><th>관리</th></tr></thead>
            <tbody>
              ${filtered.map((q) => `
                <tr>
                  <td><span class="badge badge-blue">${q.category}</span></td>
                  <td>
                    <div style="font-weight:700;">${q.question}</div>
                    <div style="font-size:0.82rem; color:var(--text-muted);">정답: ${q.options[q.answerIndex]}</div>
                  </td>
                  <td>${q.reward} 튼튼</td>
                  <td><button class="btn btn-danger btn-sm" data-del-q="${q.id}">삭제</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderEconomyTab(state) {
    const students = Object.values(state.students);
    return `
      <div class="card" style="margin-bottom: 18px;">
        <div class="card-title">💸 학생별 튼튼 수동 지급 / 회수</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>학생</th><th>레벨</th><th>보유 튼튼</th><th>빠른 조정</th></tr></thead>
            <tbody>
              ${students.map((s) => `
                <tr>
                  <td>${s.studentNo} ${s.name}</td>
                  <td>Lv.${s.level}</td>
                  <td><strong>${s.teunteun.toLocaleString()} 튼튼</strong></td>
                  <td style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button class="btn btn-secondary btn-sm" data-adj-sid="${s.id}" data-adj-amt="100">+100</button>
                    <button class="btn btn-secondary btn-sm" data-adj-sid="${s.id}" data-adj-amt="300">+300</button>
                    <button class="btn btn-outline btn-sm" data-adj-sid="${s.id}" data-adj-amt="-100">-100</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom: 18px;">
        <div class="card">
          <div class="card-title">🎟️ 학급 실물 쿠폰 관리</div>
          <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
            ${state.coupons.map((c) => `
              <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; border:1px solid var(--border); border-radius:8px;">
                <span>${c.icon} <strong>${c.name}</strong> (${c.price} 튼튼)</span>
                <button class="btn btn-danger btn-sm" data-del-cp="${c.id}">삭제</button>
              </div>
            `).join('')}
          </div>
          <div class="grid-2" style="gap:8px;">
            <input id="nc-name" class="input" placeholder="쿠폰 이름 (예: 칭찬 스티커)" />
            <input id="nc-price" type="number" class="input" placeholder="가격 (튼튼)" value="500" />
          </div>
          <button class="btn btn-primary btn-sm" id="btn-add-cp" style="margin-top:10px;">쿠폰 추가</button>
        </div>

        <div class="card">
          <div class="card-title">🔄 시즌 & 데이터 초기화</div>
          <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:14px;">
            새 단원이나 새 학기를 시작할 때 튼튼과 레벨을 초기화할 수 있습니다. (역대 최고 레벨 기록은 보존됩니다.)
          </p>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-accent" id="btn-reset-season">새 시즌 시작 (기록 보존)</button>
            <button class="btn btn-danger" id="btn-reset-all">전체 데모 데이터 초기화</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>📈 레벨 테이블 설정</span>
          <button class="btn btn-primary btn-sm" id="btn-save-levels">레벨표 저장</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>레벨</th><th>칭호</th><th>다음 승급 비용 (튼튼)</th></tr></thead>
            <tbody>
              ${state.levels.map((l, idx) => `
                <tr>
                  <td>Lv.${l.level} ${l.icon}</td>
                  <td><input class="input" data-lv-title="${idx}" value="${l.title}" /></td>
                  <td>
                    ${l.level < state.levels.length
                      ? `<input type="number" class="input" data-lv-cost="${idx}" value="${l.costToNext}" step="50" />`
                      : '<span class="badge badge-green">최고 레벨</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderReportsTab(state) {
    const students = Object.values(state.students);
    const qStats = state.questions.map((q) => {
      const st = state.questionStats[q.id] || { attempts: 0, correct: 0 };
      const wrongRate = st.attempts > 0 ? Math.round(((st.attempts - st.correct) / st.attempts) * 100) : 0;
      return { q, attempts: st.attempts, correct: st.correct, wrongRate };
    }).sort((a, b) => b.wrongRate - a.wrongRate);

    return `
      <div class="card" style="margin-bottom: 18px;">
        <div class="card-title">
          <span>🎓 학생별 학습평가 성취도</span>
          <button class="btn btn-secondary btn-sm" id="btn-export-csv">📥 CSV 리포트 다운로드</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>학번/이름</th><th>도달 레벨</th><th>정답률</th><th>보유/누적 튼튼</th><th>취약 영역 (정답률 최저)</th></tr>
            </thead>
            <tbody>
              ${students.map((s) => {
                const acc = s.totalAnswered > 0 ? Math.round((s.correctCount / s.totalAnswered) * 100) : 0;
                let weakest = '-';
                let minRate = 101;
                Object.entries(s.categoryStats || {}).forEach(([cat, val]) => {
                  if (val.total > 0) {
                    const rate = Math.round((val.correct / val.total) * 100);
                    if (rate < minRate) {
                      minRate = rate;
                      weakest = `${cat} (${rate}%)`;
                    }
                  }
                });
                return `
                  <tr>
                    <td>${s.studentNo} ${s.name}</td>
                    <td>Lv.${s.level}</td>
                    <td><strong>${acc}%</strong> (${s.correctCount}/${s.totalAnswered})</td>
                    <td>${s.teunteun.toLocaleString()} / ${s.totalEarned.toLocaleString()} 튼튼</td>
                    <td>${minRate < 70 ? `<span class="badge badge-red">${weakest}</span>` : weakest}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title">🔍 문항별 오답률 분석 (보충 설명 필요 문항)</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>영역</th><th>문제</th><th>응시 수</th><th>오답률</th></tr></thead>
            <tbody>
              ${qStats.map((item) => `
                <tr>
                  <td><span class="badge badge-blue">${item.q.category}</span></td>
                  <td>${item.q.question}</td>
                  <td>${item.attempts}회</td>
                  <td>
                    ${item.attempts === 0
                      ? '<span style="color:var(--text-muted);">미응시</span>'
                      : `<span class="badge ${item.wrongRate >= 40 ? 'badge-red' : 'badge-green'}">${item.wrongRate}%</span>`}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function parseCsvText(text) {
    const rows = [];
    let row = [];
    let cur = '';
    let inQuotes = false;
    const clean = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const next = clean[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(cur.trim());
          cur = '';
        } else if (ch === '\r' && next === '\n') {
          row.push(cur.trim());
          rows.push(row);
          row = [];
          cur = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          row.push(cur.trim());
          rows.push(row);
          row = [];
          cur = '';
        } else {
          cur += ch;
        }
      }
    }
    if (cur.length > 0 || row.length > 0) {
      row.push(cur.trim());
      rows.push(row);
    }
    return rows;
  }

  function importQuestionsFromRows(rows) {
    if (!rows || rows.length === 0) {
      window.App.toast('파일에 데이터가 없습니다.');
      return;
    }
    const firstCell = String(rows[0][0] || '').trim();
    const startIdx = (firstCell === '영역' || String(rows[0][2] || '').trim() === '문제') ? 1 : 0;

    const parsed = [];
    for (let i = startIdx; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.every((c) => String(c || '').trim() === '')) continue;

      const rawCat = String(r[0] || '').trim();
      const category = window.HEALTH_CATEGORIES.includes(rawCat) ? rawCat : (rawCat || '일상생활과 건강');
      const rawType = String(r[1] || '').trim().toLowerCase();
      const isOx = rawType === 'ox' || rawType === 'o/x' || rawType.includes('ox');
      const question = String(r[2] || '').trim();
      if (!question) continue;

      const rawAns = String(r[7] || '').trim().toUpperCase();
      let options = [];
      let answerIndex = 0;

      if (isOx) {
        options = ['O (그렇다)', 'X (아니다)'];
        if (rawAns === 'X' || rawAns === '2') answerIndex = 1;
        else answerIndex = 0;
      } else {
        options = [r[3], r[4], r[5], r[6]].map((v) => String(v || '').trim()).filter((v) => v !== '');
        if (options.length < 2) continue;
        const num = parseInt(rawAns, 10);
        answerIndex = (!isNaN(num) && num >= 1 && num <= options.length) ? num - 1 : 0;
      }

      const reward = Math.max(10, parseInt(r[8], 10) || 100);
      const explanation = String(r[9] || '').trim() || '보건 교과 핵심 내용을 기억해 주세요.';

      parsed.push({
        category,
        type: isOx ? 'ox' : 'choice',
        question,
        options,
        answerIndex,
        reward,
        explanation
      });
    }

    if (parsed.length === 0) {
      window.App.toast('등록 가능한 유효한 문제를 찾지 못했습니다. 양식을 확인해 주세요.');
      return;
    }

    const addedCount = window.Store.addQuestionsBulk(parsed);
    window.App.toast(`✅ ${addedCount}개의 보건 문제가 일괄 등록되었습니다!`);
  }

  function downloadTemplateOrExport(rows, filename) {
    if (window.XLSX) {
      const ws = window.XLSX.utils.aoa_to_sheet(rows);
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, '보건문제은행');
      window.XLSX.writeFile(wb, filename + '.xlsx');
    } else {
      const csv = '\uFEFF' + rows.map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename + '.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  function exportCsv(state) {
    const header = ['학번', '이름', '레벨', '보유튼튼', '누적튼튼', '정답수', '총응답수', '정답률(%)'];
    const rows = Object.values(state.students).map((s) => {
      const acc = s.totalAnswered > 0 ? Math.round((s.correctCount / s.totalAnswered) * 100) : 0;
      return [s.studentNo, s.name, s.level, s.teunteun, s.totalEarned, s.correctCount, s.totalAnswered, acc];
    });
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `튼튼유니버스_학습평가_리포트_시즌${state.session.season}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function bindEvents(state) {
    document.querySelectorAll('[data-t-tab]').forEach((btn) => {
      btn.onclick = () => { activeTab = btn.dataset.tTab; window.App.render(); };
    });

    const saveSess = document.getElementById('btn-save-session');
    if (saveSess) {
      saveSess.onclick = () => {
        const patch = {
          className: document.getElementById('inp-class-name').value.trim() || '우리반 보건교실',
          pin: document.getElementById('inp-pin').value.trim() || '2026',
          gameMode: document.getElementById('sel-game-mode').value,
          activeCategory: document.getElementById('sel-active-category').value || '전체'
        };
        const tPinEl = document.getElementById('inp-teacher-pin');
        if (tPinEl && tPinEl.value.trim()) {
          patch.teacherPin = tPinEl.value.trim();
        }
        window.Store.updateSession(patch);
        window.App.toast('수업 세션 설정을 저장했습니다.');
      };
    }

    const feverBtn = document.getElementById('btn-toggle-fever');
    if (feverBtn) {
      feverBtn.onclick = () => {
        window.Store.updateSession({ feverMode: !state.session.feverMode });
        window.App.toast(!state.session.feverMode ? '🔥 피버 타임이 시작되었습니다! (튼튼 2배)' : '피버 타임이 종료되었습니다.');
      };
    }

    const allBonusBtn = document.getElementById('btn-all-bonus');
    if (allBonusBtn) {
      allBonusBtn.onclick = () => {
        window.Store.adjustAllTeunteun(100);
        window.App.toast('전체 학생에게 +100 튼튼을 지급했습니다!');
      };
    }

    document.querySelectorAll('[data-approve-sid]').forEach((btn) => {
      btn.onclick = () => {
        window.Store.approveCoupon(btn.dataset.approveSid, btn.dataset.approveRid);
        window.App.toast('쿠폰 교환을 승인했습니다.');
      };
    });

    // 문제 은행 엑셀 업로드/다운로드
    const dlTplBtn = document.getElementById('btn-download-q-template');
    if (dlTplBtn) {
      dlTplBtn.onclick = () => {
        const sampleRows = [
          ['영역', '유형', '문제', '보기1', '보기2', '보기3', '보기4', '정답', '보상', '해설'],
          ['응급처치', '객관식', '코피가 날 때 올바른 응급처치는?', '고개를 뒤로 젖힌다', '고개를 앞으로 숙이고 콧망울을 누른다', '누워서 쉰다', '찬물로 세수한다', '2', 120, '고개를 앞으로 숙여야 피가 목으로 넘어가지 않습니다.'],
          ['일상생활과 건강', 'OX', '손씻기는 비누로 30초 이상 씻는 것이 좋다.', '', '', '', '', 'O', 100, '흐르는 물에 비누로 30초 이상 씻어야 세균이 효과적으로 제거됩니다.']
        ];
        downloadTemplateOrExport(sampleRows, '튼튼유니버스_문제은행_양식');
        window.App.toast('문제은행 양식을 다운로드했습니다.');
      };
    }

    const expQBtn = document.getElementById('btn-export-q-excel');
    if (expQBtn) {
      expQBtn.onclick = () => {
        const rows = [
          ['영역', '유형', '문제', '보기1', '보기2', '보기3', '보기4', '정답', '보상', '해설'],
          ...state.questions.map((q) => {
            const isOx = q.type === 'ox';
            return [
              q.category,
              isOx ? 'OX' : '객관식',
              q.question,
              isOx ? '' : (q.options[0] || ''),
              isOx ? '' : (q.options[1] || ''),
              isOx ? '' : (q.options[2] || ''),
              isOx ? '' : (q.options[3] || ''),
              isOx ? (q.answerIndex === 0 ? 'O' : 'X') : String(q.answerIndex + 1),
              q.reward,
              q.explanation
            ];
          })
        ];
        downloadTemplateOrExport(rows, '튼튼유니버스_문제은행_전체');
        window.App.toast('현재 문제은행을 내보냈습니다.');
      };
    }

    const upQBtn = document.getElementById('btn-upload-q-excel');
    const upQInp = document.getElementById('inp-q-excel');
    if (upQBtn && upQInp) {
      upQBtn.onclick = () => upQInp.click();
      upQInp.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const ext = file.name.split('.').pop().toLowerCase();
        if (ext === 'csv') {
          const reader = new FileReader();
          reader.onload = (ev) => importQuestionsFromRows(parseCsvText(ev.target.result));
          reader.readAsText(file, 'UTF-8');
        } else {
          if (!window.XLSX) {
            window.App.toast('오프라인 상태에서는 CSV 파일만 업로드할 수 있습니다.');
            return;
          }
          const reader = new FileReader();
          reader.onload = (ev) => {
            const wb = window.XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
            const firstSheet = wb.Sheets[wb.SheetNames[0]];
            const rows = window.XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
            importQuestionsFromRows(rows);
          };
          reader.readAsArrayBuffer(file);
        }
        upQInp.value = '';
      };
    }

    // 문제 은행
    const nqTypeSel = document.getElementById('nq-type');
    if (nqTypeSel) {
      nqTypeSel.onchange = () => { newQType = nqTypeSel.value; window.App.render(); };
    }
    const qFilterSel = document.getElementById('sel-q-filter');
    if (qFilterSel) {
      qFilterSel.onchange = () => { questionFilter = qFilterSel.value; window.App.render(); };
    }
    const addQBtn = document.getElementById('btn-add-q');
    if (addQBtn) {
      addQBtn.onclick = () => {
        const question = document.getElementById('nq-question').value.trim();
        const category = document.getElementById('nq-cat').value;
        const reward = Number(document.getElementById('nq-reward').value) || 100;
        const explanation = document.getElementById('nq-exp').value.trim() || '보건 교과 핵심 내용을 기억해 주세요.';
        if (!question) {
          window.App.toast('문제 내용을 입력해 주세요.');
          return;
        }
        let options = [];
        let answerIndex = 0;
        if (newQType === 'ox') {
          options = ['O (그렇다)', 'X (아니다)'];
          answerIndex = Number(document.getElementById('nq-ox-ans').value);
        } else {
          options = [0, 1, 2, 3].map((i) => document.getElementById(`nq-opt-${i}`).value.trim() || `보기 ${i + 1}`);
          answerIndex = Number(document.getElementById('nq-ans').value);
        }
        window.Store.addQuestion({ category, type: newQType, question, options, answerIndex, reward, explanation });
        window.App.toast('새 보건 문제가 등록되었습니다!');
      };
    }

    document.querySelectorAll('[data-del-q]').forEach((btn) => {
      btn.onclick = () => {
        window.Store.deleteQuestion(btn.dataset.delQ);
        window.App.toast('문제를 삭제했습니다.');
      };
    });

    // 경제/레벨 관리
    document.querySelectorAll('[data-adj-sid]').forEach((btn) => {
      btn.onclick = () => {
        const amt = Number(btn.dataset.adjAmt);
        window.Store.adjustTeunteun(btn.dataset.adjSid, amt);
        window.App.toast(`${amt > 0 ? '+' : ''}${amt} 튼튼 반영 완료`);
      };
    });

    const addCpBtn = document.getElementById('btn-add-cp');
    if (addCpBtn) {
      addCpBtn.onclick = () => {
        const name = document.getElementById('nc-name').value.trim();
        const price = Number(document.getElementById('nc-price').value) || 500;
        if (!name) { window.App.toast('쿠폰 이름을 입력해 주세요.'); return; }
        window.Store.addCoupon({ name, icon: '🎁', price, description: '선생님이 등록한 학급 보상 쿠폰' });
        window.App.toast('학급 쿠폰이 추가되었습니다.');
      };
    }

    document.querySelectorAll('[data-del-cp]').forEach((btn) => {
      btn.onclick = () => {
        window.Store.deleteCoupon(btn.dataset.delCp);
        window.App.toast('쿠폰을 삭제했습니다.');
      };
    });

    const saveLvBtn = document.getElementById('btn-save-levels');
    if (saveLvBtn) {
      saveLvBtn.onclick = () => {
        const updated = state.levels.map((l, idx) => {
          const tEl = document.querySelector(`[data-lv-title="${idx}"]`);
          const cEl = document.querySelector(`[data-lv-cost="${idx}"]`);
          return {
            ...l,
            title: tEl ? tEl.value.trim() || l.title : l.title,
            costToNext: cEl ? Math.max(0, Number(cEl.value) || 0) : l.costToNext
          };
        });
        window.Store.updateLevels(updated);
        window.App.toast('레벨 테이블이 저장되었습니다.');
      };
    }

    const resetSeasonBtn = document.getElementById('btn-reset-season');
    if (resetSeasonBtn) {
      resetSeasonBtn.onclick = () => {
        if (confirm('새 시즌을 시작할까요? 학생들의 보유 튼튼과 현재 레벨이 초기화되며, 역대 최고 레벨 기록은 보존됩니다.')) {
          window.Store.resetSeason(true);
          window.App.toast('새 시즌이 시작되었습니다!');
        }
      };
    }

    const resetAllBtn = document.getElementById('btn-reset-all');
    if (resetAllBtn) {
      resetAllBtn.onclick = () => {
        if (confirm('모든 데이터를 초기 데모 상태로 되돌릴까요?')) {
          window.Store.resetAllDemoData();
          window.App.toast('초기화되었습니다.');
        }
      };
    }

    const csvBtn = document.getElementById('btn-export-csv');
    if (csvBtn) {
      csvBtn.onclick = () => exportCsv(state);
    }
  }

  window.TeacherView = {
    render: () => {
      const state = window.Store.getState();
      const topBar = document.getElementById('top-bar');
      topBar.classList.remove('hidden');
      topBar.innerHTML = renderHud(state);

      const main = document.getElementById('main-content');
      let bodyHtml = '';
      if (activeTab === 'session') bodyHtml = renderSessionTab(state);
      else if (activeTab === 'questions') bodyHtml = renderQuestionsTab(state);
      else if (activeTab === 'economy') bodyHtml = renderEconomyTab(state);
      else if (activeTab === 'reports') bodyHtml = renderReportsTab(state);

      main.innerHTML = renderTabs(state) + bodyHtml;
      bindEvents(state);
    }
  };
})();
