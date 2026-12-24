(function () {
  'use strict';

  var SUPPORT_EMAIL = 'cityguide.support.eg@gmail.com';

  function announce(el, text) {
    if (!el) return;
    el.hidden = false;
    el.textContent = text;
  }

  function copyText(text, statusEl, okMsg, failMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        announce(statusEl, okMsg);
      }).catch(function () {
        announce(statusEl, failMsg);
      });
    } else {
      announce(statusEl, failMsg);
    }
  }

  // Copy-email buttons across pages
  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
      var target = document.getElementById(btn.getAttribute('data-status-target') || '');
      copyText(
        SUPPORT_EMAIL,
        target,
        lang === 'en'
          ? 'Support email copied: ' + SUPPORT_EMAIL
          : 'تم نسخ بريد الدعم: ' + SUPPORT_EMAIL,
        lang === 'en'
          ? 'Please copy the address manually: ' + SUPPORT_EMAIL
          : 'يرجى نسخ البريد يدويًا: ' + SUPPORT_EMAIL
      );
    });
  });

  // Account deletion request builder (no credentials collected; generates verified email request)
  var form = document.getElementById('deletion-request-form');
  if (!form) return;

  var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
  var statusEl = document.getElementById('deletion-form-status');
  var previewEl = document.getElementById('deletion-template-preview');
  var copyTemplateBtn = document.getElementById('copy-request-btn');

  function buildRequestPayload() {
    var email = (document.getElementById('account-email').value || '').trim();
    var method = (document.getElementById('signin-method').value || '').trim();
    var scope = (document.getElementById('request-scope').value || '').trim();
    var username = (document.getElementById('public-username').value || '').trim();
    var details = (document.getElementById('extra-details').value || '').trim();

    if (lang === 'en') {
      var subjectEn = scope === 'listing-personal-data'
        ? 'City Guide — Request to Remove Personal Details from Published Listing'
        : 'City Guide — Permanent Account Deletion Request';
      var bodyEn = [
        'Hello City Guide Support Team,',
        '',
        'I am submitting the following verified data/account request for City Guide (com.hadayek.guide):',
        '- Request type: ' + (scope === 'listing-personal-data'
          ? 'Remove personal details from a published directory listing'
          : 'Permanently delete my City Guide account and associated personal data'),
        '- Registered account email: ' + email,
        '- Sign-in method: ' + method,
        username ? '- Public username (if known): ' + username : null,
        details ? '- Additional details: ' + details : null,
        '',
        'I am sending this request from my registered email address and confirm that I am ready to reply to your ownership verification email before the request is executed.',
        '(Note: No password or verification code is included.)'
      ].filter(Boolean).join('\n');
      return { subject: subjectEn, body: bodyEn };
    }

    var subjectAr = scope === 'listing-personal-data'
      ? 'دليل المدينة — طلب إزالة بيانات شخصية من نشاط منشور'
      : 'دليل المدينة — طلب حذف نهائي للحساب';
    var bodyAr = [
      'مرحبًا فريق دعم دليل المدينة،',
      '',
      'أتقدم بالطلب التالي بخصوص حسابي في تطبيق دليل المدينة / City Guide (com.hadayek.guide):',
      '- نوع الطلب: ' + (scope === 'listing-personal-data'
        ? 'إزالة بيانات شخصية من نشاط منشور في الدليل'
        : 'حذف نهائي لحسابي في دليل المدينة وجميع البيانات الشخصية المرتبطة به'),
      '- البريد الإلكتروني المسجّل في الحساب: ' + email,
      '- طريقة تسجيل الدخول: ' + method,
      username ? '- اسم المستخدم العام (إن وجد): ' + username : null,
      details ? '- تفاصيل إضافية: ' + details : null,
      '',
      'أرسل هذا الطلب من بريدي الإلكتروني المسجّل وأؤكد استعدادي للرد على رسالة التحقق من الملكية قبل تنفيذ الحذف.',
      '(ملاحظة: لم يتم تضمين أي كلمة مرور أو رموز تحقق.)'
    ].filter(Boolean).join('\n');
    return { subject: subjectAr, body: bodyAr };
  }

  function validateForm() {
    if (!form.checkValidity()) {
      form.reportValidity();
      announce(
        statusEl,
        lang === 'en'
          ? 'Please complete the required fields and confirm the verification notice first.'
          : 'يرجى استكمال الحقول المطلوبة وتأكيد إقرار التحقق من الهوية أولًا.'
      );
      return false;
    }
    return true;
  }

  function showPreview(payload) {
    if (!previewEl) return;
    previewEl.hidden = false;
    previewEl.textContent =
      (lang === 'en' ? 'To: ' : 'إلى: ') + SUPPORT_EMAIL + '\n' +
      (lang === 'en' ? 'Subject: ' : 'الموضوع: ') + payload.subject + '\n\n' +
      payload.body;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!validateForm()) return;
    var payload = buildRequestPayload();
    showPreview(payload);
    var mailto = 'mailto:' + SUPPORT_EMAIL +
      '?subject=' + encodeURIComponent(payload.subject) +
      '&body=' + encodeURIComponent(payload.body);
    announce(
      statusEl,
      lang === 'en'
        ? 'Your email app is opening with the prepared request. Send it from your registered email address, or copy the text below if no email app opens.'
        : 'جارٍ فتح تطبيق البريد الإلكتروني بالرسالة الجاهزة. أرسلها من بريدك المسجّل في التطبيق، أو انسخ النص أدناه إذا لم يفتح تطبيق البريد تلقائيًا.'
    );
    window.location.href = mailto;
  });

  if (copyTemplateBtn) {
    copyTemplateBtn.addEventListener('click', function () {
      if (!validateForm()) return;
      var payload = buildRequestPayload();
      showPreview(payload);
      var fullText =
        (lang === 'en' ? 'To: ' : 'إلى: ') + SUPPORT_EMAIL + '\n' +
        (lang === 'en' ? 'Subject: ' : 'الموضوع: ') + payload.subject + '\n\n' +
        payload.body;
      copyText(
        fullText,
        statusEl,
        lang === 'en'
          ? 'Request text copied. Send it from your registered email address to ' + SUPPORT_EMAIL + '.'
          : 'تم نسخ نص الطلب. أرسله من بريدك الإلكتروني المسجّل إلى ' + SUPPORT_EMAIL + '.',
        lang === 'en'
          ? 'Select and copy the prepared request text shown below, then send it to ' + SUPPORT_EMAIL + '.'
          : 'يمكنك تحديد ونسخ نص الطلب الظاهر أدناه وإرساله إلى ' + SUPPORT_EMAIL + '.'
      );
    });
  }
})();
