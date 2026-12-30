export type Language = 'en' | 'am' | 'fr' | 'zh' | 'ar'
export const languages: Record<Language, string> = { en: 'English', am: 'አማርኛ', fr: 'Français', zh: '中文', ar: 'العربية' }

const labels = [
  'title', 'loading', 'menu', 'close', 'language', 'certificate', 'replay', 'back', 'drag', 'portrait',
  'works', 'others', 'bio', 'voice', 'provisional', 'item', 'region', 'serial', 'notIssued', 'maker', 'discipline',
] as const
const pilotLabels = [
  'payout', 'payoutPending', 'entrySource', 'nfc', 'qr', 'direct', 'pattern', 'patternPending', 'viewPayout',
  'leaveNote', 'saveNote', 'noteSaved', 'requestPiece', 'inquiryDrafted', 'openDraft', 'telemetry',
  'makerApplause', 'shopperNotes', 'customInquiries',
  'material', 'technique', 'scrollArtist', 'backToStage', 'activeOnStage', 'resetView', 'dragAxes',
  'prevPiece', 'nextPiece', 'choosePiece', 'nextUp', 'stageMotto', 'applause', 'noted',
  'ageLabel', 'experienceLabel', 'craftTimeLabel', 'storyHeading', 'priceTagLift', 'directArtisanLabel', 'materialsLabel', 'etteOpsLabel',
  'tipButton', 'tipEyebrow', 'tipHeading', 'tipLead', 'tipChannelLabel', 'telebirr', 'cbe', 'tipAmountLabel',
  'tipRecipientLabel', 'tipAccountLabel', 'tipCopy', 'tipCopied', 'tipCopyFailed', 'tipDial', 'tipSubmit', 'tipConfirmed', 'tipDemoBadge', 'tipsLogged',
  'sameArtisan', 'exploreWorks',
] as const
type Labels = Record<(typeof labels)[number] | (typeof pilotLabels)[number], string> & { statuses: [string, string, string] }
const strings: Record<Language, string[]> = {
  en: ['Live Artifact View','Verifying artifact','Menu','Close','Language','Certificate of Authenticity','Replay Loading Intro','Maker Studio','Drag to rotate · 360°','Maker profile','Works by this artisan','Other ETTE artisans','[TODO: approved artisan biography]','[TODO: maker voice note]','Illustrative specimen · maker details pending','Item','Region','Serial','Sample record · No certificate issued','Artisan','Craft discipline'],
  am: ['የዕደ ጥበብ ቀጥታ ማሳያ','የእጅ ሥራውን በማረጋገጥ ላይ','ማውጫ','ዝጋ','ቋንቋ','የእውነተኛነት ማረጋገጫ','መግቢያውን ደግመህ አሳይ','የሠሪው ስቱዲዮ','ለማዞር ይጎትቱ · 360°','የሠሪው መገለጫ','የዚህ ባለሙያ ሥራዎች','ሌሎች የ ETTE ባለሙያዎች','[ለመጨመር፡ የተፈቀደ የባለሙያው ታሪክ]','[ለመጨመር፡ የሠሪው የድምፅ መልዕክት]','የማሳያ ናሙና · የሠሪው መረጃ ገና አልተረጋገጠም','ዕቃ','ክልል','ተከታታይ ቁጥር','የናሙና መዝገብ · ማረጋገጫ አልተሰጠም','ባለሙያ','የዕደ ጥበብ ዘርፍ'],
  fr: ['Objet en direct','Vérification de l’objet','Menu','Fermer','Langue','Certificat d’authenticité','Rejouer l’introduction','Studio Artisan','Glisser pour tourner · 360°','Profil de l’artisan','Œuvres de cet artisan','Autres artisans ETTE','[À AJOUTER : biographie approuvée]','[À AJOUTER : note vocale de l’artisan]','Spécimen illustratif · identité à confirmer','Objet','Région','Numéro de série','Fiche de démonstration · Aucun certificat émis','Artisan','Spécialité'],
  zh: ['工艺品互动展览','正在验证工艺品','菜单','关闭','语言','真品证书','重播开场','工匠工作室','拖动旋转 · 360°','工匠档案','这位工匠的作品','其他 ETTE 工匠','[待补充：经批准的工匠简介]','[待补充：工匠语音]','示意样品 · 工匠信息待确认','物件','地区','序列号','样例记录 · 尚未签发证书','工匠','工艺专长'],
  ar: ['عرض القطعة الحرفية','جارٍ التحقق من القطعة','القائمة','إغلاق','اللغة','شهادة الأصالة','إعادة عرض المقدمة','استوديو الحرفي','اسحب للتدوير · 360°','ملف الحرفي','أعمال هذا الحرفي','حرفيون آخرون لدى ETTE','[يُضاف لاحقًا: نبذة معتمدة عن الحرفي]','[يُضاف لاحقًا: تسجيل صوتي للحرفي]','نموذج توضيحي · بيانات الحرفي قيد التحقق','القطعة','المنطقة','الرقم التسلسلي','سجل تجريبي · لم تصدر شهادة','الحرفي','التخصص الحرفي'],
}
const loadingStatuses: Record<Language, [string, string, string]> = {
  en: ['Scanning ቅኔ Tag', 'Loading artifact geometry', 'Authenticated · ETTE since 1965'],
  am: ['ቅኔ ታግን በመቃኘት ላይ', 'የዕቃውን ቅርጽ በመጫን ላይ', 'ተረጋግጧል · ETTE ከ1965 ጀምሮ'],
  fr: ['Lecture du tag ቅኔ', 'Chargement de la géométrie', 'Authentifié · ETTE depuis 1965'],
  zh: ['正在扫描 ቅኔ 标签', '正在加载工艺品模型', '验证完成 · ETTE 始于 1965 年'],
  ar: ['جارٍ مسح وسم ቅኔ', 'جارٍ تحميل مجسّم القطعة', 'اكتمل التحقّق · ETTE منذ 1965'],
}
const pilotStrings: Record<Language, Record<(typeof pilotLabels)[number], string>> = {
  en: {
    payout: 'Price Breakdown', payoutPending: '[TODO: verified ETTE maker payout %]', entrySource: 'Tag Entry Source', nfc: 'NFC tap', qr: 'QR scan', direct: 'Direct preview',
    pattern: 'Cultural Meaning', patternPending: '[TODO: verified cultural pattern meaning and craft heritage]', viewPayout: 'View Certificate & Price Breakdown',
    leaveNote: 'Leave a note for this artisan', saveNote: 'Save', noteSaved: 'Note kept in this preview only.',
    requestPiece: 'Request a Custom Piece', inquiryDrafted: 'Custom-piece inquiry drafted in this preview. Nothing was sent.', openDraft: 'Open email draft',
    telemetry: 'Pilot telemetry (session preview)', makerApplause: 'Maker applause', shopperNotes: 'Shopper notes', customInquiries: 'Custom inquiries',
    material: 'Material', technique: 'Technique', scrollArtist: 'Meet the maker', backToStage: 'Back to 3D stage', activeOnStage: 'On stage', resetView: 'Reset view', dragAxes: 'Drag X / Y to rotate & tilt · Hover to inspect',
    prevPiece: 'Previous piece', nextPiece: 'Next piece', choosePiece: 'Piece in collection:', nextUp: 'Up next', stageMotto: 'Built by hand to last for generations',
    applause: 'Send Applause to Maker', noted: 'Appreciation noted for maker',
    ageLabel: 'Age', experienceLabel: 'Experience', craftTimeLabel: 'Craft Time', storyHeading: 'The Story',
    priceTagLift: 'Includes a 10% craft provenance share above the 12,000 ETB base', directArtisanLabel: 'Direct to Artisan (no middleman)', materialsLabel: 'Wood & Materials', etteOpsLabel: 'ETTE Store & Operations',
    tipButton: 'Tip Artist (Telebirr / CBE)', tipEyebrow: '100% Direct to Artisan · No Middleman', tipHeading: 'Tip the Artist Directly',
    tipLead: 'Send appreciation straight to the artisan’s Telebirr wallet or CBE bank account.',
    tipChannelLabel: 'Choose payment method', telebirr: 'Telebirr', cbe: 'CBE Bank',
    tipAmountLabel: 'Select or enter amount (ETB)', tipRecipientLabel: 'Recipient name', tipAccountLabel: 'Direct account / phone',
    tipCopy: 'Copy', tipCopied: 'Copied', tipCopyFailed: 'Copy failed',
    tipDial: 'Dial Telebirr (*127#)', tipSubmit: 'Confirm Direct Tip',
    tipConfirmed: 'Thank you! Tip recorded in this demo preview (no real payment processed).',
    tipDemoBadge: 'Demo placeholder details · For direct transfer preview', tipsLogged: 'Direct tips logged',
    sameArtisan: 'By this artist', exploreWorks: 'Other works by this artist and fellow makers',
  },
  am: {
    payout: 'የዋጋ ዝርዝር', payoutPending: '[ለመጨመር፡ በ ETTE የተረጋገጠ የሠሪው የክፍያ መቶኛ]', entrySource: 'መለያው የተከፈተበት መንገድ', nfc: 'በ NFC በመንካት', qr: 'በ QR ቅኝት', direct: 'ቀጥታ ቅድመ እይታ',
    pattern: 'ባህላዊ ትርጉም', patternPending: '[ለመጨመር፡ የተረጋገጠ የጥለቱ ትርጉምና የዕደ ጥበቡ ቅርስ]', viewPayout: 'ማረጋገጫውንና የዋጋ ዝርዝሩን ይመልከቱ',
    leaveNote: 'ለዚህ ባለሙያ መልዕክት ይተዉ', saveNote: 'አስቀምጥ', noteSaved: 'መልዕክቱ በዚህ ቅድመ እይታ ብቻ ተቀምጧል።',
    requestPiece: 'ልዩ የእጅ ሥራ ይጠይቁ', inquiryDrafted: 'የልዩ ሥራ ጥያቄ ረቂቅ በዚህ ቅድመ እይታ ተዘጋጅቷል። ምንም አልተላከም።', openDraft: 'የኢሜይል ረቂቁን ይክፈቱ',
    telemetry: 'የሙከራ መለኪያዎች (የዚህ ክፍለ ጊዜ ቅድመ እይታ)', makerApplause: 'የሠሪ አድናቆት', shopperNotes: 'የገዢዎች መልዕክቶች', customInquiries: 'የልዩ ሥራ ጥያቄዎች',
    material: 'ቁሳቁስ', technique: 'ዘዴ', scrollArtist: 'ሠሪውን ይተዋወቁ', backToStage: 'ወደ 3D መድረክ ተመለስ', activeOnStage: 'በመድረክ ላይ', resetView: 'እይታውን ዳግም አስጀምር', dragAxes: 'ለማዞርና ወደ ላይ/ታች ለማዘንበል X / Y ይጎትቱ',
    prevPiece: 'ቀዳሚ ዕቃ', nextPiece: 'ቀጣይ ዕቃ', choosePiece: 'በስብስቡ ውስጥ ያሉ ዕቃዎች፦', nextUp: 'ቀጣይ', stageMotto: 'ለትውልድ እንዲቆይ በእጅ የተሠራ',
    applause: 'ለሠሪው አድናቆት ይግለጹ', noted: 'አድናቆት ለሠሪው ተመዝግቧል',
    ageLabel: 'ዕድሜ', experienceLabel: 'ልምድ', craftTimeLabel: 'የሥራ ጊዜ', storyHeading: 'የሠሪው ታሪክ',
    priceTagLift: 'ከ12,000 ETB መነሻ ዋጋ በላይ 10% የቅርስና የታሪክ ድርሻን ያካትታል', directArtisanLabel: 'ቀጥታ ለባለሙያው (ያለ ደላላ)', materialsLabel: 'እንጨትና ቁሳቁስ', etteOpsLabel: 'የETTE ሱቅና አገልግሎት',
    tipButton: 'ለባለሙያው ጉርሻ ይላኩ (Telebirr / CBE)', tipEyebrow: '100% ቀጥታ ለባለሙያው · ያለ ደላላ', tipHeading: 'ለባለሙያው በቀጥታ ጉርሻ ይላኩ',
    tipLead: 'አድናቆትዎን በቀጥታ ወደ ባለሙያው የቴሌብር ወይም የኢትዮጵያ ንግድ ባንክ (CBE) ሂሳብ ይላኩ።',
    tipChannelLabel: 'የመክፈያ መንገድ ይምረጡ', telebirr: 'ቴሌብር (Telebirr)', cbe: 'ንግድ ባንክ (CBE)',
    tipAmountLabel: 'መጠን ይምረጡ ወይም ያስገቡ (ETB)', tipRecipientLabel: 'ተቀባይ ስም', tipAccountLabel: 'ቀጥታ ስልክ / ሂሳብ ቁጥር',
    tipCopy: 'ቅዳ', tipCopied: 'ተቀድቷል', tipCopyFailed: 'መቅዳት አልተቻለም',
    tipDial: 'ቴሌብር ይክፈቱ (*127#)', tipSubmit: 'ቀጥታ ጉርሻውን ያረጋግጡ',
    tipConfirmed: 'እናመሰግናለን! ጉርሻው በዚህ ቅድመ እይታ ተመዝግቧል (እውነተኛ ክፍያ አልተፈጸመም)።',
    tipDemoBadge: 'የሙከራ ናሙና ሂሳብ · ለቀጥታ ክፍያ ማሳያ', tipsLogged: 'ቀጥታ የተላኩ ጉርሻዎች',
    sameArtisan: 'የዚህ ባለሙያ', exploreWorks: 'የዚህ ባለሙያና የሌሎች ባለሙያዎች ሥራዎች',
  },
  fr: {
    payout: 'Détail du prix', payoutPending: '[À AJOUTER : pourcentage vérifié de la part artisan ETTE]', entrySource: 'Mode d’accès au tag', nfc: 'Contact NFC', qr: 'Scan QR', direct: 'Aperçu direct',
    pattern: 'Signification culturelle', patternPending: '[À AJOUTER : signification vérifiée du motif et patrimoine artisanal]', viewPayout: 'Voir le certificat et le prix',
    leaveNote: 'Laisser un mot à cet artisan', saveNote: 'Enregistrer', noteSaved: 'Note conservée uniquement dans cet aperçu.',
    requestPiece: 'Demander une pièce sur mesure', inquiryDrafted: 'Un brouillon de demande a été créé dans cet aperçu. Rien n’a été envoyé.', openDraft: 'Ouvrir le brouillon du courriel',
    telemetry: 'Indicateurs du pilote (aperçu de la session)', makerApplause: 'Applaudissements', shopperNotes: 'Notes des visiteurs', customInquiries: 'Demandes sur mesure',
    material: 'Matière', technique: 'Technique', scrollArtist: 'Découvrir l’artisan', backToStage: 'Retour à la vue 3D', activeOnStage: 'À l’écran', resetView: 'Réinitialiser', dragAxes: 'Glisser X / Y pour tourner et incliner · Survoler pour inspecter',
    prevPiece: 'Pièce précédente', nextPiece: 'Pièce suivante', choosePiece: 'Pièce de la série :', nextUp: 'À suivre', stageMotto: 'Sculpté à la main pour traverser les générations',
    applause: 'Applaudir l’artisan', noted: 'Appréciation notée pour l’artisan',
    ageLabel: 'Âge', experienceLabel: 'Expérience', craftTimeLabel: 'Temps de travail', storyHeading: 'L’Histoire',
    priceTagLift: 'Inclut 10 % dédiés au récit artisanal au-dessus de la base de 12 000 ETB', directArtisanLabel: 'Direct à l’artisan (sans intermédiaire)', materialsLabel: 'Bois & matériaux', etteOpsLabel: 'Boutique & opérations ETTE',
    tipButton: 'Pourboire direct (Telebirr / CBE)', tipEyebrow: '100 % direct à l’artisan · Sans intermédiaire', tipHeading: 'Soutenir l’artisan directement',
    tipLead: 'Envoyez un pourboire directement vers le portefeuille Telebirr ou le compte CBE de l’artisan.',
    tipChannelLabel: 'Choisir le mode de paiement', telebirr: 'Telebirr', cbe: 'Banque CBE',
    tipAmountLabel: 'Montant (ETB)', tipRecipientLabel: 'Bénéficiaire', tipAccountLabel: 'Numéro Telebirr / compte CBE',
    tipCopy: 'Copier', tipCopied: 'Copié', tipCopyFailed: 'Échec de copie',
    tipDial: 'Composer Telebirr (*127#)', tipSubmit: 'Confirmer le pourboire',
    tipConfirmed: 'Merci ! Pourboire enregistré dans cet aperçu (aucun paiement réel débité).',
    tipDemoBadge: 'Coordonnées de démonstration · Aperçu de paiement direct', tipsLogged: 'Pourboires enregistrés',
    sameArtisan: 'Du même artisan', exploreWorks: 'Autres œuvres de l’artisan et d’autres créateurs',
  },
  zh: {
    payout: '价格构成', payoutPending: '[待补充：经核实的 ETTE 工匠分成比例]', entrySource: '标签访问来源', nfc: 'NFC 轻触', qr: '二维码扫描', direct: '直接预览',
    pattern: '文化寓意', patternPending: '[待补充：经核实的纹样含义与工艺传承]', viewPayout: '查看证书与价格构成',
    leaveNote: '给这位工匠留言', saveNote: '保存', noteSaved: '留言仅保存在本次预览中。',
    requestPiece: '申请定制作品', inquiryDrafted: '定制咨询草稿已在本次预览中创建。未发送任何内容。', openDraft: '打开邮件草稿',
    telemetry: '试点数据（本次会话预览）', makerApplause: '为工匠鼓掌', shopperNotes: '访客留言', customInquiries: '定制咨询',
    material: '材料', technique: '工艺', scrollArtist: '认识工匠', backToStage: '返回 3D 展台', activeOnStage: '当前展示', resetView: '重置视角', dragAxes: '拖动 X / Y 轴旋转与俯仰 · 悬停细看',
    prevPiece: '上一件作品', nextPiece: '下一件作品', choosePiece: '选择同系列作品：', nextUp: '下一件', stageMotto: '纯手工雕琢，传世匠心',
    applause: '为工匠鼓掌', noted: '已记下对该工匠的赞赏',
    ageLabel: '年龄', experienceLabel: '从业经验', craftTimeLabel: '制作周期', storyHeading: '匠人故事',
    priceTagLift: '在 12,000 ETB 基础工价之上包含 10% 工艺溯源价值', directArtisanLabel: '直付工匠（无中间商）', materialsLabel: '木材与耗材', etteOpsLabel: 'ETTE 门店与运营',
    tipButton: '直接打赏工匠 (Telebirr / CBE)', tipEyebrow: '100% 直达工匠 · 无中间环节', tipHeading: '直接向工匠打赏',
    tipLead: '将心意直接转入工匠本人的 Telebirr 钱包或埃塞俄比亚商业银行（CBE）账户。',
    tipChannelLabel: '选择支付渠道', telebirr: 'Telebirr', cbe: 'CBE 商业银行',
    tipAmountLabel: '选择或输入金额 (ETB)', tipRecipientLabel: '收款人', tipAccountLabel: '直付账号 / 手机号',
    tipCopy: '复制', tipCopied: '已复制', tipCopyFailed: '复制失败',
    tipDial: '拨打 Telebirr (*127#)', tipSubmit: '确认直付打赏',
    tipConfirmed: '感谢您的心意！打赏已记录在本演示预览中（未发生真实扣款）。',
    tipDemoBadge: '演示占位账号 · 直付体验预览', tipsLogged: '直接打赏次数',
    sameArtisan: '同一工匠', exploreWorks: '该工匠及其他匠人的更多作品',
  },
  ar: {
    payout: 'تفصيل السعر', payoutPending: '[يُضاف لاحقًا: النسبة المعتمدة لحصة الحرفي لدى ETTE]', entrySource: 'طريقة فتح الوسم', nfc: 'لمسة NFC', qr: 'مسح رمز QR', direct: 'معاينة مباشرة',
    pattern: 'المعنى الثقافي', patternPending: '[يُضاف لاحقًا: المعنى الموثّق للزخرفة والتراث الحرفي]', viewPayout: 'عرض الشهادة وتفصيل السعر',
    leaveNote: 'اترك رسالة لهذا الحرفي', saveNote: 'حفظ', noteSaved: 'حُفظت الرسالة في هذه المعاينة فقط.',
    requestPiece: 'اطلب قطعة حسب الطلب', inquiryDrafted: 'أُعدّت مسودة الطلب في هذه المعاينة. لم يُرسل شيء.', openDraft: 'فتح مسودة البريد الإلكتروني',
    telemetry: 'مؤشرات التجربة (معاينة الجلسة)', makerApplause: 'التصفيق للحرفيين', shopperNotes: 'رسائل الزوار', customInquiries: 'طلبات القطع المخصصة',
    material: 'المادة', technique: 'التقنية', scrollArtist: 'تعرّف على الحرفي', backToStage: 'العودة إلى العرض ثلاثي الأبعاد', activeOnStage: 'قيد العرض', resetView: 'إعادة الضبط', dragAxes: 'اسحب X / Y للتدوير والإمالة · مرّر المؤشر للمعاينة',
    prevPiece: 'القطعة السابقة', nextPiece: 'القطعة التالية', choosePiece: 'اختر قطعة من المجموعة:', nextUp: 'التالي', stageMotto: 'منحوت باليد ليدوم عبر الأجيال',
    applause: 'صفّق للحرفي', noted: 'سُجّل تقديرك للحرفي',
    ageLabel: 'العمر', experienceLabel: 'الخبرة', craftTimeLabel: 'مدة الصنع', storyHeading: 'القصة',
    priceTagLift: 'يتضمن 10% للتوثيق التراثي فوق السعر الأساسي البالغ 12,000 ETB', directArtisanLabel: 'مباشرة للحرفي (دون وسيط)', materialsLabel: 'الخشب والمواد', etteOpsLabel: 'متاجر ETTE والتشغيل',
    tipButton: 'إكرامية للحرفي (Telebirr / CBE)', tipEyebrow: '100% مباشرة للحرفي · دون وسيط', tipHeading: 'ادعم الحرفي مباشرة',
    tipLead: 'أرسل إكرامية تقديرية مباشرة إلى محفظة Telebirr أو حساب البنك التجاري الإثيوبي (CBE) الخاص بالحرفي.',
    tipChannelLabel: 'اختر وسيلة الدفع', telebirr: 'Telebirr', cbe: 'بنك CBE',
    tipAmountLabel: 'اختر أو أدخل المبلغ (ETB)', tipRecipientLabel: 'المستلم', tipAccountLabel: 'رقم الهاتف / الحساب المباشر',
    tipCopy: 'نسخ', tipCopied: 'تم النسخ', tipCopyFailed: 'تعذّر النسخ',
    tipDial: 'طلب Telebirr (*127#)', tipSubmit: 'تأكيد الإكرامية المباشرة',
    tipConfirmed: 'شكرًا لك! تم تسجيل الإكرامية في هذه المعاينة (لم يتم خصم أي مبلغ حقيقي).',
    tipDemoBadge: 'بيانات حساب تجريبية · معاينة التحويل المباشر', tipsLogged: 'الإكراميات المسجلة',
    sameArtisan: 'من نفس الحرفي', exploreWorks: 'أعمال أخرى للحرفي وبقية الحرفيين',
  },
}
export function getLabels(lang: Language): Labels {
  return {
    ...Object.fromEntries(labels.map((key, i) => [key, strings[lang][i]])),
    ...pilotStrings[lang],
    statuses: loadingStatuses[lang],
  } as Labels
}

type CatalogEntry = [string, string, string, string, string, string, string, [string, string, string]]
const catalog: Record<Language, CatalogEntry[]> = {
  en: [
    ['Hand-Carved Timber','Addis Ababa (Roots in Axum, Northern Ethiopia)','Local Wanza wood & beeswax','Hand carving · 10–14 days','Debre Damo Chair','Hand-Carved Coffee Table','Ceremonial Stool',[
      'Carved entirely by hand from local Wanza wood and finished with natural beeswax over 10 to 14 days—no factories or shortcuts.',
      'A hand-carved Wanza wood coffee table featuring stepped northern monastery edges and a warm beeswax luster.',
      'A sturdy ceremonial stool carved from seasoned Wanza timber, echoing ancient Debre Damo architectural balance.',
    ]],
    ['Clay pottery','Oromia','Clay','Hand-forming','Earthen jar','Clay bowl','Tall clay vessel',[
      'Hand-coiled from mineral-rich Rift Valley clay and burnished smooth with river stones before open-hearth firing.',
      'A wide, low-rimmed serving bowl shaped by hand for traditional coffee-ceremony gatherings and shared hospitality.',
      'An elongated ceremonial vessel with scored neck bands, balanced proportions, and warm smoked terracotta finish.',
    ]],
    ['Basket weaving','Harari','Plant fiber','Coil weaving','Coiled basket','Woven platter','Tall fiber basket',[
      'Tightly coiled grasses dyed in natural ochre and terracotta, structured to hold spice blends and ceremonial breads.',
      'A broad wall-or-table platter featuring radiating Harari geometry and crisp rhythmic stitch work across the rim.',
      'A deep vertical storage basket reinforced along the shoulder with contrasting natural-dyed reed coils.',
    ]],
    ['Cotton weaving','Gamo highlands · Dorze','Cotton','Hand-weaving','Dorze cotton wrap','Striped cotton runner','Woven shoulder cloth',[
      'Woven on traditional pit looms in the Gamo highlands with breathable hand-spun cotton and vibrant Tilet geometric borders.',
      'A crisp table runner patterned with parallel charcoal selvedges and terracotta bands woven in small family batches.',
      'A lightweight ceremonial shoulder cloth finished with hand-knotted fringe and dense protective diamond weave.',
    ]],
    ['Leatherwork','Addis Ababa','Leather','Stitching','Stitched folio','Leather pouch','Leather sleeve',[
      'Vegetable-tanned Ethiopian highland leather, hand-cut and saddle-stitched with waxed natural linen thread.',
      'A compact everyday pouch edged with dark burnished trim and durable double-needle hand stitching.',
      'A tailored travel sleeve crafted from supple full-grain hide designed to soften and deepen in tone over years.',
    ]],
  ],
  am: [
    ['በእጅ የተቀረጸ እንጨት','አዲስ አበባ (መነሻ አክሱም፣ ሰሜን ኢትዮጵያ)','የአገር ውስጥ ዋንዛ እንጨትና የተፈጥሮ ሰም','በእጅ መቅረጽ · 10–14 ቀናት','የደብረ ዳሞ ወንበር','በእጅ የተቀረጸ የቡና ጠረጴዛ','ባህላዊ የእንጨት በርጩማ',[
      'ያለ ምንም ፋብሪካ ከ10 እስከ 14 ቀናት ከአገር ውስጥ ዋንዛ እንጨት በእጅ ተቀርጾ በተፈጥሮ ሰም የተወለወለ።',
      'የሰሜን ኢትዮጵያን ጥንታዊ የገዳም ቅርጽ የሚያሳይና በተፈጥሮ ሰም የተሸፈነ የዋንዛ እንጨት የቡና ጠረጴዛ።',
      'በጠንካራ የዋንዛ እንጨት በእጅ ተቀርጾ ለዘመናት እንዲቆይ የተሠራ ባህላዊ በርጩማ።',
    ]],
    ['የሸክላ ሥራ','ኦሮሚያ','ሸክላ','በእጅ መቅረጽ','የሸክላ ማሰሮ','የሸክላ ሳህን','ረጅም የሸክላ ዕቃ',[
      'ከኦሮሚያ ማዕድን የበለጸገ ሸክላ በእጅ ተቀርጾ በወንዝ ድንጋይ የተወለወለ የተፈጥሮ ማሰሮ።',
      'ለባህላዊ የቡና ሥነ ሥርዓትና ለጋራ መስተንግዶ በእጅ የተሠራ ሰፊ የሸክላ ሳህን።',
      'በአንገቱ ዙሪያ የተቀረጹ መስመሮች ያሉት፣ ሞቅ ያለ የተፈጥሮ ሸክላ ቀለም ያለው ረጅም ዕቃ።',
    ]],
    ['የቅርጫት ሥራ','ሐረሪ','የእፅዋት ክር','ጠምዝማዛ ሽመና','የተሸመነ ቅርጫት','የተሸመነ ሰፌድ','ረጅም ቅርጫት',[
      'በተፈጥሮ ቀለም በተነከሩ ሣሮች በጥብቅ ተጠምዝዞ የተሠራ ባህላዊ የሐረር ቅርጫት።',
      'የሐረርን የጂኦሜትሪ ጥበብና ጥሩ ስፌት የሚያሳይ ሰፊ የጠረጴዛና የግድግዳ ሰፌድ።',
      'በጠንካራ የእፅዋት ክር የተጠቀለለና ከላይ ወደ ታች ውብ ቅርፅ ያለው ረጅም ማስቀመጫ ቅርጫት።',
    ]],
    ['የጥጥ ሽመና','የጋሞ ደጋዎች · ዶርዜ','ጥጥ','የእጅ ሽመና','የዶርዜ የጥጥ ልብስ','ባለመስመር የጥጥ ጨርቅ','የተሸመነ ነጠላ',[
      'በጋሞ ደጋዎች በባህላዊ የሽመና መሣሪያ በእጅ ከተፈተለ ጥጥ እና ከደማቅ ጥለት ጋር የተሸመነ።',
      'በጥቁርና በቀይ ሸክላ ቀለም መስመሮች የተጌጠ፣ ለመመገቢያ ጠረጴዛ የተዘጋጀ የእጅ ሽመና ጨርቅ።',
      'በእጅ የተቋጠሩ ዘርፎችና ጥብቅ የአልማዝ ጥለት ያለው ቀላልና ውብ የትከሻ ነጠላ።',
    ]],
    ['የቆዳ ሥራ','አዲስ አበባ','ቆዳ','ስፌት','የተሰፋ ማህደር','የቆዳ ከረጢት','የቆዳ ሽፋን',[
      'በተፈጥሮ ዘዴ የተለፋ የኢትዮጵያ ቆዳ፣ በእጅ ተቆርጦ በሰም በተነከረ ክር የተሰፋ።',
      'ጥቁር ጠርዝና ጠንካራ ድርብ የእጅ ስፌት ያለው ዕለታዊ አጠቃቀም የቆዳ ከረጢት።',
      'ለጉዞና ለረጅም ጊዜ አገልግሎት የተሠራ ለስላሳና ጥራት ያለው የቆዳ ሽፋን።',
    ]],
  ],
  fr: [
    ['Bois sculpté à la main','Addis-Abeba (Origines à Axoum, Nord de l’Éthiopie)','Bois local de Wanza & cire d’abeille','Sculpture main · 10–14 jours','Chaise Debre Damo','Table basse sculptée','Tabouret cérémoniel',[
      'Sculptée entièrement à la main dans du bois de Wanza local et lustrée à la cire d’abeille pendant 10 à 14 jours.',
      'Une table basse en bois de Wanza aux arêtes en gradins inspirées des monastères du Nord.',
      'Un tabouret cérémoniel robuste sculpté dans le Wanza, alliant équilibre géométrique et patine naturelle.',
    ]],
    ['Poterie','Oromia','Argile','Modelage à la main','Jarre en terre','Bol en argile','Vase haut en argile',[
      'Façonnée au colombin dans une argile minérale de la vallée du Rift et lissée au galet avant cuisson.',
      'Un bol large façonné à la main pour le service et la convivialité de la cérémonie du café.',
      'Un grand vase cérémoniel aux gorges incisées et à la patine terre cuite chaleureuse.',
    ]],
    ['Vannerie','Harar','Fibre végétale','Vannerie spiralée','Panier spiralé','Plateau tressé','Panier haut',[
      'Brins d’herbe teints aux pigments naturels et enroulés en spirale serrée selon la tradition hararie.',
      'Un large plateau tressé aux motifs géométriques rayonnants et coutures rythmées sur le rebord.',
      'Un panier vertical profond renforcé à l’épaule par des anneaux de fibres végétales contrastées.',
    ]],
    ['Tissage du coton','Hauts plateaux du Gamo · Dorzé','Coton','Tissage à la main','Étoffe dorzé','Chemin de table rayé','Étole tissée',[
      'Tissée sur métier traditionnel dans les hauts plateaux du Gamo en coton filé main aux motifs Tilet géométriques.',
      'Un chemin de table net orné de lisières anthracite et de bandes terre cuite tissées en petites séries.',
      'Une étole cérémonielle légère bordée de franges nouées à la main et de motifs en losanges.',
    ]],
    ['Maroquinerie','Addis-Abeba','Cuir','Couture','Porte-documents cousu','Pochette en cuir','Étui en cuir',[
      'Cuir éthiopien au tannage végétal, découpé à la main et cousu au point sellier au fil de lin ciré.',
      'Une pochette du quotidien aux tranches brunies et coutures renforcées à la main.',
      'Un étui de voyage souple en cuir pleine fleur qui se patine élégamment avec le temps.',
    ]],
  ],
  zh: [
    ['手工木雕','亚的斯亚贝巴（祖籍埃塞北部阿克苏姆）','本地 Wanza 硬木与天然蜂蜡','手工雕刻 · 10–14 天','德布雷达莫雕花椅','手工雕花咖啡桌','传统仪式木凳',[
      '采用埃塞本地 Wanza 木材全手工雕刻，耗时 10 至 14 天打磨并以天然蜂蜡抛光，不经工厂量产，传世耐用。',
      '以阶梯式北方修道院边缘纹样手工雕刻而成的 Wanza 木咖啡桌，呈现温润蜂蜡质感。',
      '取自风干 Wanza 硬木的手工仪式圆凳，兼顾结构稳固与古代建筑美感。',
    ]],
    ['陶艺','奥罗米亚','陶土','手工塑形','陶罐','陶碗','高身陶器',[
      '取自东非大裂谷的富矿陶土手工盘筑成型，以鹅卵石打磨抛光后露天烧制。',
      '宽口浅腹的手捏陶碗，专为埃塞俄比亚传统咖啡仪式与共享款待而制。',
      '修长典雅的高身仪式陶瓶，颈部带有手工刻划纹饰与温润赤陶光泽。',
    ]],
    ['篮编工艺','哈勒尔','植物纤维','盘编','盘编篮','编织托盘','高身编织篮',[
      '采用天然赭石与红土染色的草茎紧致盘编而成，传统上用于盛放香料与礼饼。',
      '宽阔的编织托盘，展现哈勒尔放射状几何图案与工整细密的锁边工艺。',
      '立式高身收纳篮，肩部以双色天然植物纤维盘绕加固。',
    ]],
    ['棉织工艺','加莫高地 · 多尔泽','棉','手工织造','多尔泽棉披巾','条纹棉桌旗','手织披肩',[
      '由加莫高地织工在传统地坑织机上以手纺棉线织就，带有标志性 Tilet 几何边缘。',
      '质感挺括的手织桌旗，融合深炭色边线与赤陶红条纹，小批量匠心出品。',
      '轻盈透气的手工披肩，搭配手结流苏与细密菱形保护纹样。',
    ]],
    ['皮革工艺','亚的斯亚贝巴','皮革','缝制','缝制文件夹','皮袋','皮套',[
      '精选埃塞俄比亚高地植鞣牛皮，手工裁剪并以打蜡亚麻线马鞍针法缝合。',
      '边缘经深色磨光封边处理的日常小皮袋，采用耐用双针手缝工艺。',
      '头层全粒面牛皮旅行保护套，随日常使用会沉淀出愈发温润的色泽。',
    ]],
  ],
  ar: [
    ['نحت الخشب اليدوي','أديس أبابا (الجذور في أكسوم، شمال إثيوبيا)','خشب وانزا محلي وشمع العسل','نحت يدوي · 10–14 يومًا','كرسي دبري دامو','طاولة قهوة منحوتة يدويًا','مقعد احتفالي منحوت',[
      'منحوت بالكامل يدويًا من خشب وانزا المحلي ومصقول بشمع العسل الطبيعي خلال 10 إلى 14 يومًا دون مصانع ليدوم لأجيال.',
      'طاولة قهوة من خشب وانزا بحواف متدرجة تستلهم طراز الأديرة الأثرية في شمال إثيوبيا.',
      'مقعد احتفالي متين منحوت من خشب وانزا المجفف بتوازن معماري تقليدي.',
    ]],
    ['صناعة الفخار','أوروميا','طين','تشكيل يدوي','جرة فخارية','وعاء طيني','إناء فخاري طويل',[
      'مشكل يدويًا من طين الوادي المتصدع الغني بالمعادن ومصقول بحصى الأنهار قبل الشيّ.',
      'وعاء واسع بحافة منخفضة صُنع يدويًا لمجالس القهوة الإثيوبية التقليدية والضيافة.',
      'إناء احتفالي طويل بنقوش محزوزة على العنق ولمسة طينية دافئة متوازنة.',
    ]],
    ['نسج السلال','هرر','ألياف نباتية','نسج حلزوني','سلة حلزونية','صينية منسوجة','سلة طويلة',[
      'أعشاب مجدولة بإحكام ومصبوغة بألوان المغرة والطين الطبيعية لحفظ التوابل والضيافة.',
      'صينية عريضة تعرض الهندسة الهررية المشعة وغرز الحواف الإيقاعية المتقنة.',
      'سلة تخزين عمودية عميقة مقوّاة عند الكتف بحلقات من القصب المصبوغ طبيعيًا.',
    ]],
    ['نسيج القطن','مرتفعات غامو · دورزي','قطن','نسج يدوي','وشاح دورزي قطني','مفرش قطني مخطط','رداء كتف منسوج',[
      'منسوج على الأنوال التقليدية في مرتفعات غامو من قطن مغزول يدويًا مع حواف هندسية زاهية.',
      'مفرش طاولة متماسك مزدان بخطوط فحمية متوازية وأشرطة طينية منسوجة على دفعات صغيرة.',
      'رداء كتف خفيف منتهٍ بأهداب معقودة يدويًا ونقشة معينات متقنة.',
    ]],
    ['أشغال الجلد','أديس أبابا','جلد','خياطة','حافظة مخيطة','جراب جلدي','غلاف جلدي',[
      'جلد إثيوبي مدبوغ نباتيًا، مقصوص يدويًا ومخيط بغرزة السرج بخيط كتان مشمّع.',
      'جراب يومي مدمج بحواف مصقولة داكنة وخياطة يدوية مزدوجة متينة.',
      'غلاف سفر مفصّل من الجلد الطبيعي الكامل يزداد جمالًا وعمقًا مع مرور السنوات.',
    ]],
  ],
}

export type PriceSplit = {
  finalPrice: string
  untaggedPrice: string
  artisanAmount: string
  artisanPct: number
  materialsAmount: string
  materialsPct: number
  etteAmount: string
  ettePct: number
}

export function getMakers(lang: Language) {
  const hailuByLang: Record<Language, {
    name: string
    age: string
    experience: string
    craftTime: string
    bio: string
    voice: string
    moreWorksNote: string
    price: PriceSplit
  }> = {
    en: {
      name: 'Ato Hailu Tesfaye (Demo Placeholder)',
      age: '52',
      experience: '32+ years',
      craftTime: '10–14 days',
      bio: 'Ato Hailu learned woodworking from his father using simple hand tools. He carves every Debre Damo Chair by hand from local Wanza wood. Each chair takes 10 to 14 days to shape, smooth, and finish with natural beeswax. No factories or shortcuts—it is built to last for generations.',
      voice: '“Every stepped edge carries our northern stone and wood heritage. When you finish Wanza wood with beeswax by hand, it is built to stay in a family for generations.”',
      moreWorksNote: 'Other pieces include hand-carved coffee tables, ceremonial stools, and wall plaques. Shoppers can request custom orders directly through ETTE.',
      price: {
        finalPrice: '13,200 ETB',
        untaggedPrice: '12,000 ETB',
        artisanAmount: '7,260 ETB',
        artisanPct: 55,
        materialsAmount: '2,640 ETB',
        materialsPct: 20,
        etteAmount: '3,300 ETB',
        ettePct: 25,
      },
    },
    am: {
      name: 'አቶ ኃይሉ ተስፋዬ (የሙከራ ናሙና)',
      age: '52',
      experience: '32+ ዓመታት',
      craftTime: '10–14 ቀናት',
      bio: 'አቶ ኃይሉ የእንጨት ሥራን ከአባታቸው በቀላል የእጅ መሣሪያዎች ተማሩ። እያንዳንዱን የደብረ ዳሞ ወንበር ከአገር ውስጥ ዋንዛ እንጨት በእጅ ይቀርጻሉ። እያንዳንዱ ወንበር ለመቅረጽ፣ ለማለስለስና በተፈጥሮ ሰም ለመጨረስ ከ10 እስከ 14 ቀናት ይወስዳል። ያለ ምንም ፋብሪካ ለትውልድ እንዲቆይ ተደርጎ ይሠራል።',
      voice: '«እያንዳንዱ ደረጃ ያለው ጠርዝ የሰሜን ኢትዮጵያን የድንጋይና የእንጨት ቅርስ ይይዛል። የዋንዛ እንጨትን በእጅ በሰም ስታለሰልሰው ለትውልድ የሚተላለፍ ቅርስ ይሆናል።»',
      moreWorksNote: 'ሌሎች ሥራዎች በእጅ የተቀረጹ የቡና ጠረጴዛዎች፣ ባህላዊ በርጩማዎችና የግድግዳ ቅርጾችን ያካትታሉ። ገዢዎች በቀጥታ በ ETTE በኩል ልዩ ትዕዛዝ መጠየቅ ይችላሉ።',
      price: {
        finalPrice: '13,200 ETB',
        untaggedPrice: '12,000 ETB',
        artisanAmount: '7,260 ETB',
        artisanPct: 55,
        materialsAmount: '2,640 ETB',
        materialsPct: 20,
        etteAmount: '3,300 ETB',
        ettePct: 25,
      },
    },
    fr: {
      name: 'Ato Hailu Tesfaye (Exemple démo)',
      age: '52',
      experience: '32+ ans',
      craftTime: '10–14 jours',
      bio: 'Ato Hailu a appris la menuiserie auprès de son père avec de simples outils à main. Il sculpte chaque chaise Debre Damo dans du bois local de Wanza. Chaque pièce demande 10 à 14 jours de taille, de ponçage et de finition à la cire d’abeille naturelle, sans usine ni raccourci, pour traverser les générations.',
      voice: '« Chaque gradin reprend la géométrie ancienne de Debre Damo. Sculpté à la main et nourri à la cire d’abeille, ce bois de Wanza est fait pour durer plusieurs générations. »',
      moreWorksNote: 'Ses créations comprennent aussi des tables basses sculptées, des tabourets cérémoniels et des plaques murales. Commandes sur mesure disponibles directement via ETTE.',
      price: {
        finalPrice: '13 200 ETB',
        untaggedPrice: '12 000 ETB',
        artisanAmount: '7 260 ETB',
        artisanPct: 55,
        materialsAmount: '2 640 ETB',
        materialsPct: 20,
        etteAmount: '3 300 ETB',
        ettePct: 25,
      },
    },
    zh: {
      name: 'Ato Hailu Tesfaye（示例档案）',
      age: '52 岁',
      experience: '32+ 年',
      craftTime: '10–14 天',
      bio: 'Ato Hailu 自幼随父亲学习传统手工木作，仅凭简朴手工工具雕刻每一把德布雷达莫椅。他选用埃塞本地 Wanza 木材，每把椅子都需花费 10 至 14 天手工塑形、打磨并以天然蜂蜡抛光——没有流水线与捷径，只为代代相传。',
      voice: '“每一道阶梯状边棱都传承自北方古老石木建筑。经过手工打磨和蜂蜡养护的 Wanza 木椅，能够陪伴一个家族走过几代人。”',
      moreWorksNote: '其他作品还包括手工雕花咖啡桌、传统仪式木凳与木雕墙饰牌。访客可通过 ETTE 直接申请定制订单。',
      price: {
        finalPrice: '13,200 ETB',
        untaggedPrice: '12,000 ETB',
        artisanAmount: '7,260 ETB',
        artisanPct: 55,
        materialsAmount: '2,640 ETB',
        materialsPct: 20,
        etteAmount: '3,300 ETB',
        ettePct: 25,
      },
    },
    ar: {
      name: 'أتو هايلو تسفاي (نموذج توضيحي)',
      age: '52 عامًا',
      experience: 'أكثر من 32 سنة',
      craftTime: '10–14 يومًا',
      bio: 'تعلّم أتو هايلو نجارة الخشب من والده باستخدام أدوات يدوية بسيطة. ينحت كل كرسي دبري دامو يدويًا من خشب وانزا المحلي، ويستغرق تشكيل كل قطعة وصقلها وتشطيبها بشمع العسل الطبيعي من 10 إلى 14 يومًا دون مصانع أو اختصارات—مصنوعة لتدوم لأجيال.',
      voice: '«كل حافة متدرجة تحاكي عمارة الحجر والخشب في دبري دامو. وعندما يُنحت خشب وانزا ويُصقل بشمع العسل باليد، يصبح إرثًا عائليًا لعدة أجيال.»',
      moreWorksNote: 'تشمل أعماله أيضًا طاولات القهوة المنحوتة، والمقاعد الاحتفالية، واللوحات الجدارية الخشبية. يمكن للزوار طلب قطع مخصصة مباشرة عبر ETTE.',
      price: {
        finalPrice: '13,200 ETB',
        untaggedPrice: '12,000 ETB',
        artisanAmount: '7,260 ETB',
        artisanPct: 55,
        materialsAmount: '2,640 ETB',
        materialsPct: 20,
        etteAmount: '3,300 ETB',
        ettePct: 25,
      },
    },
  }

  const culturalStories: Record<Language, [string, string, string, string, string]> = {
    en: [
      'The stepped edges copy the ancient stone and wood style of the Debre Damo monastery in northern Ethiopia. This pattern stands for strength, balance, and lasting heritage.',
      'Burnished with smooth river pebbles and darkened over earthen embers, Rift Valley clay vessels carry the rhythm of the Ethiopian coffee ceremony—keeping roasted aromas grounded in natural mineral warmth.',
      'Inside Harar’s historic walled quarters, coiled grass platters and baskets represent hospitality, order, and shared abundance, with each radiating ring dyed in earth ochre and woven to endure decades of household gatherings.',
      'In Dorze weaving tradition, the interlocking diamond-and-bar Tilet border symbolizes communal blessing, welcome, and celebration across weddings, Meskel festivals, and highland family gatherings.',
      'Saddle-stitched with waxed linen thread, vegetable-tanned highland leather reflects centuries of pastoral and urban Addis craftsmanship built to soften and record a lifetime of journeys.',
    ],
    am: [
      'ደረጃ ያላቸው ጠርዞች በሰሜን ኢትዮጵያ የሚገኘውን የደብረ ዳሞ ገዳም ጥንታዊ የድንጋይና የእንጨት ሥነ ሕንፃ ቅርፅ ይከተላሉ። ይህ ንድፍ ጥንካሬን፣ ሚዛናዊነትንና ዘላቂ ቅርስን ያመለክታል።',
      'በወንዝ ድንጋይ የተወለወለው የስምጥ ሸለቆ ሸክላ የኢትዮጵያን ባህላዊ የቡና ሥነ ሥርዓት ሙቀትና መስተንግዶ ይሸከማል።',
      'በሐረር ጥንታዊ ከተማ ጠምዝማዛ የቅርጫት ሥራዎች እንግዳ ተቀባይነትንና የጋራ በረከትን የሚያሳዩ የቤተሰብ ቅርሶች ናቸው።',
      'በዶርዜ የሽመና ትውፊት የአልማዝ ቅርፅ ያላቸው የጥለት መስመሮች የጋራ በረከትን፣ መስተንግዶንና የበዓል ደስታን ይወክላሉ።',
      'በሰም በተነከረ ክር የተሰፋው የተፈጥሮ ቆዳ የአዲስ አበባን የዘመናት የቆዳ ዕደ ጥበብ ጥራት ያሳያል።',
    ],
    fr: [
      'Les arêtes en gradins reprennent le style ancestral de pierre et de bois du monastère de Debre Damo, dans le nord de l’Éthiopie. Ce motif symbolise la force, l’équilibre et un patrimoine durable.',
      'Polie au galet de rivière et brunie au feu, la céramique de la vallée du Rift accompagne le rituel du café et l’hospitalité chaleureuse d’Oromia.',
      'À Harar, les plats et paniers spiralés symbolisent l’accueil et le partage, avec leurs cercles teints à l’ocre naturel et cousus pour durer des décennies.',
      'Dans la tradition dorzé, la bordure Tilet aux losanges entrelacés incarne la bénédiction communautaire, l’accueil et la fête.',
      'Cousu au point sellier au fil de lin ciré, le cuir tanné végétal d’Addis-Abeba perpétue un savoir-faire conçu pour traverser les années.',
    ],
    zh: [
      '阶梯状雕花边棱复刻自埃塞俄比亚北部德布雷达莫修道院古老的石木建筑风格，象征着坚毅、平衡与生生不息的文化传承。',
      '以河卵石打磨抛光、经陶火熏制的东非大裂谷红陶，承载着埃塞俄比亚传统咖啡仪式的温润礼仪。',
      '在古城哈勒尔，植物纤维盘编器皿象征着好客与分享，天然赭石色草圈层层紧致缝合，可陪伴家族数十年。',
      '在多尔泽织布传统中，交织的菱形与条纹 Tilet 边饰象征着社区的祝福、款待与欢庆。',
      '以打蜡亚麻线马鞍针法手工缝制的植鞣牛皮，延续着亚的斯亚贝巴经久耐用的传统皮革工艺。',
    ],
    ar: [
      'تحاكي الحواف المتدرجة الطراز القديم للحجر والخشب في دير دبري دامو بشمال إثيوبيا، ويرمز هذا النقش إلى القوة والتوازن والتراث الخالد.',
      'تحفظ الأواني الفخارية المصقولة بحصى الأنهار روح مجلس القهوة الإثيوبية ودفء الضيافة في أوروميا.',
      'في مدينة هرر التاريخية، تجسّد الصواني والسلال المجدولة الكرم والوحدة العائلية بنقوشها المشعة المصبوغة بالألوان الطبيعية.',
      'في تقاليد نسيج دورزي، ترمز حافة Tilet ذات المعينات المتداخلة إلى البركة الجماعية والترحيب والاحتفال.',
      'يعكس الجلد المدبوغ نباتيًا والمخيط يدويًا بخيط الكتان المشمّع تقاليد أديس أبابا العريقة المصممة لتدوم مدى الحياة.',
    ],
  }

  return catalog[lang].map(([discipline, region, material, technique, w0, w1, w2, descriptions], index) => ({
    discipline,
    region,
    material,
    technique,
    works: [w0, w1, w2] as [string, string, string],
    descriptions,
    culturalStory: culturalStories[lang][index],
    name: index === 0 ? hailuByLang[lang].name : undefined,
    age: index === 0 ? hailuByLang[lang].age : undefined,
    experience: index === 0 ? hailuByLang[lang].experience : undefined,
    craftTime: index === 0 ? hailuByLang[lang].craftTime : undefined,
    bio: index === 0 ? hailuByLang[lang].bio : undefined,
    voice: index === 0 ? hailuByLang[lang].voice : undefined,
    moreWorksNote: index === 0 ? hailuByLang[lang].moreWorksNote : undefined,
    price: index === 0 ? hailuByLang[lang].price : undefined,
    telebirr: `+251 911 00 00 ${14 + index}`,
    cbe: `1000 0000 000${14 + index}`,
  }))
}
export const itemCode = (maker: number, work: number) => String(14 + maker * 3 + work).padStart(3, '0')
