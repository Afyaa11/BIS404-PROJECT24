// ONE MORE SCROLL? — JavaScript
// BIS 404 | Predictive Analytics
// هذا الملف مسؤول عن منطق الموقع والتفاعلات واللغتين.

// -----------------------------------------------------------------------------
// 01 | ربط عناصر الصفحة / DOM references
// -----------------------------------------------------------------------------
const $ = s => document.querySelector(s), app = $('#app');

// -----------------------------------------------------------------------------
// 02 | حالة التطبيق والمتغيرات المشتركة / Application state
// -----------------------------------------------------------------------------
let lang = 'en', page = 'home', name = '', answers = [], step = 0, consent = false, round = 0, challenge = -1, saved = false;

// -----------------------------------------------------------------------------
// 03 | اختيار النص حسب اللغة / Translation helper
// -----------------------------------------------------------------------------
const t = (e, a) => lang === 'ar' ? a : e;

// -----------------------------------------------------------------------------
// 04 | حماية النص المدخل عند عرضه / HTML escaping
// -----------------------------------------------------------------------------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// -----------------------------------------------------------------------------
// 05 | بنك أسئلة الاختبار باللغتين / Quiz questions
// -----------------------------------------------------------------------------
const questions = [['How many hours do you spend on social media daily?', 'كم ساعة تقضي على التواصل الاجتماعي يوميًا؟', 'range', 24],
    ['Which platforms do you use most?', 'وش أكثر التطبيقات اللي تستخدمها؟', 'multi', ['TikTok', 'Instagram', 'Snapchat', 'X', 'YouTube', 'Other', 'None'],
    ['تيك توك', 'إنستغرام', 'سناب شات', 'إكس', 'يوتيوب', 'أخرى', 'لا أستخدمها']],
    ['How long do you use social media before sleep?', 'كم تقضي على التواصل الاجتماعي قبل النوم؟', 'one', ['None', 'Under 30 min', '30–60 min', '1–2 hours', 'Over 2 hours'],
    ['لا أستخدمها', 'أقل من 30 دقيقة', '30–60 دقيقة', 'ساعة إلى ساعتين', 'أكثر من ساعتين']],
    ['How often do you check your phone in bed?', 'كم مرة تتصفح جوالك وأنت على السرير؟', 'one'],
    ['How many hours do you sleep each night?', 'كم ساعة تنام عادة كل ليلة؟', 'range', 16],
    ['How often does scrolling delay your bedtime?', 'كم مرة يتأخر نومك بسبب التصفح؟', 'one'],
    ['How do you rate your sleep quality?', 'كيف تقيّم جودة نومك؟', 'one', ['Very poor', 'Poor', 'Fair', 'Good', 'Excellent'],
    ['سيئة جدًا', 'سيئة', 'متوسطة', 'جيدة', 'ممتازة']],
    ['How do you feel when you wake up?', 'كيف يكون شعورك أول ما تصحى؟', 'one', ['Very tired', 'Slightly tired', 'Neutral', 'Energetic', 'Refreshed'],
    ['متعب جدًا', 'متعب قليلًا', 'عادي', 'نشيط', 'مرتاح تمامًا']]];

// -----------------------------------------------------------------------------
// 06 | إضافة سؤال الفئة العمرية
// -----------------------------------------------------------------------------
questions.push(['What is your age group?', 'ما فئتك العمرية؟', 'one', ['Under 13', '13–17', '18–60', '61–64', '65+'], ['أقل من 13', '13–17', '18–60', '61–64', '65 فأكثر']]);

// -----------------------------------------------------------------------------
// 07 | تقييم عادات النوم والنصائح حسب الإجابات / Sleep guidance
// -----------------------------------------------------------------------------
function insights(a) {
    const min = [null, 8, 7, 7, 7][a[8]], sleep = a[4], tips = [];
    if (min !== null && sleep < min)
        tips.push(t('Try gradually increasing your sleep duration toward the recommended range.', 'حاول زيادة مدة نومك تدريجيًا لتصل إلى المدة الموصى بها.'));
    if (a[2] > 0 || a[3] >= 2)
        tips.push(t('Switch off electronic devices at least 30 minutes before bed.', 'أوقف استخدام الأجهزة الإلكترونية قبل النوم بنصف ساعة على الأقل.'));
    if (a[5] >= 2)
        tips.push(t('Set a bedtime reminder and turn on Do Not Disturb.', 'اضبط تذكيرًا بموعد النوم وفعّل عدم الإزعاج.'));
    if (a[6] <= 1 || a[7] <= 1)
        tips.push(t('If poor sleep or daytime tiredness persists, consult a healthcare professional.', 'إذا استمرت مشكلات النوم أو التعب خلال النهار فاستشر مختصًا صحيًا.'));
    tips.push(t('Keep a consistent bedtime and wake-up time.', 'حافظ على موعد ثابت للنوم والاستيقاظ.'));
    const status = min === null ? t('Age-specific guidance requires a more precise age.', 'تحتاج توصيات هذه الفئة إلى تحديد العمر بدقة.') : sleep < min ? t('Your reported sleep is below the recommended minimum.', 'مدة نومك أقل من الحد الأدنى الموصى به.') : t('Your reported sleep meets the minimum duration recommendation.', 'مدة نومك تحقق الحد الأدنى الموصى به.');
    return `<section class="insight"><small>${t('EVIDENCE-BASED GUIDANCE', 'تقييم توعوي وفق الإرشادات العلمية')}</small><h2>${status}</h2>${min === null ? '' : `<div class="tiles">${tile(t('Your sleep', 'مدة نومك'), sleep + ' h')}${tile(t('Recommended minimum', 'الحد الأدنى الموصى به'), min + ' h')}</div>`}<p>${t('Sleep duration alone does not establish sleep quality.', 'مدة النوم وحدها لا تحدد جودة النوم.')}</p><h3>${t('Your personalized tips', 'نصائح مخصصة لك')}</h3><ul>${tips.map(x => `<li>${x}</li>`).join('')}</ul><p><a href="https://www.cdc.gov/sleep/about/index.html" target="_blank" rel="noopener">CDC — ${t('About Sleep', 'عن النوم')}</a> · <a href="https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits" target="_blank" rel="noopener">NIH — ${t('Healthy sleep habits', 'عادات النوم الصحية')}</a></p><small>${t('Educational guidance, not a diagnosis or ML prediction.', 'إرشادات توعوية وليست تشخيصًا أو تنبؤًا من نموذج تعلم الآلة.')}</small></section>`;
}

// -----------------------------------------------------------------------------
// 08 | واجهة محاكي الوقت المسترجع / Time simulator
// -----------------------------------------------------------------------------
function simulator(d) { return `<section class="insight"><h2>${t('What if you scroll less?', 'ماذا لو قللت التصفح؟')}</h2><label>${t('Minutes saved per day', 'الدقائق التي توفرها يوميًا')}: <b id="savedMin">0</b></label><input type="range" min="0" max="${Math.min(120, d * 60)}" value="0" step="5" oninput="updateSim(this.value)"><div class="tiles">${tile(t('Hours saved per year', 'ساعات تسترجعها سنويًا'), '<span id="savedHours">0</span>')}${tile(t('Days saved per year', 'أيام تسترجعها سنويًا'), '<span id="savedDays">0</span>')}</div><small>${t('Time calculation only, not a sleep prediction.', 'محاكاة حسابية للوقت وليست تنبؤًا بالنوم.')}</small></section>`; }

// -----------------------------------------------------------------------------
// 09 | تحديث حسابات المحاكي / Simulator calculations
// -----------------------------------------------------------------------------
function updateSim(v) { $('#savedMin').textContent = v; $('#savedHours').textContent = (v * 365 / 60).toFixed(1); $('#savedDays').textContent = (v * 365 / 1440).toFixed(1); }

// -----------------------------------------------------------------------------
// 10 | حدود الدراسة والرؤية المستقبلية / Limitations and future vision
// -----------------------------------------------------------------------------
function vision() { return `<section class="insight"><h2>${t('Research limitations', 'حدود الدراسة')}</h2><p>${t('Our current dataset represents students outside Saudi Arabia and may not generalize to Saudi students. Sleep is influenced by many factors; associations do not establish causation. Visitor responses are self-reported and the predictive model has not yet been trained.', 'تمثل بياناتنا الحالية طلابًا من خارج المملكة وقد لا تعمم نتائجها على الطلاب السعوديين. يتأثر النوم بعوامل متعددة ولا تثبت العلاقة بين المتغيرات وجود علاقة سببية. إجابات الزائر ذاتية ولم يتم تدريب النموذج التنبؤي بعد.')}</p></section><section class="insight center vision"><small>${t('OUR FUTURE VISION', 'رؤيتنا المستقبلية')}</small><img class="sa-flag" src="https://upload.wikimedia.org/wikipedia/commons/0/0d/Flag_of_Saudi_Arabia.svg" alt="${t('Saudi Arabian flag', 'علم المملكة العربية السعودية')}"><h2>${t('Our ambition reaches the sky', '«طموحنا عنان السماء»')}</h2><small>${t('Crown Prince Mohammed bin Salman', 'سمو ولي العهد الأمير محمد بن سلمان')}</small><h3>${t('From global data to local impact', 'من البيانات العالمية إلى الأثر المحلي')}</h3><p>${t('In the near future, we aspire to collect data from Saudi students and develop and evaluate a predictive model reflecting their digital habits and lifestyles, supporting student well-being in Saudi Arabia.', 'نسعى في المستقبل القريب بإذن الله إلى تطبيق الدراسة على الطلاب السعوديين وجمع بيانات محلية وتطوير وتقييم نموذج يعكس عاداتهم الرقمية ونمط حياتهم ويساهم في تحسين جودة حياتهم.')}</p></section>`; }

// -----------------------------------------------------------------------------
// 11 | خيارات تحدي الليلة / Challenge options
// -----------------------------------------------------------------------------
const challenges = [['Put your phone away 30 minutes before bed', 'اترك جوالك قبل النوم بنصف ساعة'], ['Turn on Do Not Disturb', 'فعّل عدم الإزعاج'], ['Set a social media time limit', 'حدد وقتًا للتواصل الاجتماعي'], ['Keep your phone away from bed', 'أبعد جوالك عن السرير'], ['Read instead of scrolling', 'اقرأ بدل التصفح'], ['Set a consistent bedtime', 'حدد وقتًا ثابتًا للنوم']];

// -----------------------------------------------------------------------------
// 12 | إشعارات اللعبة / Game notifications
// -----------------------------------------------------------------------------
const notices = [['Your friend sent a funny video', 'صديقك أرسل مقطعًا مضحكًا'], ['Someone liked your post', 'أحدهم أعجب بمنشورك'], ['A new trending video appeared', 'ظهر مقطع ترند جديد'], ['You received a new message', 'وصلتك رسالة جديدة'], ['Your favorite creator posted', 'صانع محتواك المفضل نشر مقطعًا'], ['Your group chat is active', 'المجموعة فيها رسائل جديدة']];

// -----------------------------------------------------------------------------
// 13 | اختيار إجابات السؤال حسب اللغة / Answer options
// -----------------------------------------------------------------------------
function opts(q) { return lang === 'ar' ? (q[4] || ['أبدًا', 'نادرًا', 'أحيانًا', 'غالبًا', 'دائمًا']) : (q[3] || ['Never', 'Rarely', 'Sometimes', 'Often', 'Always']); }

// -----------------------------------------------------------------------------
// 14 | التنقل بين الصفحات / Navigation
// -----------------------------------------------------------------------------
function go(p) { page = p; render(); window.scrollTo(0, 0); }

// -----------------------------------------------------------------------------
// 15 | إنشاء زر رئيسي / Primary button
// -----------------------------------------------------------------------------
function primary(txt, action) { return `<button class="primary" onclick="${action}">${txt}</button>`; }

// -----------------------------------------------------------------------------
// 16 | إنشاء بطاقة إحصائية / Statistic tile
// -----------------------------------------------------------------------------
function tile(a, b) { return `<div class="tile"><small>${a}</small><strong>${b}</strong></div>`; }

// -----------------------------------------------------------------------------
// 17 | حساب الساعة الافتراضية / Game clock
// -----------------------------------------------------------------------------
function clock() { let m = 23 * 60 + round * 15; return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }

// -----------------------------------------------------------------------------
// 18 | إعادة ضبط التجربة / Reset
// -----------------------------------------------------------------------------
function reset() { name = ''; answers = []; step = 0; round = 0; challenge = -1; consent = false; saved = false; go('home'); }

// -----------------------------------------------------------------------------
// 19 | التحقق من الاسم وبدء التجربة / Start
// -----------------------------------------------------------------------------
function start() {
    name = $('#name').value.trim();
    if (!name) {
        $('#name').reportValidity();
        return;
    }
    go('intro');
}

// -----------------------------------------------------------------------------
// 20 | تسجيل اختيار الزائر / Select answer
// -----------------------------------------------------------------------------
function choose(i) {
    let q = questions[step];
    if (q[2] === 'multi') {
        let a = answers[step] || [];
        answers[step] = i === 6 ? [6] : a.includes(i) ? a.filter(x => x !== i) : [...a.filter(x => x !== 6), i];
    }
    else
        answers[step] = i;
    render();
}

// -----------------------------------------------------------------------------
// 21 | الانتقال للسؤال التالي أو النتائج / Next question
// -----------------------------------------------------------------------------
function next() {
    if (answers[step] === undefined || (Array.isArray(answers[step]) && !answers[step].length))
        return;
    if (step < questions.length - 1) {
        step++;
        render();
    }
    else {
        go('loading');
        setTimeout(() => {
            if (page === 'loading')
                go('results');
        }, 1200);
    }
}

// -----------------------------------------------------------------------------
// 22 | الرجوع للسؤال السابق / Previous question
// -----------------------------------------------------------------------------
function prev() {
    if (step > 0) {
        step--;
        render();
    }
    else
        go('intro');
}

// -----------------------------------------------------------------------------
// 23 | زيادة وقت التصفح في اللعبة / Game progress
// -----------------------------------------------------------------------------
function scrollMore() {
    round++;
    if (round >= 6)
        go('gameEnd');
    else
        render();
}

// -----------------------------------------------------------------------------
// 24 | قراءة المشاركات المحلية / Local records
// -----------------------------------------------------------------------------
function records() {
    try {
        return JSON.parse(localStorage.getItem('scrollResponses') || '[]');
    }
    catch {
        return [];
    }
}

// -----------------------------------------------------------------------------
// 25 | حفظ المشاركة عند الموافقة / Consent-based storage
// -----------------------------------------------------------------------------
function finish() {
    if (consent && !saved && answers.length === questions.length) {
        try {
            localStorage.setItem('scrollResponses', JSON.stringify([...records(), { answers, round, challenge }]));
            saved = true;
        }
        catch {
            alert(t('Storage unavailable; response not saved.', 'التخزين غير متاح؛ لم تحفظ الإجابة.'));
        }
    }
    go('thanks');
}

// -----------------------------------------------------------------------------
// 26 | إنشاء وتحميل بطاقة التحدي / Download card
// -----------------------------------------------------------------------------
function downloadCard() { let c = document.createElement('canvas'); c.width = 900; c.height = 1100; let x = c.getContext('2d'); x.fillStyle = '#1d2038'; x.fillRect(0, 0, 900, 1100); x.fillStyle = '#e8d5a3'; x.beginPath(); x.arc(450, 200, 90, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1d2038'; x.beginPath(); x.arc(490, 165, 82, 0, Math.PI * 2); x.fill(); x.textAlign = 'center'; x.fillStyle = '#f5f1e8'; x.font = 'bold 48px Arial'; x.fillText(t('Tonight’s challenge', 'تحدي الليلة'), 450, 390, 800); x.fillStyle = '#c8b6ed'; x.font = '42px Arial'; x.fillText(name, 450, 480, 800); x.fillStyle = '#f5f1e8'; x.font = '32px Arial'; x.fillText(t(...challenges[challenge]), 450, 620, 800); x.font = '28px Arial'; x.fillText(new Date().toLocaleDateString(), 450, 760); x.fillText('One More Scroll? • BIS 404', 450, 970); let a = document.createElement('a'); a.href = c.toDataURL(); a.download = 'tonight-challenge.png'; a.click(); }

// -----------------------------------------------------------------------------
// 27 | تصدير المشاركات / CSV export
// -----------------------------------------------------------------------------
function exportCSV() { let rows = records(); let csv = ['daily_hours,platforms,bedtime_usage,phone_in_bed,sleep_hours,delay_frequency,sleep_quality,morning_energy,age_group,simulated_delay_minutes,challenge', ...rows.map(r => Array.from({ length: 9 }, (_, i) => r.answers[i] ?? "").map(a => Array.isArray(a) ? a.join('|') : a).join(',') + ',' + r.round * 15 + ',' + r.challenge)].join('\n'); let a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'anonymous-responses.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

// -----------------------------------------------------------------------------
// 28 | حذف المشاركات المحلية / Clear records
// -----------------------------------------------------------------------------
function clearData() {
    if (confirm(t('Delete all local responses?', 'حذف كل المشاركات المحلية؟'))) {
        localStorage.removeItem('scrollResponses');
        render();
    }
}

// -----------------------------------------------------------------------------
// 29 | عرض واجهات الموقع حسب المرحلة / Screen rendering
// -----------------------------------------------------------------------------
function render() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#language').textContent = t('العربية', 'English');
    $('#about').textContent = t('About', 'عن البحث');
    $('#live').textContent = t('Live insights', 'الإحصائيات');
    let h = '', n = esc(name);
    switch (page) {
        // الصفحة الرئيسية وإدخال الاسم
        case 'home':
            h = `<div class="center"><div class="moon">☾</div><small>INTERACTIVE RESEARCH PROTOTYPE</small><h1>${t('One More Scroll?', 'بس خمس دقايق؟')}</h1><p>${t('Your feed can wait. Your sleep can’t.', 'التصفح ينتظر، لكن نومك لا.')}</p></div><label for="name">${t('What should we call you?', 'وش نناديك؟')}</label><input id="name" type="text" maxlength="40" required value="${n}" placeholder="${t('First name or nickname', 'اسمك أو لقبك')}"><div class="choices"><button class="${lang === 'ar' ? 'selected' : ''}" onclick="setLang('ar')">العربية</button><button class="${lang === 'en' ? 'selected' : ''}" onclick="setLang('en')">English</button></div>${primary(t('Start your journey', 'ابدأ رحلتك'), 'start()')}<p class="center"><small>${t('9 questions · About 2 minutes', '٩ أسئلة · حوالي دقيقتين')}</small></p>`;
            break;
        // الترحيب والموافقة
        case 'intro':
            h = `<div class="center"><div class="moon">☾</div><h1>${t('Welcome', 'أهلًا')} ${n}!</h1><p>${t('Ever planned to scroll for five minutes, only to realize an hour has passed? Let’s explore your digital habits.', 'قد قلت بس خمس دقايق وفجأة مرت ساعة؟ خلّنا نكتشف عاداتك الرقمية.')}</p></div><label><input type="checkbox" ${consent ? 'checked' : ''} onchange="consent=this.checked"> ${t('I agree to share anonymous answers for exhibition statistics (optional).', 'أوافق على مشاركة إجاباتي دون اسمي لإحصائيات المعرض (اختياري).')}</label><small>${t('Your name is temporary and never saved in the dataset.', 'اسمك للتخصيص فقط ولا يحفظ في البيانات.')}</small>${primary(t('Let’s find out', 'خلّنا نكتشف'), "go('quiz')")}`;
            break;
        // عرض الأسئلة وخيارات الإجابة
        case 'quiz': {
            let q = questions[step], v = answers[step];
            h = `<small>${t('Question', 'السؤال')} ${step + 1} / ${questions.length}</small><div class="progress"><i style="width:${(step + 1) / questions.length * 100}%"></i></div><h2>${q[lang === 'ar' ? 1 : 0]}</h2>`;
            if (q[2] === 'range') {
                h += `<div class="center number" id="val">${v === undefined ? '—' : v}</div><input aria-label="Hours" type="range" min="0" max="${q[3]}" step="0.5" value="${v ?? 0}" oninput="answers[step]=Number(this.value);document.getElementById('val').textContent=this.value;document.getElementById('next').disabled=false"><div class="choices"><button onclick="answers[step]=0;render()">0</button><button onclick="answers[step]=${step === 0 ? 5 : 7};render()">${step === 0 ? 5 : 7} h</button></div>`;
            }
            else
                h += `<div class="choices">${opts(q).map((o, i) => `<button class="${(Array.isArray(v) ? v.includes(i) : v === i) ? 'selected' : ''}" onclick="choose(${i})">${esc(o)}</button>`).join('')}</div>`;
            h += `<div class="nav"><button onclick="prev()">${t('Back', 'السابق')}</button><button id="next" ${v === undefined || (Array.isArray(v) && !v.length) ? 'disabled' : ''} onclick="next()">${t('Next', 'التالي')} →</button></div>`;
            break;
        }
        // شاشة الانتظار
        case 'loading':
            h = `<div class="center"><div class="moon">☾</div><h2>${t('Preparing your summary', 'نجهز ملخصك')} ${n}…</h2></div>`;
            break;
        // النتائج والنصائح والمحاكي والرؤية
        case 'results': {
            let a = answers, d = a[0], s = a[4];
            h = `<small>${t('YOUR DIGITAL RECAP', 'ملخص عاداتك')}</small><h1>${n}، ${t('your habits in numbers', 'عاداتك بالأرقام')}</h1><div class="tiles">${tile(t('Social media / day', 'التصفح يوميًا'), d + ' h')}${tile(t('Sleep / night', 'النوم ليلًا'), s + ' h')}${tile(t('Weekly scrolling', 'التصفح أسبوعيًا'), d * 7 + ' h')}${tile(t('Monthly scrolling', 'التصفح شهريًا'), d * 30 + ' h')}</div><div class="center"><div class="number">${(d * 365 / 24).toFixed(1)}</div><h2>${t('Full days per year on social media', 'يومًا كاملًا من السنة على التواصل الاجتماعي')}</h2><small>${t('Estimate assuming consistent daily usage.', 'تقدير بافتراض ثبات الاستخدام اليومي.')}</small></div><p>${t('Daily social media', 'التصفح اليومي')}</p><div class="bar"><i style="width:${d / 24 * 100}%"></i></div><p>${t('Nightly sleep', 'النوم ليلًا')}</p><div class="bar"><i style="width:${s / 24 * 100}%"></i></div><div class="tiles">${[1, 2, 3, 5, 6, 7].map(i => tile(questions[i][lang === 'ar' ? 1 : 0], Array.isArray(a[i]) ? a[i].map(j => opts(questions[i])[j]).join(' · ') : opts(questions[i])[a[i]])).join('')}</div><div class="muted"><small>🔒 ${t('COMING IN PHASE 3', 'قريبًا في المرحلة الثالثة')}</small><h2>${t('Sleep quality prediction', 'التنبؤ بجودة النوم')}</h2><p>${t('Our machine learning model is under development. No prediction is available yet. Your answers above are self-reported.', 'نموذج تعلم الآلة قيد التطوير. لا يوجد تنبؤ حاليًا، والنتائج أعلاه مبنية على إجاباتك.')}</p></div>${insights(a)}${simulator(d)}${vision()}${primary(t('Play One More Scroll', 'العب بس خمس دقايق'), "round=0;go('game')")}`;
            break;
        }
        // لعبة التصفح
        case 'game':
            h = `<small>${t('EDUCATIONAL SIMULATION', 'محاكاة تعليمية')}</small><h2>${t('One More Scroll Challenge', 'تحدي بس خمس دقايق')}</h2><p>${n}، ${t('you planned to sleep at 11 PM. Another notification arrives…', 'كنت ناوي تنام الساعة 11، لكن وصلك إشعار جديد…')}</p><div class="phone"><small>● ● ●　 ▰</small><div class="number">${clock()}</div><div class="notification">🔔 ${t(...notices[round])}</div></div><p class="center">${t('Simulated delay', 'التأخير في المحاكاة')}: ${round * 15} min</p><div class="choices"><button onclick="scrollMore()">${t('Keep scrolling', 'بكمل تصفح')}</button><button onclick="go('gameEnd')">${t('Time to sleep', 'خلاص بنام')}</button></div>`;
            break;
        // نتيجة اللعبة
        case 'gameEnd':
            h = `<div class="center"><div class="moon">☾</div><h1>${round * 15} ${t('minutes', 'دقيقة')}</h1><p>${t('Planned bedtime', 'وقت النوم المخطط')}: 23:00 → ${clock()}</p><p>${round ? t('Small decisions can add up to lost sleep opportunities.', 'قرارات صغيرة ممكن تتحول إلى وقت كبير من نومك.') : t('You chose to stop scrolling immediately!', 'اخترت توقف التصفح من البداية!')}</p><small>${t('Simulation only, not a prediction.', 'محاكاة فقط وليست تنبؤًا.')}</small></div><button onclick="round=0;go('game')">${t('Replay', 'إعادة اللعبة')}</button>${primary(t('Choose tonight’s challenge', 'اختر تحدي الليلة'), "go('challenge')")}`;
            break;
        // اختيار تحدي الليلة
        case 'challenge':
            h = `<h1>${t('One small change tonight', 'تغيير بسيط الليلة')}</h1><div class="choices">${challenges.map((c, i) => `<button class="${challenge === i ? 'selected' : ''}" onclick="challenge=${i};render()">${t(...c)}</button>`).join('')}</div>${challenge >= 0 ? `<div class="muted center"><div class="moon">☾</div><h2>${n}</h2><p>${t(...challenges[challenge])}</p><small>${t('I choose better rest over one more scroll.', 'أختار راحتي بدل خمس دقايق إضافية.')}</small></div><button onclick="downloadCard()">${t('Download my card ↓', 'احفظ بطاقتي ↓')}</button>${primary(t('Finish experience', 'إنهاء التجربة'), 'finish()')}` : ''}`;
            break;
        // صفحة الشكر
        case 'thanks':
            h = `<div class="center"><div class="moon">☾</div><h1>${t('Thank you', 'شكرًا')} ${n}!</h1><p>${t('Your habits tell a story. Make it a good one.', 'عاداتك تكتب قصتك، خلّها قصة تستحق.')}</p></div>${primary(t('Next visitor', 'الزائر التالي'), 'reset()')}`;
            break;
        // عن البحث ومراحله وأعضاء الفريق
        case 'about':
            h = `<h1>${t('About our research', 'عن بحثنا')}</h1><h2>${t('Predicting Sleep Quality Based on Social Media Usage', 'التنبؤ بجودة النوم بناءً على استخدام وسائل التواصل الاجتماعي')}</h2><p>${t('As university students, we chose a topic that reflects our generation and everyday digital habits. We aim to understand the relationship between social media use and sleep quality.', 'كوننا طالبات جامعيات اخترنا موضوعًا يلهمنا ويمثل جيلنا وعاداتنا الرقمية اليومية. نسعى لفهم العلاقة بين استخدام التواصل الاجتماعي وجودة النوم.')}</p><h2>${t('Our research journey', 'رحلتنا البحثية')}</h2>${[[1, 'Topic selection & data collection', 'اختيار الموضوع وجمع البيانات', 'Completed', 'مكتملة'], [2, 'Data preprocessing & cleaning', 'تهيئة البيانات وتنظيفها', 'Current phase', 'المرحلة الحالية'], [3, 'Model training & evaluation', 'تدريب النموذج وتقييمه', 'Coming next', 'المرحلة القادمة']].map(x => `<details class="insight"><summary>Phase ${x[0]} — ${t(x[1], x[2])}</summary><p>${t(x[3], x[4])}</p></details>`).join('')}<section class="insight center"><h2>${t('Meet the researchers', 'فريق البحث')}</h2><div class="tiles" dir="ltr"><div class="insight" style="margin:0;padding:14px;overflow-wrap:anywhere">Afyaa Saad Alqahtani</div><div class="insight" style="margin:0;padding:14px;overflow-wrap:anywhere">Ghala Saad Alqahtani</div><div class="insight" style="margin:0;padding:14px;overflow-wrap:anywhere">Sarah Alquraisha</div><div class="insight" style="margin:0;padding:14px;overflow-wrap:anywhere">Wafa Alsubaie</div><div class="insight" style="margin:0;padding:14px;overflow-wrap:anywhere">Maha Khalid Alzahrani</div><div class="insight" style="margin:0;padding:14px;overflow-wrap:anywhere">Layan Ahmed Alageel</div></div></section><section class="insight center"><h2>${t('Academic supervision', 'الإشراف الأكاديمي')}</h2><h3>${t('Dr. Jumana Al-Shahri', 'د. جمانة الشهري')}</h3><p>${t('Predictive Analytics — BIS 404', 'تحليل التنبؤ — BIS 404')}</p><p>${t('Information Systems & Business Analytics', 'نظم المعلومات وتحليل الأعمال')}</p><p>${t('Imam Abdulrahman Bin Faisal University', 'جامعة الإمام عبدالرحمن بن فيصل')}</p></section>${primary(t('Back to experience', 'العودة للتجربة'), "go('home')")}`;
            break;
        // الإحصائيات المحلية
        case 'live': {
            let r = records(), avg = i => r.length ? (r.reduce((a, b) => a + b.answers[i], 0) / r.length).toFixed(1) : '—';
            h = `<h1>${t('Live insights', 'عاداتنا الرقمية بالأرقام')}</h1><p>${t('Anonymous responses on this browser only. Not validated research findings.', 'مشاركات مجهولة من هذا المتصفح فقط وليست نتائج بحثية معتمدة.')}</p><div class="tiles">${tile(t('Participants', 'المشاركون'), r.length)}${tile(t('Average social media hours', 'متوسط ساعات التواصل'), avg(0))}${tile(t('Average sleep hours', 'متوسط ساعات النوم'), avg(4))}${tile(t('Average simulated delay (min)', 'متوسط التأخير بالمحاكاة (دقيقة)'), r.length ? (r.reduce((a, b) => a + b.round * 15, 0) / r.length).toFixed(1) : '—')}</div><h2>${t('Self-reported sleep quality', 'جودة النوم حسب التقييم الذاتي')}</h2>${opts(questions[6]).map((o, i) => { let count = r.filter(x => x.answers[6] === i).length; return `<small>${o} · ${count}</small><div class="bar"><i style="width:${r.length ? count / r.length * 100 : 0}%"></i></div>`; }).join('')}<div class="choices"><button onclick="render()">${t('Refresh', 'تحديث')}</button><button onclick="exportCSV()">CSV ↓</button><button onclick="clearData()">${t('Reset data', 'حذف البيانات')}</button></div>${primary(t('Home', 'الرئيسية'), "go('home')")}`;
            break;
        }
    }
    app.innerHTML = `<section class="panel">${h}</section>`;
}

// -----------------------------------------------------------------------------
// 30 | تغيير اللغة واتجاه العرض / Language switching
// -----------------------------------------------------------------------------
function setLang(l) {
    if (page === 'home' && $('#name'))
        name = $('#name').value;
    lang = l;
    render();
}

// -----------------------------------------------------------------------------
// 31 | ربط أزرار القائمة بالأحداث
// -----------------------------------------------------------------------------
$('#language').onclick = () => setLang(lang === 'en' ? 'ar' : 'en');

// -----------------------------------------------------------------------------
// 32 | ربط أزرار القائمة بالأحداث
// -----------------------------------------------------------------------------
$('#about').onclick = () => go('about');

// -----------------------------------------------------------------------------
// 33 | ربط أزرار القائمة بالأحداث
// -----------------------------------------------------------------------------
$('#live').onclick = () => go('live');

// -----------------------------------------------------------------------------
// 34 | إنشاء النجوم المتحركة
// -----------------------------------------------------------------------------
for (let i = 0; i < 65; i++) {
    let s = document.createElement('span');
    s.className = 'star';
    s.textContent = i % 7 === 0 ? '✦' : '·';
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${Math.random() * 4}s;font-size:${8 + Math.random() * 12}px`;
    $('#stars').append(s);
}

// -----------------------------------------------------------------------------
// 35 | تشغيل الواجهة عند فتح الموقع
// -----------------------------------------------------------------------------
render();
