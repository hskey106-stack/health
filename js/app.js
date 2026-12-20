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
    document.body.classList.add('landing-mode');

    const isCloud = window.Store.isCloudEnabled();

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="landing-fullscreen">
        <div class="landing-canvas">
          <div class="landing-login-slot">
            <div class="landing-login-card">
              <div class="card-title" style="margin-bottom: 12px;">
                <span>🎒 학생으로 입장하기</span>
                <span class="badge ${isCloud ? 'badge-green' : 'badge-blue'}">
                  ${isCloud ? '☁️ 실시간 학급 연동' : '💻 로컬 모드'}
                </span>
              </div>
              <div class="form-group">
                <label>방 코드 (PIN)</label>
                <input id="login-pin" class="input" value="${state.session.pin}" placeholder="선생님이 알려준 코드" />
              </div>
              <div class="form-group">
                <label>번호</label>
                <input id="login-no" class="input" placeholder="예: 1" />
              </div>
              <div class="form-group">
                <label>이름</label>
                <input id="login-name" class="input" placeholder="예: 박보건(반드시 자신의 이름을 입력하세요)" />
              </div>
              <button class="btn btn-primary btn-lg" id="btn-student-login" style="margin-top: 4px;">게임 입장하기 →</button>
            </div>

            <button id="btn-teacher-login" class="landing-teacher-link">
              👩‍🏫 교사 전용 로그인
            </button>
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

    document.getElementById('btn-teacher-login').onclick = openTeacherLoginModal;
  }

  function render() {
    if (currentRole === 'student' && currentStudentId) {
      document.body.classList.remove('landing-mode');
      window.StudentView.render(currentStudentId);
    } else if (currentRole === 'teacher') {
      if (!window.Store.isTeacherAuthenticated()) {
        currentRole = null;
        renderLanding();
        openTeacherLoginModal();
        return;
      }
      document.body.classList.remove('landing-mode');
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
