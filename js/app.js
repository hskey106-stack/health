// 앱 라우팅, 랜딩 화면, 교사 인증 모달, 토스트 관리

(function () {
  let currentRole = null; // null | 'student' | 'teacher'
  let currentStudentId = null;

  function toast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2800);
  }

  function showModal(html) {
    const backdrop = document.getElementById('modal-backdrop');
    const box = document.getElementById('modal-box');
    box.innerHTML = html;
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function openTeacherLoginModal() {
    if (window.Store.isTeacherAuthenticated()) {
      currentRole = 'teacher';
      currentStudentId = null;
      render();
      return;
    }

    const isCloud = window.Store.isCloudEnabled();
    showModal(`
      <div>
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:14px;">
          <img src="assets/teacher-char.jpg" alt="보건쌤" class="feedback-char-img" />
          <div>
            <h3 style="font-size:1.2rem; font-weight:900;">👩‍🏫 교사 전용 로그인</h3>
            <p style="font-size:0.85rem; color:var(--text-muted); margin:0;">
              ${isCloud ? 'Supabase 교사 계정으로 로그인하세요.' : '교사 비밀번호를 입력하세요. (기본값: teacher1234)'}
            </p>
          </div>
        </div>
        ${isCloud ? `
          <div class="form-group">
            <label>교사 이메일</label>
            <input id="t-login-email" type="email" class="input" placeholder="teacher@school.kr" />
          </div>
        ` : ''}
        <div class="form-group">
          <label>비밀번호</label>
          <input id="t-login-pw" type="password" class="input" placeholder="비밀번호 입력" />
        </div>
        <div id="t-login-err" style="color:var(--danger); font-size:0.85rem; font-weight:700; margin-bottom:10px;"></div>
        <div style="display:flex; gap:8px; justify-content:flex-end;">
          <button class="btn btn-outline" onclick="window.App.closeModal()">취소</button>
          <button class="btn btn-primary" id="btn-t-login-submit">로그인</button>
        </div>
      </div>
    `);

    const submitBtn = document.getElementById('btn-t-login-submit');
    const pwInput = document.getElementById('t-login-pw');
    const handleSubmit = async () => {
      const email = isCloud ? document.getElementById('t-login-email').value.trim() : '';
      const pw = pwInput.value;
      submitBtn.disabled = true;
      submitBtn.textContent = '확인 중...';
      const res = await window.Store.signInTeacher(email, pw);
      if (!res.ok) {
        document.getElementById('t-login-err').textContent = res.error;
        submitBtn.disabled = false;
        submitBtn.textContent = '로그인';
        return;
      }
      closeModal();
      currentRole = 'teacher';
      currentStudentId = null;
      toast('교사 대시보드에 로그인했습니다.');
      render();
    };

    submitBtn.onclick = handleSubmit;
    pwInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSubmit();
    });
    setTimeout(() => (isCloud ? document.getElementById('t-login-email') : pwInput).focus(), 50);
  }

  function renderLanding() {
    const state = window.Store.getState();
    const topBar = document.getElementById('top-bar');
    topBar.classList.add('hidden');
    topBar.innerHTML = '';

    const isCloud = window.Store.isCloudEnabled();
    const demoStudents = !isCloud ? Object.values(state.students).slice(0, 4) : [];

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="landing-wrap" style="max-width: 940px;">
        <div class="landing-hero">
          <div class="hero-inner">
            <img src="assets/teacher-badge.jpg" alt="보건쌤 심학초 엠블럼" class="hero-badge-img" />
            <div>
              <h1>💙 튼튼유니버스</h1>
              <p>보건 문제를 풀고 <strong>튼튼</strong>을 벌어 레벨을 올리는 우리반 학습평가 게임</p>
            </div>
          </div>
        </div>

        <div class="supporters-banner">
          <img src="assets/characters/supporters-group.png" alt="노담튼튼서포터즈 친구들" class="supporters-banner-img" />
          <span class="supporters-caption">✨ 노담튼튼서포터즈 친구들과 함께 건강 퀴즈에 도전해요!</span>
        </div>

        <div class="landing-stage">
          <div class="char-side-col">
            <div class="char-card">
              <img src="assets/characters/nodam-ping.jpg" alt="노담핑" />
              <div class="char-card-name">💖 노담핑</div>
              <div class="char-card-bubble">"오늘도 튼튼 모아볼까?"</div>
            </div>
            <div class="char-card">
              <img src="assets/characters/teunteuni.jpg" alt="튼트니" />
              <div class="char-card-name">💚 튼트니</div>
              <div class="char-card-bubble">"연속 정답이면 보너스!"</div>
            </div>
          </div>

          <div style="text-align: left;">
            <div class="card">
              <div class="card-title">
                <span>🎒 학생으로 입장하기</span>
                <span class="badge ${isCloud ? 'badge-green' : 'badge-blue'}">
                  ${isCloud ? '☁️ 실시간 학급 연동' : '💻 로컬 모드'}
                </span>
              </div>
              <div class="form-group">
                <label>방 코드 (PIN)</label>
                <input id="login-pin" class="input" value="${state.session.pin}" placeholder="선생님이 알려준 코드" />
              </div>
              <div class="grid-2" style="gap: 10px;">
                <div class="form-group">
                  <label>학번 / 번호</label>
                  <input id="login-no" class="input" placeholder="예: 103" />
                </div>
                <div class="form-group">
                  <label>이름</label>
                  <input id="login-name" class="input" placeholder="예: 박보건" />
                </div>
              </div>
              <button class="btn btn-primary btn-lg" id="btn-student-login">게임 입장하기 →</button>

              ${demoStudents.length > 0 ? `
                <div style="margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--border);">
                  <div style="font-size: 0.82rem; color: var(--text-muted); font-weight: 700; margin-bottom: 8px;">⚡ 빠른 체험 (기존 학생 선택)</div>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${demoStudents.map((s) => `
                      <button class="btn btn-outline btn-sm" data-quick-sid="${s.id}">
                        ${s.equippedAvatar || '🌱'} ${s.studentNo} ${s.name} (Lv.${s.level})
                      </button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>

            <div style="text-align: center; margin-top: 16px;">
              <button id="btn-teacher-login" style="background:none; border:none; color:var(--text-muted); font-size:0.84rem; cursor:pointer; text-decoration:underline;">
                👩‍🏫 교사 전용 로그인
              </button>
            </div>
          </div>

          <div class="char-side-col">
            <div class="char-card">
              <img src="assets/characters/nodam-bear.png" alt="노담이" />
              <div class="char-card-name">🐻 노담이</div>
              <div class="char-card-bubble">"튼튼 모아 레벨업 하자!"</div>
            </div>
            <div class="char-card">
              <img src="assets/characters/damst.jpg" alt="담스트" />
              <div class="char-card-name">✋ 담스트</div>
              <div class="char-card-bubble">"건강 상식 마스터 도전!"</div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-student-login').onclick = () => {
      const pin = document.getElementById('login-pin').value;
      const no = document.getElementById('login-no').value;
      const name = document.getElementById('login-name').value;
      const res = window.Store.loginStudent(pin, no, name);
      if (!res.ok) {
        toast(res.error);
        return;
      }
      currentRole = 'student';
      currentStudentId = res.studentId;
      window.StudentView.resetSession();
      render();
    };

    document.querySelectorAll('[data-quick-sid]').forEach((btn) => {
      btn.onclick = () => {
        currentRole = 'student';
        currentStudentId = btn.dataset.quickSid;
        window.StudentView.resetSession();
        render();
      };
    });

    document.getElementById('btn-teacher-login').onclick = openTeacherLoginModal;
  }

  function render() {
    if (currentRole === 'student' && currentStudentId) {
      window.StudentView.render(currentStudentId);
    } else if (currentRole === 'teacher') {
      if (!window.Store.isTeacherAuthenticated()) {
        currentRole = null;
        renderLanding();
        openTeacherLoginModal();
        return;
      }
      window.TeacherView.render();
    } else {
      renderLanding();
    }
  }

  async function logout() {
    if (currentRole === 'teacher') {
      await window.Store.signOutTeacher();
    }
    currentRole = null;
    currentStudentId = null;
    render();
  }

  window.App = {
    render,
    logout,
    toast,
    showModal,
    closeModal
  };

  window.Store.subscribe(() => {
    render();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    render();
    const params = new URLSearchParams(window.location.search);
    if (params.get('teacher') === '1') {
      openTeacherLoginModal();
    }
  });
})();
