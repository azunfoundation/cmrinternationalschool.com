/**
 * CMR International School — Contact Form Handler
 * Formspree integration with real-time validation
 * Email: cmris@ymail.com
 *
 * Setup: Create a free account at https://formspree.io
 *        Create a new form, set the email to cmris@ymail.com
 *        Replace FORMSPREE_FORM_ID below with your form's ID
 */

'use strict';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xpwzjkob'; // Replace with your Formspree form ID

/* ============================================================
   FORM VALIDATION HELPERS
   ============================================================ */
const validators = {
  required: (val) => val.trim() !== '',
  email:    (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
  phone:    (val) => /^[6-9]\d{9}$/.test(val.replace(/\s/g, '')),
  minLength:(val, len) => val.trim().length >= len,
};

function showError(field, msg) {
  field.classList.add('error');
  field.classList.remove('success');
  const errEl = field.closest('.form-group')?.querySelector('.form-error');
  if (errEl) {
    errEl.textContent = msg;
    errEl.classList.add('show');
  }
}

function clearError(field) {
  field.classList.remove('error');
  field.closest('.form-group')?.querySelector('.form-error')?.classList.remove('show');
}

function markSuccess(field) {
  field.classList.add('success');
  field.classList.remove('error');
}

function validateField(field) {
  const name  = field.name;
  const value = field.value;
  let valid   = true;

  clearError(field);

  switch (name) {
    case 'name':
      if (!validators.required(value)) {
        showError(field, 'Please enter your full name.'); valid = false;
      } else if (!validators.minLength(value, 2)) {
        showError(field, 'Name must be at least 2 characters.'); valid = false;
      }
      break;
    case 'phone':
      if (!validators.required(value)) {
        showError(field, 'Please enter your phone number.'); valid = false;
      } else if (!validators.phone(value)) {
        showError(field, 'Please enter a valid 10-digit Indian mobile number.'); valid = false;
      }
      break;
    case 'email':
      if (value && !validators.email(value)) {
        showError(field, 'Please enter a valid email address.'); valid = false;
      }
      break;
    case 'message':
      if (value && !validators.minLength(value, 10)) {
        showError(field, 'Message must be at least 10 characters.'); valid = false;
      }
      break;
  }

  if (valid && value) markSuccess(field);
  return valid;
}


/* ============================================================
   FORM SUBMIT HANDLER
   ============================================================ */
function initContactForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  const submitBtn    = form.querySelector('[type="submit"]');
  const successMsg   = form.querySelector('.form-message--success');
  const errorMsg     = form.querySelector('.form-message--error');
  const btnText      = submitBtn?.querySelector('.btn-text');
  const btnSpinner   = submitBtn?.querySelector('.btn-spinner');

  // Real-time validation on blur
  form.querySelectorAll('.form-input, .form-textarea, .form-select, input, textarea, select').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all fields
    const fields = Array.from(form.querySelectorAll('input[name], textarea[name], select[name]'));
    const allValid = fields.map(f => validateField(f)).every(Boolean);
    if (!allValid) {
      // Focus first error
      form.querySelector('.error')?.focus();
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    if (btnText)    btnText.textContent = 'Sending…';
    if (successMsg) { successMsg.style.display = 'none'; }
    if (errorMsg)   { errorMsg.style.display   = 'none'; }

    try {
      const data = new FormData(form);
      // Add school identifier
      data.append('_subject', `Enquiry from ${data.get('name')} - CMR International School`);

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body:   data,
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        // Success
        form.reset();
        form.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(f => {
          f.classList.remove('success', 'error');
        });
        if (successMsg) successMsg.style.display = 'flex';
        if (submitBtn)  submitBtn.disabled = false;
        if (btnText)    btnText.textContent = submitBtn.dataset.defaultText || 'Send';

        // Scroll to success message
        successMsg?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Hide after 6 seconds
        setTimeout(() => { if (successMsg) successMsg.style.display = 'none'; }, 6000);
      } else {
        throw new Error('Server error');
      }
    } catch (err) {
      if (errorMsg)   errorMsg.style.display = 'flex';
      if (submitBtn)  submitBtn.disabled = false;
      if (btnText)    btnText.textContent = submitBtn?.dataset.defaultText || 'Send';
    }
  });
}

// Initialize all forms by their IDs
initContactForm('enquiryForm');
initContactForm('enquiryFormEl');
initContactForm('contactPageForm');
