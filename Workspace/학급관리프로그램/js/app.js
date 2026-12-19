// 앱 라우팅, 랜딩 화면, 토스트 및 모달 관리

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

  function renderLanding() {
    const state = window.Store.getState();
    const topBar = document.getElementById('top-bar');
    topBar.classList.add('hidden');
    topBar.innerHTML = '';

    const demoStudents = Object.values(state.students).slice(0, 4);

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="landing-wrap">
        <div class="landing-hero">
          <div class="hero-inner">
            <img src="assets/teacher-badge.jpg" alt="보건쌤 심학초 엠블럼" class="hero-badge-img" />
            <div>
              <h1>💙 튼튼유니버스</h1>
              <p>보건 문제를 풀고 <strong>튼튼</strong>을 벌어 레벨을 올리는 우리반 학습평가 게임</p>
            </div>
          </div>
        </div>

        <div class="role-grid">
          <div class="card">
            <div class="card-title">🎒 학생으로 입장하기</div>
            <div class="form-group">
              <label>방 코드 (PIN)</label>
              <input id="login-pin" class="input" value="${state.session.pin}" placeholder="선생님이 알려준 4자리 코드" />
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

          <div class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div class="card-title">👩‍🏫 교사 관리 대시보드</div>
              <div class="teacher-mascot-box">
                <img src="assets/teacher-char.jpg" alt="보건쌤 캐릭터" class="teacher-mascot-img" />
                <p style="color: var(--text-muted); font-size: 0.9rem; margin: 0;">
                  수업 세션(PIN) 운영, 보건 문제 출제·엑셀 업로드, 피버 타임(튼튼 2배) 발동 및 학습평가 리포트를 관리합니다.
                </p>
              </div>
              <div style="background: var(--surface-alt); padding: 12px 14px; border-radius: 10px; font-size: 0.88rem; margin-bottom: 18px;">
                <div>📌 현재 학급: <strong>${state.session.className}</strong></div>
                <div>🔑 입장 코드: <strong>${state.session.pin}</strong></div>
                <div>📚 등록 문제: <strong>${state.questions.length}문항</strong></div>
              </div>
            </div>
            <button class="btn btn-secondary btn-lg" id="btn-teacher-login">교사 대시보드 열기 →</button>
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

    document.getElementById('btn-teacher-login').onclick = () => {
      currentRole = 'teacher';
      currentStudentId = null;
      render();
    };
  }

  function render() {
    if (currentRole === 'student' && currentStudentId) {
      window.StudentView.render(currentStudentId);
    } else if (currentRole === 'teacher') {
      window.TeacherView.render();
    } else {
      renderLanding();
    }
  }

  function logout() {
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
  });
})();
