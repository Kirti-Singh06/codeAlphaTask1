/* ==========================================================
   CityCare Hospital — Unified Logic for All Pages
   Author: Amit Shukla
   Description: Handles appointments, AI assistant, queue, and dashboard
   ========================================================== */

(() => {
  'use strict';

  /* ---------------------- CONSTANTS ---------------------- */
  const STORAGE_KEYS = {
    PATIENTS: 'citycare_patients',
    DOCTORS: 'citycare_doctors',
    TOKEN: 'citycare_next_token'
  };

  /* ---------------------- HELPERS ------------------------ */
  const $ = id => document.getElementById(id);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const getYear = () => new Date().getFullYear();

  const loadPatients = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.PATIENTS) || '[]');
  const savePatients = patients => localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));

  const getNextToken = () => {
    let token = parseInt(localStorage.getItem(STORAGE_KEYS.TOKEN) || '100');
    token++;
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    return token;
  };

  /* ---------------------- DOCTOR DATA --------------------- */
  const defaultDoctors = [
    { name: 'Dr. Anjali Mehra', dept: 'Cardiology' },
    { name: 'Dr. Rajesh Kumar', dept: 'Neurology' },
    { name: 'Dr. Priya Singh', dept: 'Pediatrics' },
    { name: 'Dr. Sameer Patel', dept: 'Orthopedics' },
    { name: 'Dr. Kavita Rao', dept: 'Dermatology' }
  ];

  const ensureDoctors = () => {
    if (!localStorage.getItem(STORAGE_KEYS.DOCTORS)) {
      localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(defaultDoctors));
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCTORS));
  };

  /* ==========================================================
     APPOINTMENT PAGE
  ========================================================== */
  function initAppointment() {
    const doctors = ensureDoctors();
    const departments = [...new Set(doctors.map(d => d.dept))];
    const depSelect = $('ap_department');
    const docSelect = $('ap_doctor');
    const form = $('appointmentForm');
    const resultBox = $('appointmentResult');

    // populate departments
    if (depSelect) {
      depSelect.innerHTML = `<option value="">-- Select Department --</option>` +
        departments.map(d => `<option value="${d}">${d}</option>`).join('');
    }

    // update doctors based on department
    if (depSelect && docSelect) {
      depSelect.addEventListener('change', () => {
        const selected = depSelect.value;
        const filtered = doctors.filter(doc => doc.dept === selected);
        docSelect.innerHTML = `<option value="">-- Select Doctor --</option>` +
          filtered.map(doc => `<option value="${doc.name}">${doc.name}</option>`).join('');
      });
    }

    // auto-fill day from date
    const dateEl = $('ap_date');
    const dayEl = $('ap_day');
    if (dateEl && dayEl) {
      dateEl.addEventListener('change', () => {
        const date = new Date(dateEl.value);
        dayEl.value = isNaN(date) ? '' : date.toLocaleDateString(undefined, { weekday: 'long' });
      });
    }

    // submit form
    form?.addEventListener('submit', e => {
      e.preventDefault();
      const token = getNextToken();

      const patient = {
        token,
        name: $('ap_name').value.trim(),
        address: $('ap_address').value.trim(),
        age: $('ap_age').value,
        blood: $('ap_blood').value,
        gender: $('ap_gender').value,
        phone: $('ap_phone').value.trim(),
        email: $('ap_email').value,
        department: $('ap_department').value,
        doctor: $('ap_doctor').value,
        date: $('ap_date').value,
        time: $('ap_time').value,
        day: $('ap_day').value,
        notes: $('ap_notes').value.trim(),
        status: 'Waiting',
        createdAt: new Date().toISOString(),
        ai: null
      };

      if (!patient.name || !patient.phone || !patient.department || !patient.doctor) {
        alert("Please fill all required fields.");
        return;
      }

      const patients = loadPatients();
      patients.push(patient);
      savePatients(patients);

      resultBox.classList.remove('hidden');
      resultBox.innerHTML = `
        <h3>✅ Appointment Confirmed</h3>
        <p><strong>Token #${token}</strong> generated successfully.</p>
        <p>${patient.name} — ${patient.department} (${patient.doctor})</p>
        <p>${patient.date} (${patient.day}) at ${patient.time}</p>
        <p class="muted">Proceed to <a href="ai.html">AI Assistant</a> for pre-consultation.</p>
      `;

      form.reset();
    });
  }

  /* ==========================================================
     AI ASSISTANT PAGE
  ========================================================== */
  function initAI() {
    const regCheck = $('reg-check');
    const aiChat = $('ai-chat');
    const regYes = $('ai_reg_yes');
    const aiLog = $('ai_log');
    const aiForm = $('ai_form');
    const aiInput = $('ai_input');
    const aiFile = $('ai_file');

    if (!regYes) return;

    regYes.addEventListener('click', () => {
      regCheck.classList.add('hidden');
      aiChat.classList.remove('hidden');
      appendAI("👋 Hello! Please enter your *registered name* or *token number* to begin.");
    });

    let currentPatient = null;
    let step = 0;
    const answers = {};

    const questions = [
      { key: 'symptoms', q: 'What symptoms are you experiencing?' },
      { key: 'duration', q: 'For how long have you had these symptoms?' },
      { key: 'diet', q: 'Describe your daily diet briefly.' },
      { key: 'allergies', q: 'Do you have any known allergies?' },
      { key: 'prescriptions', q: 'Are you currently taking any medicines?' },
      { key: 'emergency', q: 'Is this an emergency? (Yes / No)' },
    ];

    aiForm?.addEventListener('submit', e => {
      e.preventDefault();
      const input = aiInput.value.trim();
      if (!input) return;
      appendUser(input);

      if (!currentPatient) {
        const patients = loadPatients();
        const tokenNum = parseInt(input);
        currentPatient = patients.find(p => p.token === tokenNum) ||
                         patients.find(p => p.name.toLowerCase() === input.toLowerCase());

        if (!currentPatient) {
          appendAI("❌ No record found. Please check your name or token.");
          return;
        }

        appendAI(`✅ Welcome ${currentPatient.name}! Let's start your quick pre-consultation.`);
        askNext();
        aiInput.value = '';
        return;
      }

      answers[questions[step].key] = input;
      step++;
      if (step < questions.length) askNext();
      else finishAI();
      aiInput.value = '';
    });

    aiFile?.addEventListener('change', () => {
      const file = aiFile.files[0];
      if (file) appendAI(`📎 File "${file.name}" attached for doctor review.`);
    });

    function askNext() {
      appendAI(questions[step].q);
    }

    function finishAI() {
      const patients = loadPatients();
      const idx = patients.findIndex(p => p.token === currentPatient.token);
      if (idx < 0) return;

      patients[idx].ai = {
        ...answers,
        summary: `Symptoms: ${answers.symptoms || '-'}, Duration: ${answers.duration || '-'}, Diet: ${answers.diet || '-'}, Allergies: ${answers.allergies || '-'}, Prescriptions: ${answers.prescriptions || '-'}, Emergency: ${answers.emergency || 'No'}`,
      };

      savePatients(patients);

      appendAI("✅ Your AI pre-consultation summary has been saved.");
      appendAI("🧾 Summary: " + patients[idx].ai.summary);
    }

    function appendAI(msg) {
      const div = document.createElement('div');
      div.className = 'ai-msg ai';
      div.textContent = msg;
      aiLog.appendChild(div);
      aiLog.scrollTop = aiLog.scrollHeight;
    }
    function appendUser(msg) {
      const div = document.createElement('div');
      div.className = 'ai-msg user';
      div.textContent = msg;
      aiLog.appendChild(div);
      aiLog.scrollTop = aiLog.scrollHeight;
    }
  }

  /* ==========================================================
     LIVE QUEUE PAGE
  ========================================================== */
  function initLiveQueue() {
    const tbody = $('queue_body');
    if (!tbody) return;

    const render = () => {
      const patients = loadPatients().sort((a, b) => a.token - b.token);
      if (!patients.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="muted">No appointments yet.</td></tr>`;
        return;
      }

      tbody.innerHTML = patients.map(p => `
        <tr>
          <td>#${p.token}</td>
          <td>${p.name}</td>
          <td>${p.department}</td>
          <td>${p.doctor}</td>
          <td>${p.status}</td>
          <td>${p.date}</td>
          <td>${p.time}</td>
        </tr>
      `).join('');
    };

    render();
    setInterval(render, 8000);
  }

  /* ==========================================================
     DOCTOR DASHBOARD PAGE
  ========================================================== */
  function initDashboard() {
    const tbody = $('dashboard_body');
    if (!tbody) return;

    const render = () => {
      const patients = loadPatients().sort((a, b) => a.token - b.token);
      tbody.innerHTML = patients.map(p => `
        <tr>
          <td>#${p.token}</td>
          <td>${p.name}</td>
          <td>${p.age}</td>
          <td>${p.gender}</td>
          <td>${p.phone}</td>
          <td>${p.department}</td>
          <td>${p.doctor}</td>
          <td>${p.date} / ${p.time}</td>
          <td>${p.ai?.summary || '—'}</td>
          <td>${p.status}</td>
        </tr>
      `).join('');
    };

    render();
    setInterval(render, 8000);
  }

  /* ==========================================================
     MAIN INITIALIZATION
  ========================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    const pageId = document.body.id;
    ensureDoctors();

    if (pageId === 'page-appointment') initAppointment();
    if (pageId === 'page-ai') initAI();
    if (pageId === 'page-livequeue') initLiveQueue();
    if (pageId === 'page-dashboard') initDashboard();

    // footer year
    $$('#year-home, #year-appoint, #year-ai, #year-live, #year-dash').forEach(el => {
      if (el) el.textContent = getYear();
    });
  });
})();
