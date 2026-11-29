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
let lang = 'en', page = 'home', name = '', answers = [], step = 0, consent = false, challenge = -1, saved = false;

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
// 10 | حدود الدراسة والرؤية المستقبلية / Limitations and future vision
// -----------------------------------------------------------------------------
function vision() { return `<section class="insight"><h2>${t('Research limitations', 'حدود الدراسة')}</h2><p>${t('Our current dataset represents students outside Saudi Arabia and may not generalize to Saudi students. Sleep is influenced by many factors; associations do not establish causation. Visitor responses are self-reported and the predictive model has not yet been trained.', 'تمثل بياناتنا الحالية طلابًا من خارج المملكة وقد لا تعمم نتائجها على الطلاب السعوديين. يتأثر النوم بعوامل متعددة ولا تثبت العلاقة بين المتغيرات وجود علاقة سببية. إجابات الزائر ذاتية ولم يتم تدريب النموذج التنبؤي بعد.')}</p></section><section class="insight center vision"><small>${t('OUR FUTURE VISION', 'رؤيتنا المستقبلية')}</small><img class="sa-flag" src="https://upload.wikimedia.org/wikipedia/commons/0/0d/Flag_of_Saudi_Arabia.svg" alt="${t('Saudi Arabian flag', 'علم المملكة العربية السعودية')}"><h2>${t('Our ambition reaches the sky', '«طموحنا عنان السماء»')}</h2><small>${t('Crown Prince Mohammed bin Salman', 'سمو ولي العهد الأمير محمد بن سلمان')}</small><h3>${t('From global data to local impact', 'من البيانات العالمية إلى الأثر المحلي')}</h3><p>${t('In the near future, we aspire to collect data from Saudi students and develop and evaluate a predictive model reflecting their digital habits and lifestyles, supporting student well-being in Saudi Arabia.', 'نسعى في المستقبل القريب بإذن الله إلى تطبيق الدراسة على الطلاب السعوديين وجمع بيانات محلية وتطوير وتقييم نموذج يعكس عاداتهم الرقمية ونمط حياتهم ويساهم في تحسين جودة حياتهم.')}</p></section>`; }

// -----------------------------------------------------------------------------
// 11 | خيارات تحدي الليلة / Challenge options
// -----------------------------------------------------------------------------
const challenges = [['Put your phone away 30 minutes before bed', 'اترك جوالك قبل النوم بنصف ساعة'], ['Turn on Do Not Disturb', 'فعّل عدم الإزعاج'], ['Set a social media time limit', 'حدد وقتًا للتواصل الاجتماعي'], ['Keep your phone away from bed', 'أبعد جوالك عن السرير'], ['Read instead of scrolling', 'اقرأ بدل التصفح'], ['Set a consistent bedtime', 'حدد وقتًا ثابتًا للنوم']];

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
// 18 | إعادة ضبط التجربة / Reset
// -----------------------------------------------------------------------------
function reset() { ranking = null; name = ''; answers = []; step = 0; challenge = -1; consent = false; saved = false; go('home'); }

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
// 24 | قراءة المشاركات المحلية / Local records
// -----------------------------------------------------------------------------
// الاتصال بقاعدة البيانات عبر REST API — المفتاح العام فقط
const API = 'https://zwevkdhfkgnsbkxjqshk.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_XLIvn6JM1i901i19Ttw3FA_flrLLV5p';
let ranking = null, busy = false;
async function rpc(fn, data = {}) {
    const res = await fetch(API + fn, {method:'POST', headers:{apikey:KEY,'Content-Type':'application/json'}, body:JSON.stringify(data)});
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
}
// تحويل اختيارات الاختبار إلى قيم ثابتة مطابقة لدوال SQL
function payload() {
    const a = answers, freq = ['never','rarely','sometimes','often','always'];
    return {p_age_group:[null,'13-17','18-60','61-64','65+'][a[8]], p_social_media_hours:a[0], p_platforms:a[1].map(i=>questions[1][3][i]), p_bedtime_usage:a[2]===0?'never':'often', p_phone_in_bed:freq[a[3]], p_sleep_hours:a[4], p_sleep_delay:freq[a[5]], p_sleep_quality:['very_poor','poor','fair','good','excellent'][a[6]], p_morning_energy:['low','low','medium','high','high'][a[7]], p_consent:true, p_display_name:null};
}
// نقاط تحفيزية محلية مطابقة لقواعد الخادم، وليست مقياساً طبياً
function score() {
    const a=answers, h=a[4], age=a[8];
    return ((age===1&&h>=8&&h<=10)||(age===2&&h>=7)||(age===3&&h>=7&&h<=9)||(age===4&&h>=7&&h<=8)?30:0)+(a[2]===0?25:0)+(a[5]===0?20:a[5]===2?10:0)+(a[7]>=3?15:a[7]===2?7:0)+(a[0]<=2?10:a[0]<=4?5:0);
}
function award(v=score()) {
    return v>=90?t('Digital Balance Legend','أسطورة التوازن الرقمي'):v>=75?t('Balance Champion','بطل التوازن'):v>=60?t('Rising Star','النجم الصاعد'):v>=40?t('Change Maker','صانع التغيير'):t('New Beginning','بداية جديدة');
}
// عرض الأوسمة بناءً على الإجابات الفعلية
function badges() {
    const a=answers, h=a[4], age=a[8], out=[];
    if ((age===1&&h>=8&&h<=10)||(age===2&&h>=7)||(age===3&&h>=7&&h<=9)||(age===4&&h>=7&&h<=8)) out.push(t('🌙 Sleep Champion','🌙 بطل النوم'));
    if(a[0]<=2) out.push(t('⏳ Time Master','⏳ سيد الوقت'));
    if(a[2]===0) out.push(t('🛡️ Night Guardian','🛡️ حارس الليل'));
    if(a[7]>=3) out.push(t('☀️ Morning Star','☀️ نجم الصباح'));
    return out.length?out:[t('🌱 Change Maker','🌱 صانع التغيير')];
}
// مشاركة اختيارية للبالغين فقط، دون الاسم
async function shareResponse() {
    if(busy||saved||answers[8]<2) return;
    busy=true; render();
    try { ranking=await rpc('submit_response',payload()); saved=true; }
    catch(e){ alert(t('Could not confirm submission. Check your connection before trying again.','تعذر تأكيد المشاركة. تحققي من الاتصال قبل إعادة المحاولة.')); }
    finally {busy=false; if(page==='results')render();}
}
function awardPanel() {
    const v=ranking?.score??score();
    return `<section class="award-panel center"><div class="award-stars">✦ ✧ ✦ ✧ ✦</div><div class="award-trophy">🏆</div><h2>${award(v)}</h2><div class="number">${v}/100</div><p>${t('Motivational points, not a medical score.','نقاط تحفيزية وليست مقياساً طبياً.')}</p><div class="tiles">${badges().map(b=>tile(b,'✦')).join('')}</div>${ranking?`<h2>${t('Your rank at submission','مركزك وقت المشاركة')}: ${ranking.rank} / ${ranking.total_participants}</h2>`:answers[8]<2?`<p>${t('Under 18: personal results only.','لمن هم دون 18 سنة: نتيجة شخصية فقط.')}</p>`:`<p>${t('Optional: share answers without your name for exhibition statistics and ranking. Data is hosted in Singapore.','اختياري: شارك إجاباتك دون اسمك لإحصائيات المعرض والمراكز. تستضاف البيانات في سنغافورة.')}</p><button ${busy?'disabled':''} onclick="shareResponse()">${busy?t('Sending…','جارٍ الإرسال…'):t('I agree — join ranking','أوافق — شارك في المراكز')}</button>`}</section>`;
}
// تحميل الإحصائيات العامة والمراكز دون كشف الإجابات الفردية
async function loadLive() {
    const target=$('#live-data'); if(!target)return;
    try {
        const [rows,stats]=await Promise.all([rpc('get_leaderboard'),rpc('get_statistics')]);
        if(target!==$('#live-data'))return;
        target.innerHTML=(stats?`<div class="tiles">${tile(t('Participants','المشاركون'),stats.total_participants)}${tile(t('Average sleep','متوسط النوم'),stats.average_sleep_hours)}${tile(t('Average scrolling','متوسط التصفح'),stats.average_social_media_hours)}</div>`:`<p>${t('Statistics appear after five participants.','تظهر الإحصائيات بعد خمس مشاركات.')}</p>`)+`<h2>${t('Top participants','المتصدرون')}</h2>`+(rows.length?rows.map(r=>`<div class="tile"><strong>#${Number(r.rank)} · ${esc(r.display_name)} · ${Number(r.score)}/100</strong><small>${award(Number(r.score))}</small></div>`).join(''):`<p>${t('No participants yet.','لا توجد مشاركات بعد.')}</p>`);
    } catch(e){target.textContent=t('Unable to load live data.','تعذر تحميل البيانات.');}
}
function finish(){go('thanks');}

// -----------------------------------------------------------------------------
// 26 | إنشاء وتحميل بطاقة التحدي / Download card
// -----------------------------------------------------------------------------
function downloadCard() { let c = document.createElement('canvas'); c.width = 900; c.height = 1100; let x = c.getContext('2d'); x.fillStyle = '#1d2038'; x.fillRect(0, 0, 900, 1100); x.fillStyle = '#e8d5a3'; x.beginPath(); x.arc(450, 200, 90, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1d2038'; x.beginPath(); x.arc(490, 165, 82, 0, Math.PI * 2); x.fill(); x.textAlign = 'center'; x.fillStyle = '#f5f1e8'; x.font = 'bold 48px Arial'; x.fillText(t('Tonight’s challenge', 'تحدي الليلة'), 450, 390, 800); x.fillStyle = '#c8b6ed'; x.font = '42px Arial'; x.fillText(name, 450, 480, 800); x.fillStyle = '#f5f1e8'; x.font = '32px Arial'; x.fillText(t(...challenges[challenge]), 450, 620, 800); x.font = '28px Arial'; x.fillText(award(), 450, 720, 800); x.font='22px Arial'; x.fillText(badges().join(' · '),450,790,800); x.fillText('One More Scroll? • BIS 404', 450, 970); let a = document.createElement('a'); a.href = c.toDataURL(); a.download = 'tonight-challenge.png'; a.click(); }

// -----------------------------------------------------------------------------
// 27 | تصدير المشاركات / CSV export
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// 29 | عرض واجهات الموقع حسب المرحلة / Screen rendering
// -----------------------------------------------------------------------------
// --------------------------------------------------
// فريق البحث: أسماء ثنائية اللغة وبطاقات نجوم تفاعلية
// Research team: bilingual interactive constellation
// --------------------------------------------------
function researchTeam() {
    const members = [
        ['Afyaa Saad Alqahtani', 'أفياء سعد القحطاني'],
        ['Ghala Saad Alqahtani', 'غلا سعد القحطاني'],
        ['Sarah Alquraisha', 'سارة ال قريشة'],
        ['Wafa Alsubaie', 'وفـاء السبيعي'],
        ['Maha Khalid Alzahrani', 'مها خالد الزهراني'],
        ['Layan Ahmed Alageel', 'ليان أحمد العقيل']
    ];
    return `
        <section class="team-universe center">
            <div class="team-eyebrow">✦ ${t('SIX MINDS · ONE VISION', 'ست عقول · رؤية واحدة')} ✦</div>
            <h2>${t('Meet the minds behind the research', 'العقول خلف البحث')}</h2>
            <p>${t('Tap a star to meet a researcher', 'اضغطي على نجمة للتعرف على إحدى الباحثات')}</p>
            <div class="team-grid">
                ${members.map((member, i) => `
                    <button type="button" class="team-star" style="--delay:${i * 90}ms" onclick="selectResearcher(this)" aria-pressed="false">
                        <span class="team-orbit" aria-hidden="true">✦</span>
                        <span class="team-name">${t(...member)}</span>
                        <span class="team-role">${t('Research team member', 'عضوة فريق البحث')}</span>
                    </button>
                `).join('')}
            </div>
            <p class="team-selected" aria-live="polite"></p>
            <section class="supervisor-card">
                <div class="supervisor-moon" aria-hidden="true">☾</div>
                <div class="team-eyebrow">${t('Academic supervision', 'الإشراف الأكاديمي')}</div>
                <h3>${t('Dr. Jumana Al-Shahri', 'د. جمانة الشهري')}</h3>
                <p>${t('Predictive Analytics — BIS 404', 'تحليل التنبؤ — BIS 404')}</p>
                <p>${t('Information Systems & Business Analytics', 'نظم المعلومات وتحليل الأعمال')}</p>
                <p>${t('Imam Abdulrahman Bin Faisal University', 'جامعة الإمام عبدالرحمن بن فيصل')}</p>
            </section>
        </section>`;
}

// اختيار نجمة وإظهار اسم الباحثة المختارة
function selectResearcher(button) {
    const team = button.closest('.team-universe');
    team.querySelectorAll('.team-star').forEach(star => star.setAttribute('aria-pressed', String(star === button)));
    team.querySelector('.team-selected').textContent = '✦ ' + button.querySelector('.team-name').textContent.trim() + ' ✦';
}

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
            h = `<div class="center"><div class="moon">☾</div><small>INTERACTIVE RESEARCH PROTOTYPE</small><h1>${t('One More Scroll?', 'بس خمس دقايق؟')}</h1><p>${t('Your feed can wait. Your sleep can’t!', 'التصفح ينتظر، لكن نومك لا!')}</p></div><label for="name">${t('What should we call you?', 'وش نناديك؟')}</label><input id="name" type="text" maxlength="40" required value="${n}" placeholder="${t('First name or nickname', 'اسمك أو لقبك')}"><div class="choices"><button class="${lang === 'ar' ? 'selected' : ''}" onclick="setLang('ar')">العربية</button><button class="${lang === 'en' ? 'selected' : ''}" onclick="setLang('en')">English</button></div>${primary(t('Start your journey', 'ابدأ رحلتك'), 'start()')}<p class="center"><small>${t('9 questions · About 2 minutes', '٩ أسئلة · حوالي دقيقتين')}</small></p>`;
            break;
        // الترحيب والموافقة
        case 'intro':
            h = `<div class="center"><div class="moon">☾</div><h1>${t('Welcome', 'أهلًا')} ${n}!</h1><p>${t('Ever planned to scroll for five minutes, only to realize an hour has passed? Let’s explore your digital habits.', 'قد قلت بس خمس دقايق وفجأة مرت ساعة؟ خلّنا نكتشف عاداتك الرقمية.')}</p></div>${primary(t('Let’s find out', 'خلّنا نكتشف'), "go('quiz')")}`;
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
        // النتائج والنصائح والرؤية
        case 'results': {
            let a = answers, d = a[0], s = a[4];
            h = `<small>${t('YOUR DIGITAL RECAP', 'ملخص عاداتك')}</small><h1>${n}، ${t('your habits in numbers', 'عاداتك بالأرقام')}</h1><div class="tiles">${tile(t('Social media / day', 'التصفح يوميًا'), d + ' h')}${tile(t('Sleep / night', 'النوم ليلًا'), s + ' h')}${tile(t('Weekly scrolling', 'التصفح أسبوعيًا'), d * 7 + ' h')}${tile(t('Monthly scrolling', 'التصفح شهريًا'), d * 30 + ' h')}</div><div class="center"><div class="number">${(d * 365 / 24).toFixed(1)}</div><h2>${t('Full days per year on social media', 'يومًا كاملًا من السنة على التواصل الاجتماعي')}</h2><small>${t('Estimate assuming consistent daily usage.', 'تقدير بافتراض ثبات الاستخدام اليومي.')}</small></div><p>${t('Daily social media', 'التصفح اليومي')}</p><div class="bar"><i style="width:${d / 24 * 100}%"></i></div><p>${t('Nightly sleep', 'النوم ليلًا')}</p><div class="bar"><i style="width:${s / 24 * 100}%"></i></div><div class="tiles">${[1, 2, 3, 5, 6, 7].map(i => tile(questions[i][lang === 'ar' ? 1 : 0], Array.isArray(a[i]) ? a[i].map(j => opts(questions[i])[j]).join(' · ') : opts(questions[i])[a[i]])).join('')}</div><div class="muted"><small>🔒 ${t('COMING IN PHASE 3', 'قريبًا في المرحلة الثالثة')}</small><h2>${t('Sleep quality prediction', 'التنبؤ بجودة النوم')}</h2><p>${t('Our machine learning model is under development. No prediction is available yet. Your answers above are self-reported.', 'نموذج تعلم الآلة قيد التطوير. لا يوجد تنبؤ حاليًا، والنتائج أعلاه مبنية على إجاباتك.')}</p></div>${awardPanel()}${insights(a)}${primary(t('Choose tonight’s challenge', 'اختر تحدي الليلة'), "go('challenge')")}`;
            break;
        }
        // اختيار تحدي الليلة
        case 'challenge':
            h = `<h1>${t('One small change tonight', 'تغيير بسيط الليلة')}</h1><div class="choices">${challenges.map((c, i) => `<button class="${challenge === i ? 'selected' : ''}" onclick="challenge=${i};render()">${t(...c)}</button>`).join('')}</div>${challenge >= 0 ? `<div class="muted center"><div class="moon">☾</div><h2>${n}</h2><p>${t(...challenges[challenge])}</p><small>${t('I choose better rest over one more scroll.', 'أختار راحتي بدل خمس دقايق إضافية.')}</small></div><button onclick="downloadCard()">${t('Download my card ↓', 'احفظ بطاقتي ↓')}</button>${primary(t('Finish experience', 'إنهاء التجربة'), 'finish()')}` : ''}`;
            break;
        // صفحة الشكر
        case 'thanks':
            h = `<div class="center"><div class="moon">☾</div><h1>${t('Thank you', 'شكرًا')} ${n}!</h1><p>${t('Your habits tell a story. Make it a good one.', 'عاداتك تكتب قصتك، خلّها قصة تستحق.')}</p></div>${primary(t('Next visitor', 'الزائر التالي'), 'reset()')}`;
            break;
        // عن البحث وحدود الدراسة والرؤية وأعضاء الفريق
        case 'about':
            h = `<h1>${t('About our research', 'عن بحثنا')}</h1><h2>${t('Predicting Sleep Quality Based on Social Media Usage', 'التنبؤ بجودة النوم بناءً على استخدام وسائل التواصل الاجتماعي')}</h2><p>${t('As university students, we chose a topic that reflects our generation and everyday digital habits. We aim to understand the relationship between social media use and sleep quality.', 'كوننا طالبات جامعيات اخترنا موضوعًا يلهمنا ويمثل جيلنا وعاداتنا الرقمية اليومية. نسعى لفهم العلاقة بين استخدام التواصل الاجتماعي وجودة النوم.')}</p>${vision()}${researchTeam()}${primary(t('Back to experience', 'العودة للتجربة'), "go('home')")}`;
            break;
        // الإحصائيات المحلية
        case 'live': {
            h = `<h1>${t('Live insights','عاداتنا الرقمية بالأرقام')}</h1><p>${t('Exhibition responses, not validated research findings.','مشاركات المعرض وليست نتائج بحثية معتمدة.')}</p><div id="live-data" aria-live="polite">${t('Loading…','جارٍ التحميل…')}</div><button onclick="loadLive()">${t('Refresh','تحديث')}</button>${primary(t('Home','الرئيسية'),"go('home')")}`;
            break;
        }
    }
    app.innerHTML = `<section class="panel">${h}</section>`;
    if(page==='live')loadLive();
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


// تحديث لوحة المتصدرين كل 15 ثانية أثناء فتحها
setInterval(()=>{if(page==='live')loadLive();},15000);
