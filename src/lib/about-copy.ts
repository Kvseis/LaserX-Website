import type { Locale } from './locales';

export type AboutCopy = {
  heroTitle: string; heroIntro: string; heroCta: string; heroAlt: string;
  breadcrumbHome: string;
  storyLabel: string; storyTitle: string; storyDescription: [string, string];
  storyImageAlt: string;
  principles: { title: string; statement: string; values: { title: string; text: string }[] };
  applicationsTitle: string; applicationsIntro: string;
  serviceDetails: [string, string, string, string, string, string, string, string];
  resultsLink: string; technologyLink: string;
  processTitle: string;
  process: [string, string, string, string];
  processDetails: [string, string, string, string];
  equipment: { title: string; description: string };
};

const aboutCopy: Record<Locale, AboutCopy> = {
  az: {
    breadcrumbHome: 'Ana səhifə',
    heroTitle: 'LaserX haqqında',
    heroIntro: 'Bakıda metal avadanlığı, daş və ağac səthlərini lazerlə təmizləyirik.',
    heroCta: 'Əlaqə saxlayın',
    heroAlt: 'Metal yonqarları arasında paslı və cilalanmış iki flanşın illüstrasiyası',
    storyLabel: 'Biz kimik',
    storyTitle: 'Hər səthə fərqli yanaşırıq',
    storyDescription: [
      'Əvvəlcə səthdən nəyin çıxarılacağını və nəyin qorunacağını müəyyənləşdiririk. Məsələn, metal hissədən pası təmizləyərkən onun emal izlərini saxlamaq vacib ola bilər.',
      'Kiçik bir sahədə sınaq aparıb materialın lazerə reaksiyasını yoxlayırıq. Lazerin gücünü və iş rejimini həmin sınağa görə seçirik.',
    ],
    storyImageAlt: 'Paslı və təmiz hissələri olan polad qəlibin AI illüstrasiyası',
    principles: {
      title: 'İş prinsiplərimiz',
      statement: 'Təmizləmə üsulunu səthin materialına və vəziyyətinə görə seçirik.',
      values: [
        { title: 'Səthə uyğun ayarlar', text: 'Lazeri çıxarılacaq qata uyğun tənzimləyirik.' },
        { title: 'Son yoxlama', text: 'Təhvildən əvvəl təmizlənmiş sahəyə yenidən baxırıq.' },
        { title: 'Aydın ünsiyyət', text: 'İşin həcmini və gedişini əvvəlcədən sizinlə danışırıq.' },
      ],
    },
    applicationsTitle: 'Nələri təmizləyirik?',
    applicationsIntro: 'İstehsalat avadanlığından oyma daş və ağac səthlərinə qədər müxtəlif işlər görürük. Aşağıda hansı qatları təmizlədiyimizə baxa bilərsiniz.',
    serviceDetails: [
      'Flanş, alət və avadanlıq hissələrindən pası və oksidi çıxarırıq. Beləliklə, metal yoxlamaya və ya yeni örtüyə hazır olur.',
      'Daş və kərpicdən boya izlərini təmizləyirik. Səth məsaməlidirsə, boyanın nə qədər dərinə hopduğunu əvvəlcə kiçik sahədə yoxlayırıq.',
      'Metal panellərdən köhnə boyanı, uyğun ağac səthlərindən isə lakı çıxarırıq. Ayarları örtüyün qalınlığına və vəziyyətinə görə seçirik.',
      'Daş üzlüklərdə və oyma naxışlarda yığılan çöküntüləri təmizləyirik. İncə detallara keçməzdən əvvəl kiçik bir sahədə sınaq aparırıq.',
      'Daş və başqa uyğun səthlərdəki üzvi çöküntüləri çıxarırıq. Əvvəlcə materialın məsamələrinə və çöküntünün vəziyyətinə baxırıq.',
      'İnyeksiya qəliblərinin işçi səthlərində və kanallarında qalan istehsalat qalıqlarını təmizləyirik.',
      'Mühərrik hissələrində və sənaye avadanlığında bərkiyən yağ və karbon qalıqlarını çıxarırıq.',
      'Yanğından və ya tüstüdən sonra daş, kərpic və metalda qalan hisi təmizləyirik. Uyğunluğu səthə baxdıqdan sonra müəyyənləşdiririk.',
    ],
    resultsLink: 'İllüstrativ müqayisələrə bax',
    technologyLink: 'Lazerin iş prinsipi',
    processTitle: 'Necə işləyirik',
    process: ['Şəkil göndərin', 'Kiçik sahədə sınaq', 'Lazerlə təmizləmə', 'Son yoxlama'],
    processDetails: [
      'Səthin şəklini, təxmini ölçülərini və işin harada görüləcəyini WhatsApp-da göndərin. İşin həcmini, ilkin qiyməti və müddəti birlikdə danışaq.',
      'Kiçik bir sahədə qatın necə ayrıldığına və altdakı səthin necə göründüyünə baxırıq.',
      'Sınağa əsasən lazeri tənzimləyir və razılaşdırdığımız sahəni təmizləyirik.',
      'İşi təhvil verməzdən əvvəl kənarları və çətin çatan yerləri də yoxlayırıq.',
    ],
    equipment: {
      title: 'Lazer təmizləmə cihazları',
      description: 'Təmizləmə işini öz müəssisənizdə görmək istəyirsiniz? Mövcud cihazlar və qiymətlər üçün bizə WhatsApp-da yazın.',
    },
  },
  en: {
    breadcrumbHome: 'Home',
    heroTitle: 'About LaserX',
    heroIntro: 'We’re a laser cleaning team in Baku. We work with metal, stone and wood.',
    heroCta: 'Get in touch',
    heroAlt: 'Illustration of a rusted flange and a polished flange set among metal shavings',
    storyLabel: 'Who we are',
    storyTitle: 'Every surface is different',
    storyDescription: [
      'We start by looking at what needs to come off and what needs to stay. On a machined part, that might mean removing rust while keeping the original tool marks visible.',
      'A test on a small area shows us how the material responds. We use what we see to set the laser before cleaning the rest of the surface.',
    ],
    storyImageAlt: 'AI-generated illustration of a steel die with rusted and cleaned areas',
    principles: {
      title: 'Our principles',
      statement: 'The material and its condition guide how we clean it.',
      values: [
        { title: 'The right settings', text: 'We set the laser for the layer we need to remove.' },
        { title: 'A final check', text: 'We inspect the cleaned area before handing it back.' },
        { title: 'Clear communication', text: 'We talk through the scope and what to expect before we start.' },
      ],
    },
    applicationsTitle: 'What we clean',
    applicationsIntro: 'We work on everything from factory equipment to carved stone and timber. Here’s what we can remove and where.',
    serviceDetails: [
      'We remove rust and oxide from flanges, tools and equipment parts so the metal can be inspected or recoated.',
      'We lift paint marks from stone and brick. If the surface is porous, we test a small area to see how far the paint has soaked in.',
      'We strip old paint from metal panels and finishes from suitable wood. We choose the laser settings around the thickness and condition of the coating.',
      'We clear deposits from stone cladding and carved details. On delicate pieces, we test a small area first.',
      'We remove organic buildup from stone and other suitable surfaces. We first look at the porosity of the material and the condition of the buildup.',
      'We clean production residue from the working faces and channels of injection molds.',
      'We remove hardened oil and carbon buildup from engine parts and industrial equipment.',
      'We clean soot left by fire or smoke from brick, stone and metal. We check the surface first to see if laser cleaning is suitable.',
    ],
    resultsLink: 'See illustrative comparisons',
    technologyLink: 'How laser cleaning works',
    processTitle: 'How we work',
    process: ['Send a photo', 'Test a small area', 'Laser cleaning', 'Final check'],
    processDetails: [
      'Send a photo, rough dimensions and the job location on WhatsApp. We’ll talk through the work, give you an initial estimate and discuss timing.',
      'On a small patch, we check how the layer comes off and how the surface underneath looks.',
      'We use the test to set the laser, then clean the area we agreed on.',
      'Before handing the work back, we check the edges and any hard-to-reach spots as well.',
    ],
    equipment: {
      title: 'Laser cleaning equipment',
      description: 'Want to do the cleaning in-house? Message us on WhatsApp for available machines and prices.',
    },
  },
  ru: {
    breadcrumbHome: 'Главная',
    heroTitle: 'О компании LaserX',
    heroIntro: 'Мы работаем в Баку и очищаем лазером металл, камень и дерево.',
    heroCta: 'Связаться с нами',
    heroAlt: 'Иллюстрация ржавого и полированного фланцев среди металлической стружки',
    storyLabel: 'Кто мы',
    storyTitle: 'У каждой поверхности свои особенности',
    storyDescription: [
      'Сначала определяем, что нужно удалить и что важно сохранить. Например, с металлической детали можно снять ржавчину, сохранив исходные следы обработки.',
      'Проверяем реакцию материала на небольшом участке. По результату пробы подбираем мощность и режим лазера для всей поверхности.',
    ],
    storyImageAlt: 'Созданная с помощью ИИ иллюстрация стальной формы с ржавым и очищенным участками',
    principles: {
      title: 'Наши принципы',
      statement: 'Подбираем способ очистки с учётом материала и его состояния.',
      values: [
        { title: 'Настройка лазера', text: 'Подбираем режим под слой, который нужно удалить.' },
        { title: 'Итоговая проверка', text: 'Осматриваем очищенный участок перед сдачей работы.' },
        { title: 'Понятные условия', text: 'Заранее обсуждаем объём работ и объясняем, как всё пройдёт.' },
      ],
    },
    applicationsTitle: 'Что мы очищаем',
    applicationsIntro: 'Работаем с промышленным оборудованием, резным камнем и деревом. Ниже рассказываем, что именно можем удалить.',
    serviceDetails: [
      'Снимаем ржавчину и оксиды с фланцев, инструментов и деталей оборудования. После очистки металл можно осмотреть или нанести новое покрытие.',
      'Убираем следы краски с камня и кирпича. Если поверхность пористая, сначала проверяем, насколько глубоко впиталась краска.',
      'Снимаем старую краску с металлических панелей и лак с подходящих деревянных поверхностей. Настройки зависят от толщины и состояния покрытия.',
      'Очищаем каменную облицовку и резные детали от отложений. На деликатной поверхности сначала пробуем на небольшом участке.',
      'Убираем органические отложения с камня и других подходящих поверхностей. Сначала оцениваем пористость материала и состояние отложений.',
      'Очищаем рабочие поверхности и каналы литьевых форм от остатков материала.',
      'Удаляем затвердевшее масло и нагар с деталей двигателей и промышленного оборудования.',
      'Очищаем кирпич, камень и металл от сажи после пожара или задымления. Подойдёт ли лазер, определяем после осмотра поверхности.',
    ],
    resultsLink: 'Смотреть иллюстративные сравнения',
    technologyLink: 'Как работает лазерная очистка',
    processTitle: 'Как мы работаем',
    process: ['Пришлите фото', 'Проба на небольшом участке', 'Лазерная очистка', 'Проверка результата'],
    processDetails: [
      'Пришлите в WhatsApp фото, примерные размеры и место работ. Обсудим объём, предварительную стоимость и сроки.',
      'На небольшом участке смотрим, как снимается слой и в каком состоянии поверхность под ним.',
      'По результатам пробы настраиваем лазер и очищаем согласованный участок.',
      'Перед сдачей проверяем обработанную поверхность, в том числе края и труднодоступные места.',
    ],
    equipment: {
      title: 'Оборудование для лазерной очистки',
      description: 'Хотите проводить очистку на своём предприятии? Напишите нам в WhatsApp, чтобы узнать о доступных моделях и ценах.',
    },
  },
  tr: {
    breadcrumbHome: 'Ana sayfa',
    heroTitle: 'LaserX hakkında',
    heroIntro: 'Bakü’de metal, taş ve ahşap yüzeyleri lazerle temizleyen bir ekibiz.',
    heroCta: 'İletişime geçin',
    heroAlt: 'Metal talaşları arasında paslı ve parlatılmış iki flanşın temsili görseli',
    storyLabel: 'Biz kimiz',
    storyTitle: 'Her yüzey farklıdır',
    storyDescription: [
      'Önce yüzeyden neyi çıkarmamız, neyi korumamız gerektiğine bakıyoruz. Örneğin metal bir parçadaki pası giderirken orijinal işleme izlerini korumak gerekebilir.',
      'Malzemenin lazere nasıl tepki verdiğini küçük bir alanda deniyoruz. Yüzeyin kalanını temizlemeden önce lazeri bu denemeye göre ayarlıyoruz.',
    ],
    storyImageAlt: 'Paslı ve temizlenmiş kısımları olan çelik kalıbın yapay zekâyla oluşturulmuş görseli',
    principles: {
      title: 'Çalışma ilkelerimiz',
      statement: 'Temizleme yöntemini malzemeye ve yüzeyin durumuna göre seçiyoruz.',
      values: [
        { title: 'Yüzeye uygun ayar', text: 'Lazeri çıkaracağımız katmana göre ayarlıyoruz.' },
        { title: 'Son kontrol', text: 'Teslim etmeden önce temizlediğimiz alanı inceliyoruz.' },
        { title: 'Açık iletişim', text: 'İşe başlamadan önce kapsamı ve süreci sizinle konuşuyoruz.' },
      ],
    },
    applicationsTitle: 'Neleri temizliyoruz?',
    applicationsIntro: 'Fabrika ekipmanlarından oyma taş ve ahşap yüzeylere kadar farklı işlerde çalışıyoruz. Hangi yüzeylerden neleri temizlediğimizi aşağıda görebilirsiniz.',
    serviceDetails: [
      'Flanş, alet ve ekipman parçalarından pas ve oksidi gideriyoruz. Böylece metal incelemeye veya yeni bir kaplamaya hazır hâle gelir.',
      'Taş ve tuğladan boya izlerini çıkarıyoruz. Yüzey gözenekliyse boyanın ne kadar derine işlediğini küçük bir alanda deniyoruz.',
      'Metal panellerden eski boyayı, uygun ahşap yüzeylerden de verniği çıkarıyoruz. Ayarları kaplamanın kalınlığına ve durumuna göre seçiyoruz.',
      'Taş kaplamalarda ve oyma detaylarda biriken kalıntıları temizliyoruz. Hassas yüzeylerde önce küçük bir alanı deniyoruz.',
      'Taş ve diğer uygun yüzeylerdeki organik birikintileri temizliyoruz. Önce malzemenin gözeneklerine ve birikintinin durumuna bakıyoruz.',
      'Enjeksiyon kalıplarının çalışma yüzeylerini ve kanallarını üretim kalıntılarından arındırıyoruz.',
      'Motor parçalarındaki ve endüstriyel ekipmanlardaki sertleşmiş yağ ile karbon birikintilerini çıkarıyoruz.',
      'Yangın veya duman sonrası tuğla, taş ve metalde kalan isi temizliyoruz. Lazerin uygun olup olmadığına yüzeyi inceledikten sonra karar veriyoruz.',
    ],
    resultsLink: 'Temsili karşılaştırmaları görün',
    technologyLink: 'Lazerle temizleme nasıl çalışır?',
    processTitle: 'Nasıl çalışıyoruz',
    process: ['Fotoğraf gönderin', 'Küçük alanda deneme', 'Lazerle temizleme', 'Son kontrol'],
    processDetails: [
      'Yüzeyin fotoğrafını, yaklaşık ölçülerini ve işin yapılacağı yeri WhatsApp’tan gönderin. Kapsamı, tahmini fiyatı ve süreyi konuşalım.',
      'Küçük bir alanda katmanın nasıl ayrıldığına ve alttaki yüzeyin görünümüne bakıyoruz.',
      'Denemeye göre lazeri ayarlayıp birlikte belirlediğimiz alanı temizliyoruz.',
      'İşi teslim etmeden önce kenarları ve ulaşılması zor noktaları da kontrol ediyoruz.',
    ],
    equipment: {
      title: 'Lazer temizleme cihazları',
      description: 'Temizliği kendi işletmenizde yapmak ister misiniz? Mevcut makineler ve fiyatlar için bize WhatsApp’tan yazın.',
    },
  },
};

export function getAboutCopy(locale: Locale) {
  return aboutCopy[locale];
}
