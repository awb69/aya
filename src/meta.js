// Métadonnées éditoriales : disciplines, niveaux, écoles, rayonnages, relations, parcours.
export const NAME = 'آية', NAME_FR = 'Āya';
export const DISC = [
  ['tajwid', 'التجويد والقراءات', 'Tajwīd et lectures', 'Prononcer le Coran comme il a été transmis : articulation, règles de récitation, variantes des dix lecteurs.'],
  ['quran', 'علوم القرآن', 'Sciences du Coran', 'Principes de l’exégèse, orthographe du muṣḥaf, versets semblables et convenances de la récitation.'],
  ['aqida', 'العقيدة', 'Croyance', 'Professions de foi en prose et en vers. L’orientation de chaque texte est indiquée sur sa fiche : athari, ashʿarite ou maturidite.'],
  ['hadith', 'متون الحديث', 'Hadith', 'Recueils courts de hadiths : les quarante, les hadiths de législation, les qualités du Prophète.'],
  ['mustalah', 'مصطلح الحديث', 'Terminologie du hadith', 'Le vocabulaire et les méthodes qui servent à juger une transmission.'],
  ['fiqh', 'الفقه', 'Droit (fiqh)', 'Les manuels des quatre écoles, du premier abrégé à la référence. L’école est toujours précisée.'],
  ['usul', 'أصول الفقه', 'Fondements du droit', 'Comment une règle se tire d’un texte : ordre, généralité, consensus, analogie.'],
  ['qawaid', 'القواعد الفقهية', 'Maximes juridiques', 'Les grandes règles qui relient des centaines de cas.'],
  ['faraid', 'الفرائض', 'Successions', 'Héritiers, parts, exclusions et calcul des héritages.'],
  ['nahw', 'النحو والصرف واللغة', 'Langue arabe', 'Syntaxe, morphologie et lexique, de l’Ājurrūmiyya aux grandes sommes.'],
  ['balagha', 'البلاغة', 'Rhétorique', 'Sciences du sens, de l’expression et des figures.'],
  ['mantiq', 'المنطق', 'Logique', 'Définitions, propositions et syllogismes, tels qu’on les enseignait dans les madrasas.'],
  ['sira', 'السيرة والتاريخ', 'Biographie et histoire', 'Vie du Prophète, Compagnons, califes et générations de savants.'],
  ['adab', 'الآداب والتزكية', 'Éthique et éducation', 'Bienséances, conseils, invocations et purification du cœur.']
].map(([id, ar, fr, desc]) => ({ id, ar, fr, desc }));
export const LEVEL = ['', 'Débutant', 'Intermédiaire', 'Avancé', 'Spécialisation'];
export const FORM = { nazm: 'Poème', nathr: 'Prose', hadith: 'Recueil de textes' };
export const SCHOOL = { hanafi: 'École hanafite', maliki: 'École malikite', shafii: 'École shafiʿite', hanbali: 'École hanbalite', general: 'Sans affiliation à une école', athari: 'Orientation athari', ashari: 'Orientation ashʿarite', maturidi: 'Orientation maturidite', sunnite: 'Texte partagé par plusieurs orientations' };
export const TEXT = ['Fiche seule', 'Texte sans voyelles', 'Partiellement vocalisé', 'Texte vocalisé'];
// Titres courts, à l'encre, sur la tranche des livres
export const WALL = {
  tajwid: [['tuhfat-atfal', 'تحفة الأطفال'], ['jazariyya', 'الجزرية'], ['durra-mudiyya', 'الدرة المضية'], ['shatibiyya', 'الشاطبية'], ['tayyibat-nashr', 'طيبة النشر']],
  quran: [['muqaddimat-tafsir', 'أصول التفسير'], ['tibyan-nawawi', 'التبيان'], ['hidayat-murtab', 'هداية المرتاب'], ['mawrid-zaman', 'مورد الظمآن'], ['fawz-kabir', 'الفوز الكبير']],
  aqida: [['usul-thalatha', 'الأصول الثلاثة'], ['wasitiyya', 'الواسطية'], ['tahawiyya', 'الطحاوية'], ['sullam-wusul', 'سلم الوصول'], ['kitab-tawhid', 'كتاب التوحيد']],
  hadith: [['arbaun-nawawi', 'الأربعون النووية'], ['umdat-ahkam', 'عمدة الأحكام'], ['shamail', 'الشمائل'], ['muharrar-hadith', 'المحرر'], ['bulugh-maram', 'بلوغ المرام']],
  mustalah: [['bayquniyya', 'البيقونية'], ['nukhba', 'نخبة الفكر'], ['muqiza', 'الموقظة'], ['alfiyya-suyuti-hadith', 'ألفية السيوطي'], ['alfiyya-iraqi', 'ألفية العراقي']],
  fiqh: [['akhdari', 'مختصر الأخضري'], ['abu-shuja', 'متن أبي شجاع'], ['mukhtasar-quduri', 'مختصر القدوري'], ['zad-mustaqni', 'زاد المستقنع'], ['mukhtasar-khalil', 'مختصر خليل']],
  usul: [['waraqat', 'الورقات'], ['tashil-turuqat', 'نظم الورقات'], ['taqrib-wusul', 'تقريب الوصول'], ['usul-shashi', 'أصول الشاشي'], ['minhaj-wusul', 'منهاج الوصول']],
  qawaid: [['qawaid-saadi', 'نظم القواعد'], ['faraid-bahiyya', 'الفرائد البهية'], ['idah-masalik', 'إيضاح المسالك'], ['qawaid-ibn-rajab', 'قواعد ابن رجب']],
  faraid: [['rahbiyya', 'الرحبية'], ['durra-saniyya', 'الدرة السنية']],
  nahw: [['ajurrumiyya', 'الآجرومية'], ['mulhat-irab', 'ملحة الإعراب'], ['qatr-nada', 'قطر الندى'], ['lamiyyat-afal', 'لامية الأفعال'], ['alfiyya-ibn-malik', 'ألفية ابن مالك']],
  balagha: [['manzumat-shihna', 'نظم ابن الشحنة'], ['nazm-istiara', 'نظم الاستعارة'], ['jawhar-maknun', 'الجوهر المكنون'], ['uqud-juman', 'عقود الجمان']],
  mantiq: [['sullam-munawraq', 'السلم المنورق'], ['isaghuji', 'إيساغوجي'], ['jumal-mantiq', 'الجمل'], ['mukhtasar-ibn-arafa', 'مختصر ابن عرفة']],
  sira: [['qurrat-absar', 'قرة الأبصار'], ['wadahiyya', 'الوضاحية'], ['khulasat-siyar', 'خلاصة السير'], ['alfiyyat-sira', 'ألفية السيرة'], ['tarikh-khulafa', 'تاريخ الخلفاء']],
  adab: [['unwan-hikam', 'عنوان الحكم'], ['lamiyyat-ibn-wardi', 'لامية ابن الوردي'], ['taiyyat-ilbiri', 'تائية الإلبيري'], ['bidayat-hidaya', 'بداية الهداية'], ['adhkar-nawawi', 'الأذكار']]
};
// Relations sûres entre textes : [texte, texte lié, nature du lien]
export const REL = [
  ['ajurrumiyya', 'durra-bahiyya-imriti', 'mise en vers'], ['ajurrumiyya', 'mutammimat-ajurrumiyya', 'complément en prose'],
  ['nukhba', 'qasab-sukkar', 'mise en vers'], ['waraqat', 'tashil-turuqat', 'mise en vers'], ['abu-shuja', 'nihayat-tadrib', 'mise en vers'],
  ['shafiya', 'wafiya-shafiya', 'mise en vers'], ['muqaddimat-ibn-salah', 'alfiyya-iraqi', 'mise en vers'], ['muqaddimat-ibn-salah', 'nazm-ulum-hadith-khuwayyi', 'mise en vers'],
  ['muqaddimat-ibn-salah', 'taqrib-nawawi', 'abrégé'], ['taysir-dani', 'shatibiyya', 'mise en vers'], ['shatibiyya', 'durra-mudiyya', 'complément : trois lectures de plus'],
  ['muqni', 'zad-mustaqni', 'abrégé'], ['minhaj-talibin', 'manhaj-tullab', 'abrégé'], ['bidayat-mubtadi', 'hamiliyya', 'mise en vers'], ['bulugh-maram', 'nazm-bulugh', 'mise en vers'],
  ['talkhis-miftah', 'uqud-juman', 'mise en vers'], ['talkhis-miftah', 'jawhar-maknun', 'poème sur le même programme'], ['risala-qayrawani', 'aqidat-qayrawani', 'section de croyance diffusée seule'],
  ['tuhfat-atfal', 'jazariyya', 'étape suivante habituelle'], ['bayquniyya', 'nukhba', 'étape suivante habituelle'], ['umdat-ahkam', 'bulugh-maram', 'étape suivante habituelle'],
  ['ajurrumiyya', 'qatr-nada', 'étape suivante habituelle'], ['mutammimat-ajurrumiyya', 'qatr-nada', 'étape suivante habituelle'], ['qatr-nada', 'alfiyya-ibn-malik', 'étape suivante habituelle'], ['mulhat-irab', 'alfiyya-ibn-malik', 'étape suivante habituelle'],
  ['umdat-fiqh', 'muqni', 'degré suivant chez Ibn Qudāma'], ['akhdari', 'murshid-muin', 'étape suivante habituelle'], ['murshid-muin', 'risala-qayrawani', 'étape suivante habituelle'], ['risala-qayrawani', 'mukhtasar-khalil', 'étape suivante habituelle'],
  ['nur-idah', 'mukhtasar-quduri', 'étape suivante habituelle'], ['mukhtasar-quduri', 'kanz-daqaiq', 'étape suivante habituelle'], ['abu-shuja', 'minhaj-talibin', 'étape suivante habituelle'], ['safinat-naja', 'abu-shuja', 'étape suivante habituelle'],
  ['usul-thalatha', 'kitab-tawhid', 'même auteur, étape suivante'], ['nawaqid', 'usul-thalatha', 'même auteur'], ['qawaid-arbaa', 'kashf-shubuhat', 'même auteur, plus développé'], ['lumat-itiqad', 'wasitiyya', 'étape suivante habituelle'], ['wasitiyya', 'hamawiyya', 'même auteur, plus développé'], ['hamawiyya', 'tadmuriyya', 'même auteur, plus développé'],
  ['sanusiyya', 'luma-adilla', 'même orientation, plus ancien'], ['bayquniyya', 'gharamiyya', 'mêmes termes, sous forme de poème d’amour'], ['alfiyya-iraqi', 'alfiyya-suyuti-hadith', 'même programme, enrichi'],
  ['waraqat', 'taqrib-wusul', 'étape suivante possible'], ['qawaid-saadi', 'faraid-bahiyya', 'étape suivante possible'], ['manzumat-shihna', 'uqud-juman', 'étape suivante possible'], ['qurrat-absar', 'alfiyyat-sira', 'étape suivante possible'], ['iqna', 'zad-mustaqni', 'même auteur, plus court']
];
// Parcours : propositions de progression établies pour ce site
export const PATHS = [
  { id: 'debutant', fr: 'Débutant', ar: 'المبتدئ', note: 'Des textes courts, à lire puis à apprendre l’un après l’autre. Le parcours couvre une première fois chaque grande discipline.', steps: [
    ['tuhfat-atfal', 'Lire le Coran correctement'], ['usul-thalatha', 'Poser les bases de la foi'], ['arbaun-nawawi', 'Retenir les hadiths fondateurs'], ['ajurrumiyya', 'Entrer dans la grammaire'], ['bayquniyya', 'Nommer les types de hadiths'], ['waraqat', 'Comprendre le vocabulaire des fondements'], ['qurrat-absar', 'Situer la vie du Prophète'], ['unwan-hikam', 'Former le caractère'],
    { choix: 'Un premier manuel de droit, selon votre école', ids: ['nur-idah', 'akhdari', 'safinat-naja', 'umdat-fiqh'] }] },
  { id: 'intermediaire', fr: 'Intermédiaire', ar: 'المتوسط', note: 'Les textes deviennent plus denses. Il est utile de les lire avec un commentaire ou un enseignant.', steps: [
    ['jazariyya', 'Compléter le tajwīd'], ['tahawiyya', 'Élargir la croyance'], ['umdat-ahkam', 'Aborder les hadiths de législation'], ['mulhat-irab', 'Fixer la grammaire en vers'], ['qatr-nada', 'Structurer la syntaxe'], ['nukhba', 'Organiser la science du hadith'], ['rahbiyya', 'Calculer une succession'], ['muqaddimat-tafsir', 'Découvrir les principes de l’exégèse'], ['qawaid-saadi', 'Relier les règles entre elles'], ['taiyyat-ilbiri', 'Entretenir la motivation'],
    { choix: 'Le manuel complet de votre école', ids: ['mukhtasar-quduri', 'risala-qayrawani', 'abu-shuja', 'dalil-talib'] }] },
  { id: 'avance', fr: 'Avancé', ar: 'المتقدم', note: 'Des textes longs, souvent étudiés pendant plusieurs années.', steps: [
    ['alfiyya-ibn-malik', 'Maîtriser la grammaire'], ['lamiyyat-afal', 'Maîtriser les formes verbales'], ['bulugh-maram', 'Connaître les preuves du droit'], ['alfiyya-iraqi', 'Approfondir la critique du hadith'], ['taqrib-wusul', 'Approfondir les fondements'], ['alfiyyat-sira', 'Apprendre la biographie détaillée'], ['uqud-juman', 'Étudier la rhétorique'], ['faraid-bahiyya', 'Parcourir les maximes par chapitres'],
    { choix: 'Le texte de référence de votre école', ids: ['kanz-daqaiq', 'mukhtasar-khalil', 'minhaj-talibin', 'zad-mustaqni'] }] },
  { id: 'specialisation', fr: 'Spécialisation', ar: 'التخصص', note: 'Une discipline suivie du premier texte au dernier. Choisissez une seule ligne.', lines: [
    ['Les dix lectures', ['jazariyya', 'shatibiyya', 'durra-mudiyya', 'tayyibat-nashr']], ['Critique du hadith', ['bayquniyya', 'nukhba', 'muqiza', 'alfiyya-iraqi', 'alfiyya-suyuti-hadith']], ['Langue arabe', ['ajurrumiyya', 'mutammimat-ajurrumiyya', 'qatr-nada', 'alfiyya-ibn-malik', 'lamiyyat-afal', 'kafiya']],
    ['Droit hanafite', ['nur-idah', 'tuhfat-muluk', 'mukhtasar-quduri', 'kanz-daqaiq', 'bidayat-mubtadi']], ['Droit malikite', ['akhdari', 'ashmawiyya', 'risala-qayrawani', 'ashal-masalik', 'mukhtasar-khalil']], ['Droit shafiʿite', ['safinat-naja', 'abu-shuja', 'zubad', 'tanbih', 'minhaj-talibin']], ['Droit hanbalite', ['umdat-fiqh', 'akhsar-mukhtasarat', 'dalil-talib', 'zad-mustaqni', 'mukhtasar-khiraqi']],
    ['Fondements du droit', ['waraqat', 'tashil-turuqat', 'usul-shashi', 'taqrib-wusul', 'luma-shirazi', 'minhaj-wusul']], ['Croyance, textes atharis', ['usul-thalatha', 'lumat-itiqad', 'wasitiyya', 'saffariniyya', 'hamawiyya', 'tadmuriyya']], ['Biographie et histoire', ['qurrat-absar', 'khulasat-siyar', 'alfiyyat-sira', 'tarikh-khulafa']]] }
];
export const START = ['tuhfat-atfal', 'usul-thalatha', 'arbaun-nawawi', 'ajurrumiyya', 'bayquniyya', 'unwan-hikam'];
