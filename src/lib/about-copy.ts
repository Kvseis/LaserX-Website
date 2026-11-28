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
  processLabel: string; processTitle: string;
  process: [string, string, string, string];
  processDetails: [string, string, string, string];
  equipment: { title: string; description: string };
};

const aboutCopy: Record<Locale, AboutCopy> = {
  az: {
    breadcrumbHome: 'Ana səhifə',
    heroTitle: 'Bakıda lazer təmizləmə.',
    heroIntro: 'Metal, daş və ağac səthləri lazerlə təmizləyirik. İstehsalat qəliblərindən tarixi daş naxışlarına qədər hər işə səthin vəziyyətini öyrənməklə başlayırıq.',
    heroCta: 'Layihənizi müzakirə edək',
    heroAlt: 'Metal yonqarları arasında paslı və cilalanmış iki flanşın illüstrasiyası',
    storyLabel: 'Biz kimik',
    storyTitle: 'Səthin özünü üzə çıxarırıq.',
    storyDescription: [
      'Pas metalın emal izlərini, his isə daşın naxışını gizlədir. LaserX-də lazer impulslarını çıxarılacaq qata yönəldirik. Məqsədimiz səthin formasını və fakturasını qoruyaraq həmin qatı təmizləməkdir.',
      'Boya və pası kimyəvi təmizləyici və qumlama tətbiq etmədən çıxarırıq. Lazerin gücünü və iş rejimini kiçik sahədə sınaqdan keçiririk. Sınaq əsas işə başlamazdan əvvəl səthin necə reaksiya verdiyini göstərir.',
    ],
    storyImageAlt: 'Paslı və təmiz hissələri olan polad qəlibin AI illüstrasiyası',
    principles: {
      title: 'İş prinsiplərimiz',
      statement: 'Müasir texnologiyanı səthə uyğun yanaşma ilə birləşdiririk.',
      values: [
        { title: 'Texnologiya', text: 'Lazer enerjisini arzuolunmaz qata yönəldirik.' },
        { title: 'Nəticə', text: 'Təmizlənmiş səthi işin sonunda yoxlayırıq.' },
        { title: 'Əlaqə', text: 'İşin həcmini və gedişini sizinlə razılaşdırırıq.' },
      ],
    },
    applicationsTitle: 'Nələri təmizləyirik?',
    applicationsIntro: 'İstehsalat avadanlığına qulluqdan daş və ağac bərpasına qədər. Üsulu səthin materialına, çıxarılacaq qata və işin həcminə görə seçirik.',
    serviceDetails: [
      'Flanş, alət və avadanlıq hissələrindən pası və oksidi təmizləyirik. Bu, metalı yoxlamaya və ya yeni örtüyə hazırlamaq üçün istifadə oluna bilər.',
      'Daş və kərpic üzərində boya izlərini hədəfləyirik. Məsaməli səthlərdə boyanın nə qədər dərinə hopduğunu sınaqla qiymətləndiririk.',
      'Metal panellərdən köhnə boyanı, uyğun ağac səthlərdən lak və örtük qalıqlarını çıxarırıq. Qatın qalınlığı və vəziyyəti iş rejiminin seçiminə təsir edir.',
      'Daş üzlüklərdə və oyma naxışlarda yığılan çöküntüləri təmizləyirik. İncə detallarda səthin reaksiyasını əvvəlcə kiçik sahədə yoxlayırıq.',
      'Daşda və digər uyğun səthlərdə üzvi təbəqələri təmizləyirik. İşə başlamazdan əvvəl səthin məsaməliliyini və çöküntünün vəziyyətini qiymətləndiririk.',
      'İnyeksiya qəliblərinin işçi səthlərindən və kanallarından yapışmış material qalıqlarını çıxarırıq.',
      'Mühərrik hissələri və sənaye avadanlığı üzərində bərkiyib səthə yapışmış yağ və karbon qalıqlarını təmizləyirik.',
      'Kərpic, daş və metalda yanğın və tüstüdən qalan his qatını təmizləyirik. Uyğunluğu səthin vəziyyətinə görə müəyyən edirik.',
    ],
    resultsLink: 'İllüstrativ müqayisələrə bax',
    technologyLink: 'Lazerin iş prinsipi',
    processLabel: 'Necə işləyirik',
    processTitle: 'Şəkildən son yoxlamaya.',
    process: ['Şəkil göndərin', 'Kiçik sahədə sınaq', 'Lazerlə təmizləmə', 'Son yoxlama'],
    processDetails: [
      'WhatsApp-da səthin şəklini, təxmini ölçülərini və işin yerini göndərin. Bu məlumatlar əsasında işin həcmini, ilkin qiyməti və müddəti müzakirə edirik.',
      'Kiçik bir hissədə qatın necə ayrıldığını və altdakı səthin necə göründüyünü yoxlayırıq.',
      'Sınaq nəticəsinə uyğun güc və iş rejimini seçib razılaşdırılmış sahəni təmizləyirik.',
      'Təhvildən əvvəl işlənmiş sahəni, o cümlədən kənarları və çətin çatan yerləri yoxlayırıq.',
    ],
    equipment: {
      title: 'Lazer təmizləmə cihazları',
      description: 'Təmizləmə işlərini öz müəssisənizdə görmək istəyirsinizsə, satışda olan cihazların modelləri və qiymətləri barədə WhatsApp-da məlumat ala bilərsiniz.',
    },
  },
  en: {
    breadcrumbHome: 'Home',
    heroTitle: 'Laser cleaning in Baku.',
    heroIntro: 'We laser-clean metal, stone and wood. From production molds to carved historic stonework, we start by assessing the condition of the surface.',
    heroCta: 'Discuss your project',
    heroAlt: 'Illustration of a rusted flange and a polished flange set among metal shavings',
    storyLabel: 'Who we are',
    storyTitle: 'We reveal the surface underneath.',
    storyDescription: [
      'Rust hides machining marks in metal. Soot obscures the detail in stone. At LaserX, we direct laser pulses at the layer we want to remove, with the aim of preserving the shape and texture underneath.',
      'We remove paint and rust without chemical strippers or abrasive blasting. We test the laser settings on a small area first to see how the material responds before starting the main work.',
    ],
    storyImageAlt: 'AI-generated illustration of a steel die with rusted and cleaned areas',
    principles: {
      title: 'How we work',
      statement: 'We combine modern technology with an approach suited to each surface.',
      values: [
        { title: 'Technology', text: 'We direct laser energy at the unwanted layer.' },
        { title: 'Results', text: 'We inspect the cleaned surface before handing it over.' },
        { title: 'Communication', text: 'We discuss your project and explain the work clearly.' },
      ],
    },
    applicationsTitle: 'What we clean',
    applicationsIntro: 'Our work ranges from industrial maintenance to stone and wood restoration. We assess the material, the layer to be removed and the size of the job.',
    serviceDetails: [
      'We remove rust and oxide from flanges, tools and equipment parts. This can help prepare the metal for inspection or recoating.',
      'We target paint marks on stone and brick. On porous surfaces, a test helps us assess how deeply the paint has penetrated.',
      'We remove old paint from metal panels and finishes from suitable wood. The thickness and condition of the coating inform the laser settings.',
      'We clean deposits from stone cladding and carved details. On delicate areas, we first check how the surface responds on a small patch.',
      'We remove organic deposits from stone and other suitable surfaces. We assess the porosity of the material and the condition of the deposits first.',
      'We remove stuck-on production residue from the working faces and channels of injection molds.',
      'We clean hardened oil and carbon buildup on engine parts and industrial equipment.',
      'We remove soot deposits left by fire and smoke on brick, stone and metal. Suitability depends on the condition of the surface.',
    ],
    resultsLink: 'See illustrative comparisons',
    technologyLink: 'How laser cleaning works',
    processLabel: 'How we work',
    processTitle: 'From your photo to the final check.',
    process: ['Send a photo', 'Test a small area', 'Laser cleaning', 'Final check'],
    processDetails: [
      'Send a photo, approximate dimensions and the job location on WhatsApp. We use those details to discuss scope, an initial estimate and timing.',
      'We test a small patch to see how the unwanted layer comes away and how the underlying surface looks.',
      'We use the test to set the laser power and operating mode, then clean the agreed area.',
      'We inspect the finished area, including edges and hard-to-reach spots, before handover.',
    ],
    equipment: {
      title: 'Laser cleaning equipment',
      description: 'If you want to handle cleaning in-house, ask us on WhatsApp about available machines and pricing.',
    },
  },
  ru: {
    breadcrumbHome: 'Главная',
    heroTitle: 'Лазерная очистка в Баку.',
    heroIntro: 'Очищаем металл, камень и дерево лазером. Работаем с производственными формами и резными деталями исторических зданий. Каждый проект начинаем с оценки поверхности.',
    heroCta: 'Обсудить проект',
    heroAlt: 'Иллюстрация ржавого и полированного фланцев среди металлической стружки',
    storyLabel: 'Кто мы',
    storyTitle: 'Возвращаем поверхности её фактуру.',
    storyDescription: [
      'Ржавчина скрывает следы обработки металла, а сажа закрывает рисунок камня. В LaserX мы направляем лазерные импульсы на удаляемый слой, чтобы сохранить форму и фактуру материала.',
      'Для удаления краски и ржавчины мы обходимся без химических смывок и пескоструйной обработки. Сначала проверяем настройки лазера на небольшом участке и смотрим, как реагирует материал.',
    ],
    storyImageAlt: 'Созданная с помощью ИИ иллюстрация стальной формы с ржавым и очищенным участками',
    principles: {
      title: 'Наши принципы',
      statement: 'Современная технология и подход с учётом особенностей поверхности.',
      values: [
        { title: 'Технология', text: 'Направляем энергию лазера на нежелательный слой.' },
        { title: 'Результат', text: 'Проверяем очищенную поверхность перед сдачей работы.' },
        { title: 'Общение', text: 'Обсуждаем ваш проект и понятно объясняем ход работы.' },
      ],
    },
    applicationsTitle: 'Что мы очищаем',
    applicationsIntro: 'От обслуживания оборудования до реставрации камня и дерева. Учитываем материал, свойства удаляемого слоя и объём работ.',
    serviceDetails: [
      'Удаляем ржавчину и оксиды с фланцев, инструментов и деталей оборудования. Такая очистка помогает подготовить металл к осмотру или нанесению нового покрытия.',
      'Удаляем следы краски с камня и кирпича. На пористых поверхностях проверяем, насколько глубоко проникла краска.',
      'Снимаем старую краску с металлических панелей и лак с подходящих деревянных поверхностей. Режим подбираем с учётом толщины и состояния покрытия.',
      'Очищаем каменную облицовку и резные детали от отложений. На деликатных поверхностях сначала проверяем реакцию материала на небольшом участке.',
      'Удаляем органические отложения с камня и других подходящих поверхностей. Перед работой оцениваем пористость материала и состояние отложений.',
      'Удаляем прилипшие остатки материала с рабочих поверхностей и из каналов литьевых форм.',
      'Очищаем детали двигателей и промышленного оборудования от затвердевших остатков масла и нагара.',
      'Удаляем сажу после пожара или задымления с кирпича, камня и металла. Возможность очистки оцениваем по состоянию поверхности.',
    ],
    resultsLink: 'Смотреть иллюстративные сравнения',
    technologyLink: 'Как работает лазерная очистка',
    processLabel: 'Как мы работаем',
    processTitle: 'От фотографии до финальной проверки.',
    process: ['Пришлите фото', 'Проба на небольшом участке', 'Лазерная очистка', 'Проверка результата'],
    processDetails: [
      'Отправьте в WhatsApp фото, примерные размеры и адрес объекта. По этим данным обсудим объём работ, предварительную стоимость и сроки.',
      'На небольшом участке проверяем, как отделяется загрязнение и как выглядит поверхность под ним.',
      'По результатам пробы подбираем мощность и режим лазера, затем очищаем согласованный участок.',
      'Перед сдачей осматриваем обработанную поверхность, включая края и труднодоступные места.',
    ],
    equipment: {
      title: 'Оборудование для лазерной очистки',
      description: 'Если вы планируете проводить очистку на своём предприятии, напишите нам в WhatsApp, чтобы узнать о доступных моделях и ценах.',
    },
  },
  tr: {
    breadcrumbHome: 'Ana sayfa',
    heroTitle: 'Bakü’de lazerle temizleme.',
    heroIntro: 'Metal, taş ve ahşap yüzeyleri lazerle temizliyoruz. Üretim kalıplarından tarihî taş işlemelerine kadar her işe yüzeyin durumunu inceleyerek başlıyoruz.',
    heroCta: 'Projenizi konuşalım',
    heroAlt: 'Metal talaşları arasında paslı ve parlatılmış iki flanşın temsili görseli',
    storyLabel: 'Biz kimiz',
    storyTitle: 'Yüzeyin asıl dokusunu ortaya çıkarıyoruz.',
    storyDescription: [
      'Pas, metalin işleme izlerini, is ise taşın desenini örter. LaserX’te lazer darbelerini temizlenecek katmana yöneltiyoruz. Amacımız yüzeyin biçimini ve dokusunu korumak.',
      'Boyayı ve pası kimyasal sökücü veya kumlama kullanmadan temizliyoruz. Asıl işe başlamadan önce küçük bir alanda lazer ayarlarını deniyor ve malzemenin tepkisini gözlemliyoruz.',
    ],
    storyImageAlt: 'Paslı ve temizlenmiş kısımları olan çelik kalıbın yapay zekâyla oluşturulmuş görseli',
    principles: {
      title: 'Çalışma ilkelerimiz',
      statement: 'Modern teknolojiyi yüzeye uygun bir yaklaşımla birleştiriyoruz.',
      values: [
        { title: 'Teknoloji', text: 'Lazer enerjisini istenmeyen katmana yönlendiririz.' },
        { title: 'Sonuç', text: 'İşi teslim etmeden önce temizlenen yüzeyi kontrol ederiz.' },
        { title: 'İletişim', text: 'Projenizi konuşur, çalışma sürecini açıkça anlatırız.' },
      ],
    },
    applicationsTitle: 'Neleri temizliyoruz?',
    applicationsIntro: 'Endüstriyel ekipman bakımından taş ve ahşap restorasyonuna kadar çalışıyoruz. Yöntemi malzemeye, çıkarılacak katmana ve işin kapsamına göre belirliyoruz.',
    serviceDetails: [
      'Flanş, alet ve ekipman parçalarındaki pas ve oksit tabakalarını gideriyoruz. Bu işlem metali incelemeye veya yeniden kaplamaya hazırlayabilir.',
      'Taş ve tuğla üzerindeki boya izlerini temizliyoruz. Gözenekli yüzeylerde boyanın ne kadar derine işlediğini küçük bir denemeyle değerlendiriyoruz.',
      'Metal panellerden eski boyayı, uygun ahşap yüzeylerden vernik ve kaplama kalıntılarını çıkarıyoruz. Katmanın kalınlığı ve durumu lazer ayarlarını belirlemede etkilidir.',
      'Taş kaplamalarda ve oyma detaylarda biriken katmanları temizliyoruz. Hassas bölgelerde önce küçük bir alanda yüzeyin tepkisini kontrol ediyoruz.',
      'Taş ve diğer uygun yüzeylerdeki organik birikintileri temizliyoruz. Önce yüzeyin gözenekliliğini ve birikintinin durumunu değerlendiriyoruz.',
      'Enjeksiyon kalıplarının çalışma yüzeylerine ve kanallarına yapışan üretim kalıntılarını çıkarıyoruz.',
      'Motor parçaları ve endüstriyel ekipman üzerindeki sertleşmiş yağ ve karbon kalıntılarını temizliyoruz.',
      'Yangın veya duman sonrası tuğla, taş ve metalde kalan isi temizliyoruz. İşlemin uygunluğunu yüzeyin durumuna göre belirliyoruz.',
    ],
    resultsLink: 'Temsili karşılaştırmaları görün',
    technologyLink: 'Lazerle temizleme nasıl çalışır?',
    processLabel: 'Nasıl çalışıyoruz',
    processTitle: 'Fotoğraftan son kontrole.',
    process: ['Fotoğraf gönderin', 'Küçük alanda deneme', 'Lazerle temizleme', 'Son kontrol'],
    processDetails: [
      'Yüzeyin fotoğrafını, yaklaşık ölçülerini ve işin yapılacağı yeri WhatsApp’tan gönderin. Bu bilgilerle işin kapsamını, tahmini ücreti ve süreyi konuşuyoruz.',
      'Küçük bir alanda katmanın nasıl ayrıldığını ve alttaki yüzeyin nasıl göründüğünü kontrol ediyoruz.',
      'Deneme sonucuna göre lazer gücünü ve çalışma ayarlarını belirleyip kararlaştırılan alanı temizliyoruz.',
      'Teslimden önce kenarlar ve ulaşılması zor noktalar dâhil temizlenen alanı inceliyoruz.',
    ],
    equipment: {
      title: 'Lazer temizleme cihazları',
      description: 'Temizliği kendi işletmenizde yapmak istiyorsanız satıştaki modeller ve fiyatlar hakkında WhatsApp’tan bilgi alabilirsiniz.',
    },
  },
};

export function getAboutCopy(locale: Locale) {
  return aboutCopy[locale];
}
