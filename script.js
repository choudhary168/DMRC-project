// ===========================================================
// DMRC IT Helpdesk — form behaviour
// ===========================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Dependent dropdown: System Module -> Issue Request ---------- */
  const ISSUE_OPTIONS = {
    application: [
      'OS (Windows/others) installation, (Software)',
      'Application error / crash',
      'Access request',
      'Password reset'
    ],
    hardware: [
      'Desktop / laptop not working',
      'Printer / scanner issue',
      'Peripheral replacement (mouse, keyboard, etc.)',
      'New hardware request'
    ],
    network: [
      'No network connectivity',
      'Slow network / intermittent drops',
      'New network port request',
      'Wi-Fi access issue'
    ],
    security: [
      'DMZ / firewall access request',
      'VPN access issue',
      'Suspicious activity / phishing',
      'Security certificate issue'
    ],
    other: [
      'General query',
      'Feedback / suggestion',
      'Something else'
    ]
  };

  const systemModule = document.getElementById('systemModule');
  const issueRequest = document.getElementById('issueRequest');

  systemModule.addEventListener('change', () => {
    const opts = ISSUE_OPTIONS[systemModule.value] || [];
    issueRequest.innerHTML = '<option value="" disabled selected>Select issue type</option>';
    opts.forEach(opt => {
      const el = document.createElement('option');
      el.value = opt;
      el.textContent = opt;
      issueRequest.appendChild(el);
    });
    issueRequest.disabled = opts.length === 0;
    clearFieldError(systemModule);
  });

  /* ---------- Character counter for description ---------- */
  const issueDesc = document.getElementById('issueDesc');
  const descCount = document.getElementById('descCount');
  issueDesc.addEventListener('input', () => {
    descCount.textContent = issueDesc.value.length;
  });

  /* ---------- Drag & drop file upload ---------- */
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('fileInput');
  const fileList = document.getElementById('fileList');
  let attachedFiles = [];

  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });

  ['dragenter', 'dragover'].forEach(evt => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    handleFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener('change', () => handleFiles(fileInput.files));

  function handleFiles(files) {
    Array.from(files).forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        alert(`"${file.name}" is larger than 5 MB and was not added.`);
        return;
      }
      attachedFiles.push(file);
      renderFileList();
    });
    fileInput.value = '';
  }

  function renderFileList() {
    fileList.innerHTML = '';
    attachedFiles.forEach((file, idx) => {
      const li = document.createElement('li');
      const sizeKb = (file.size / 1024).toFixed(0);
      li.innerHTML = `<span>📎 ${escapeHtml(file.name)} · ${sizeKb} KB</span>`;
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.setAttribute('aria-label', `Remove ${file.name}`);
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', () => {
        attachedFiles.splice(idx, 1);
        renderFileList();
      });
      li.appendChild(removeBtn);
      fileList.appendChild(li);
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------- Captcha ---------- */
  const captchaCode = document.getElementById('captchaCode');
  const captchaRefresh = document.getElementById('captchaRefresh');
  const captchaInput = document.getElementById('captchaInput');
  const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function generateCaptcha() {
    let code = '';
    for (let i = 0; i < 5; i++) code += CHARS[Math.floor(Math.random() * CHARS.length)];
    captchaCode.textContent = code;
    captchaCode.dataset.value = code;
    captchaInput.value = '';
  }
  generateCaptcha();
  captchaRefresh.addEventListener('click', generateCaptcha);

  /* ---------- Validation helpers ---------- */
  function setFieldError(input, hasError) {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('field--error', hasError);
  }
  function clearFieldError(input) {
    setFieldError(input, false);
  }

  document.querySelectorAll('input, select, textarea').forEach(input => {
    input.addEventListener('input', () => clearFieldError(input));
    input.addEventListener('change', () => clearFieldError(input));
  });

  /* ---------- Submit ---------- */
  const form = document.getElementById('ticketForm');
  const successModal = document.getElementById('successModal');
  const ticketIdEl = document.getElementById('ticketId');
  const modalClose = document.getElementById('modalClose');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    let allValid = true;

    // Required text/select/textarea fields
    const requiredFields = form.querySelectorAll('[required]');
    requiredFields.forEach(input => {
      let valid = input.value.trim().length > 0;

      if (input.id === 'mobile' && valid) {
        valid = /^[6-9]\d{9}$/.test(input.value.trim());
      }
      if (input.id === 'email' && valid) {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      }
      if (input.id === 'captchaInput' && valid) {
        valid = input.value.trim().toUpperCase() === captchaCode.dataset.value;
      }

      setFieldError(input, !valid);
      if (!valid) {
        allValid = false;
        if (!firstInvalid) firstInvalid = input;
      }
    });

    if (!allValid) {
      firstInvalid.focus({ preventScroll: false });
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Mock ticket creation
    const ticketId = 'TCK-' + Math.floor(100000 + Math.random() * 900000);
    ticketIdEl.textContent = ticketId;
    successModal.hidden = false;
  });

  modalClose.addEventListener('click', () => {
    successModal.hidden = true;
    form.reset();
    issueRequest.innerHTML = '<option value="" disabled selected>Select module first</option>';
    issueRequest.disabled = true;
    descCount.textContent = '0';
    attachedFiles = [];
    renderFileList();
    generateCaptcha();
    document.querySelectorAll('.field--error').forEach(f => f.classList.remove('field--error'));
  });

  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) modalClose.click();
  });

  document.getElementById('saveDraft').addEventListener('click', () => {
    alert('Draft saved locally. (Wire this up to your backend/localStorage as needed.)');
  });

});
