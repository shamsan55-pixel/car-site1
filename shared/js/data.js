/*
 * HENA CARS — shared demonstration data (ILLUSTRATIVE ONLY).
 * Every price, change, spec, rating, headline and advertisement in this file is mock content
 * for an internal design demo. Nothing here is an official or verified figure.
 * Loaded as a classic script (works from file:// without a server) and exposed on window.HENA.
 */
(function () {
  'use strict';

  // Body types and powertrains (Arabic labels used across all concepts)
  const BODY = { suv: 'SUV', crossover: 'كروس أوفر', sedan: 'سيدان', hatch: 'هاتشباك' };
  const POWER = { petrol: 'بنزين', hybrid: 'هجين', phev: 'هجين قابل للشحن', ev: 'كهربائي' };

  /*
   * cars[] — prices in EGP. trims[0] is the entry trim. chg30 = % change vs previous month (entry trim),
   * chg365 = % change vs January 2026. uses = suitability tags for the advisor concept.
   * img = file name in shared/img/cars (null → typographic placeholder).
   */
  const cars = [
    { id: 'mg5', brand: 'إم جي', brandEn: 'MG', model: 'MG 5', body: 'sedan', power: 'petrol', engine: '1.5 لتر', hp: 114, trans: 'CVT', seats: 5, consumption: 6.4, assembly: 'محلي التجميع',
      trims: [{ n: 'Comfort', p: 900000 }, { n: 'Luxury', p: 1000000 }], chg30: -2.2, chg365: 4.5, uses: ['first', 'city', 'economy'], rating: 7.1, img: 'mg5.jpg' },
    { id: 'mg_zs', brand: 'إم جي', brandEn: 'MG', model: 'MG ZS', body: 'crossover', power: 'petrol', engine: '1.5 لتر', hp: 112, trans: 'CVT', seats: 5, consumption: 6.9, assembly: 'مستورد',
      trims: [{ n: 'Standard', p: 1050000 }, { n: 'Comfort', p: 1170000 }, { n: 'Luxury', p: 1290000 }], chg30: -3.6, chg365: 2.1, uses: ['first', 'city', 'family'], rating: 7.3, img: 'mg_zs.jpg' },
    { id: 'tiggo4', brand: 'شيري', brandEn: 'Chery', model: 'Tiggo 4 Pro', body: 'crossover', power: 'petrol', engine: '1.5 لتر تيربو', hp: 145, trans: 'CVT', seats: 5, consumption: 7.2, assembly: 'محلي التجميع',
      trims: [{ n: 'Comfort', p: 915000 }, { n: 'Luxury', p: 1010000 }], chg30: -1.6, chg365: 5.8, uses: ['first', 'city', 'economy'], rating: 7.0, img: 'tiggo4.jpg' },
    { id: 'tiggo7', brand: 'شيري', brandEn: 'Chery', model: 'Tiggo 7 Pro', body: 'suv', power: 'petrol', engine: '1.5 لتر تيربو', hp: 156, trans: 'CVT', seats: 5, consumption: 7.6, assembly: 'محلي التجميع',
      trims: [{ n: 'Comfort', p: 1350000 }, { n: 'Luxury', p: 1460000 }, { n: 'Highline', p: 1550000 }], chg30: -4.9, chg365: 1.2, uses: ['family', 'highway'], rating: 7.6, img: 'tiggo7.jpg' },
    { id: 'arrizo5', brand: 'شيري', brandEn: 'Chery', model: 'Arrizo 5', body: 'sedan', power: 'petrol', engine: '1.5 لتر', hp: 116, trans: 'CVT', seats: 5, consumption: 6.6, assembly: 'محلي التجميع',
      trims: [{ n: 'Standard', p: 715000 }, { n: 'Luxury', p: 800000 }], chg30: 0, chg365: 6.3, uses: ['first', 'economy', 'city'], rating: 6.6, img: 'arrizo5.jpg' },
    { id: 'jetour_x70', brand: 'جيتور', brandEn: 'Jetour', model: 'X70 Plus', body: 'suv', power: 'petrol', engine: '1.5 لتر تيربو', hp: 156, trans: 'DCT', seats: 7, consumption: 8.1, assembly: 'محلي التجميع',
      trims: [{ n: 'Luxury', p: 1320000 }, { n: 'Flagship', p: 1420000 }], chg30: -2.9, chg365: 3.4, uses: ['family', 'seven'], rating: 7.2, img: 'jetour_x70.jpg' },
    { id: 'jetour_t2', brand: 'جيتور', brandEn: 'Jetour', model: 'T2', body: 'suv', power: 'petrol', engine: '2.0 لتر تيربو', hp: 254, trans: 'DCT 7', seats: 5, consumption: 10.2, assembly: 'مستورد',
      trims: [{ n: 'Adventure', p: 2050000 }, { n: 'Explorer', p: 2200000 }], chg30: 1.8, chg365: 7.4, uses: ['highway', 'offroad'], rating: 7.8, img: 'jetour_t2.jpg' },
    { id: 'elantra', brand: 'هيونداي', brandEn: 'Hyundai', model: 'Elantra CN7', body: 'sedan', power: 'petrol', engine: '1.6 لتر', hp: 127, trans: 'أوتوماتيك 6', seats: 5, consumption: 6.8, assembly: 'محلي التجميع',
      trims: [{ n: 'Smart', p: 1480000 }, { n: 'Premium', p: 1600000 }, { n: 'Limited', p: 1720000 }], chg30: 0.7, chg365: 8.9, uses: ['city', 'highway'], rating: 7.7, img: 'elantra.jpg' },
    { id: 'tucson', brand: 'هيونداي', brandEn: 'Hyundai', model: 'Tucson', body: 'suv', power: 'petrol', engine: '1.6 لتر تيربو', hp: 180, trans: 'DCT 7', seats: 5, consumption: 8.0, assembly: 'محلي التجميع',
      trims: [{ n: 'GL', p: 2150000 }, { n: 'GLS', p: 2380000 }, { n: 'Ultimate', p: 2600000 }], chg30: -1.1, chg365: 4.0, uses: ['family', 'highway'], rating: 8.1, img: 'tucson.jpg' },
    { id: 'sportage', brand: 'كيا', brandEn: 'Kia', model: 'Sportage', body: 'suv', power: 'petrol', engine: '1.6 لتر تيربو', hp: 177, trans: 'DCT 7', seats: 5, consumption: 7.9, assembly: 'مستورد',
      trims: [{ n: 'LX', p: 1950000 }, { n: 'EX', p: 2190000 }, { n: 'GT-Line', p: 2450000 }], chg30: -2.4, chg365: 2.8, uses: ['family', 'highway'], rating: 8.0, img: 'sportage.jpg' },
    { id: 'corolla', brand: 'تويوتا', brandEn: 'Toyota', model: 'Corolla', body: 'sedan', power: 'petrol', engine: '1.6 لتر', hp: 122, trans: 'CVT', seats: 5, consumption: 6.3, assembly: 'مستورد',
      trims: [{ n: 'Standard', p: 1600000 }, { n: 'Elite', p: 1780000 }, { n: 'Top', p: 1950000 }], chg30: 0, chg365: 9.6, uses: ['city', 'highway', 'resale'], rating: 7.9, img: 'corolla.jpg' },
    { id: 'sunny', brand: 'نيسان', brandEn: 'Nissan', model: 'Sunny', body: 'sedan', power: 'petrol', engine: '1.5 لتر', hp: 98, trans: 'أوتوماتيك 4', seats: 5, consumption: 6.5, assembly: 'محلي التجميع',
      trims: [{ n: 'Baseline', p: 860000 }, { n: 'Super Saloon', p: 960000 }], chg30: -0.8, chg365: 5.1, uses: ['first', 'economy', 'resale'], rating: 6.4, img: 'sunny.jpg' },
    { id: 'qashqai', brand: 'نيسان', brandEn: 'Nissan', model: 'Qashqai', body: 'crossover', power: 'hybrid', engine: '1.3 لتر تيربو هجين خفيف', hp: 156, trans: 'CVT', seats: 5, consumption: 6.2, assembly: 'مستورد',
      trims: [{ n: 'Visia', p: 1700000 }, { n: 'Tekna', p: 1950000 }], chg30: -3.1, chg365: 1.9, uses: ['city', 'family'], rating: 7.5, img: 'qashqai.jpg' },
    { id: 'duster', brand: 'رينو', brandEn: 'Renault', model: 'Duster', body: 'suv', power: 'petrol', engine: '1.3 لتر تيربو', hp: 150, trans: 'EDC 6', seats: 5, consumption: 7.0, assembly: 'مستورد',
      trims: [{ n: 'Evolution', p: 1190000 }, { n: 'Techno', p: 1390000 }], chg30: -1.7, chg365: 3.2, uses: ['family', 'offroad', 'economy'], rating: 7.2, img: 'duster.jpg' },
    { id: 'austral', brand: 'رينو', brandEn: 'Renault', model: 'Austral', body: 'suv', power: 'hybrid', engine: '1.3 لتر تيربو هجين خفيف', hp: 160, trans: 'CVT', seats: 5, consumption: 6.1, assembly: 'مستورد',
      trims: [{ n: 'Techno', p: 1550000 }, { n: 'Iconic', p: 1890000 }], chg30: -5.6, chg365: -1.4, uses: ['family', 'city', 'highway'], rating: 7.6, img: 'austral.jpg' },
    { id: 'p2008', brand: 'بيجو', brandEn: 'Peugeot', model: '2008', body: 'crossover', power: 'petrol', engine: '1.2 لتر تيربو', hp: 130, trans: 'أوتوماتيك 8', seats: 5, consumption: 5.9, assembly: 'محلي التجميع',
      trims: [{ n: 'Active', p: 1550000 }, { n: 'Allure', p: 1690000 }, { n: 'GT', p: 1800000 }], chg30: -1.9, chg365: 3.7, uses: ['city', 'economy'], rating: 7.4, img: 'p2008.jpg' },
    { id: 'p3008', brand: 'بيجو', brandEn: 'Peugeot', model: '3008', body: 'suv', power: 'petrol', engine: '1.6 لتر تيربو', hp: 165, trans: 'أوتوماتيك 8', seats: 5, consumption: 7.1, assembly: 'مستورد',
      trims: [{ n: 'Allure', p: 2100000 }, { n: 'GT', p: 2450000 }], chg30: -0.9, chg365: 2.2, uses: ['family', 'highway'], rating: 7.8, img: 'p3008.jpg' },
    { id: 'atto3', brand: 'بي واي دي', brandEn: 'BYD', model: 'Atto 3', body: 'suv', power: 'ev', engine: 'محرك كهربائي، مدى 420 كم', hp: 204, trans: 'سرعة واحدة', seats: 5, consumption: 0, assembly: 'مستورد',
      trims: [{ n: 'Standard', p: 1850000 }, { n: 'Extended', p: 2050000 }], chg30: -6.3, chg365: -8.1, uses: ['city', 'ev', 'family'], rating: 7.7, img: 'atto3.jpg' },
    { id: 'seal', brand: 'بي واي دي', brandEn: 'BYD', model: 'Seal', body: 'sedan', power: 'ev', engine: 'محرك كهربائي، مدى 570 كم', hp: 313, trans: 'سرعة واحدة', seats: 5, consumption: 0, assembly: 'مستورد',
      trims: [{ n: 'Premium', p: 2600000 }, { n: 'Performance AWD', p: 2950000 }], chg30: -4.2, chg365: -6.5, uses: ['ev', 'highway'], rating: 8.2, img: 'seal.jpg' },
    { id: 'coolray', brand: 'جيلي', brandEn: 'Geely', model: 'Coolray', body: 'crossover', power: 'petrol', engine: '1.5 لتر تيربو', hp: 177, trans: 'DCT 7', seats: 5, consumption: 6.9, assembly: 'مستورد',
      trims: [{ n: 'Sport', p: 1150000 }, { n: 'Flagship', p: 1300000 }], chg30: -3.8, chg365: 0.6, uses: ['city', 'first'], rating: 7.3, img: 'coolray.jpg' },
    { id: 'jolion', brand: 'هافال', brandEn: 'Haval', model: 'Jolion', body: 'crossover', power: 'hybrid', engine: '1.5 لتر هجين كامل', hp: 188, trans: 'DHT', seats: 5, consumption: 5.4, assembly: 'محلي التجميع',
      trims: [{ n: 'HEV', p: 1450000 }, { n: 'HEV Supreme', p: 1560000 }], chg30: -2.6, chg365: 1.0, uses: ['city', 'family', 'economy'], rating: 7.4, img: 'jolion.jpg' },
    { id: 'eado', brand: 'شانجان', brandEn: 'Changan', model: 'Eado Plus', body: 'sedan', power: 'petrol', engine: '1.4 لتر تيربو', hp: 158, trans: 'DCT 7', seats: 5, consumption: 6.7, assembly: 'محلي التجميع',
      trims: [{ n: 'Comfort', p: 1000000 }, { n: 'Luxury', p: 1120000 }], chg30: -1.0, chg365: 3.9, uses: ['first', 'city'], rating: 7.0, img: 'eado.jpg' },
    { id: 'octavia', brand: 'سكودا', brandEn: 'Skoda', model: 'Octavia', body: 'sedan', power: 'petrol', engine: '1.4 لتر تيربو', hp: 150, trans: 'أوتوماتيك 8', seats: 5, consumption: 6.0, assembly: 'محلي التجميع',
      trims: [{ n: 'Ambition', p: 1750000 }, { n: 'Style', p: 2050000 }], chg30: 1.2, chg365: 6.8, uses: ['highway', 'family'], rating: 7.9, img: 'octavia.jpg' },
    { id: 'xtrail', brand: 'نيسان', brandEn: 'Nissan', model: 'X-Trail', body: 'suv', power: 'petrol', engine: '2.5 لتر', hp: 181, trans: 'CVT', seats: 7, consumption: 8.4, assembly: 'مستورد',
      trims: [{ n: 'SV', p: 2300000 }, { n: 'SL', p: 2500000 }], chg30: 0, chg365: 4.4, uses: ['family', 'seven', 'highway'], rating: 7.6, img: 'xtrail.jpg' },
  ];

  const USES = {
    first: 'أول سيارة', city: 'المدينة والزحام', family: 'العائلة', seven: '7 مقاعد', highway: 'الطرق السريعة والسفر',
    offroad: 'طرق وعرة', economy: 'استهلاك اقتصادي', ev: 'كهربائي بالكامل', resale: 'قيمة إعادة بيع جيدة',
  };

  /*
   * news[] — illustrative headlines in an Egyptian automotive editorial voice. NOT real news.
   * sec = editorial section (see SECTIONS), region = 'eg' (Egypt) or 'world'.
   * ago = minutes since publication (drives ordering and the relative time label).
   * cars = linked car ids (used to show related price movement). img = shared/img file.
   */
  const SECTIONS = {
    local: 'محلي', world: 'عالمي', makers: 'مصنعون ووكلاء', launch: 'إطلاقات', prices: 'أسعار وعروض',
    drive: 'تجارب القيادة', ev: 'كهربائية وتكنولوجيا', guide: 'أدلة ومقارنات',
  };
  const news = [
    { id: 'n1', sec: 'prices', region: 'eg', type: 'تقرير', title: 'موسم خفض الأسعار: موديلات SUV تحت المليونين تتراجع للشهر الثالث',
      dek: 'المنافسة بين الماركات الصينية والكورية تدفع الوكلاء إلى خفض أسعار الفئات الأولى، والمستفيد الأكبر مشتري العائلة.',
      author: 'ندى الشريف', ago: 120, read: 6, cars: ['tiggo7', 'austral', 'sportage'], img: 'tiggo7.jpg' },
    { id: 'n2', sec: 'drive', region: 'eg', type: 'تجربة قيادة', title: 'جيتور T2 على طريق العين السخنة: قوة حقيقية خارج الأسفلت',
      dek: 'ثلاثمئة كيلومتر بين الطريق السريع والمدقات الرملية تكشف ما تجيده هذه السيارة وما يحتاج إلى مراجعة.',
      author: 'كريم منصور', ago: 300, read: 9, cars: ['jetour_t2'], img: 'jetour_t2.jpg' },
    { id: 'n3', sec: 'guide', region: 'eg', type: 'مقارنة', title: 'MG ZS أم Tiggo 4 Pro: من يستحق ميزانية المليون جنيه؟',
      dek: 'قارنّا المساحة والتجهيزات والاستهلاك وتكلفة الصيانة في أول ثلاث سنوات.',
      author: 'محمود فهمي', ago: 1500, read: 7, cars: ['mg_zs', 'tiggo4'], img: 'mg_zs.jpg' },
    { id: 'n4', sec: 'ev', region: 'eg', type: 'تقرير', title: 'الشحن السريع على الطرق الصحراوية: هل أصبحت السيارة الكهربائية خياراً عملياً؟',
      dek: 'جولة بين محطات الشحن على طريق القاهرة الإسكندرية، وحساب واقعي لتكلفة الكيلومتر.',
      author: 'سارة عادل', ago: 1560, read: 8, cars: ['atto3', 'seal'], img: 'ev_charging.jpg' },
    { id: 'n5', sec: 'prices', region: 'eg', type: 'تحليل', title: 'لماذا تثبت أسعار السيدان اليابانية رغم موجة التخفيضات؟',
      dek: 'محدودية الحصص المستوردة وتكلفة الشحن تفسّران جزءاً كبيراً من ثبات الأسعار في فئة السيدان المتوسطة.',
      author: 'ندى الشريف', ago: 2900, read: 5, cars: ['corolla', 'elantra'], img: 'corolla.jpg' },
    { id: 'n6', sec: 'guide', region: 'eg', type: 'دليل شراء', title: 'سبعة مقاعد بأقل من 2.5 مليون: دليل العائلة الكبيرة',
      dek: 'ما الذي تحصل عليه فعلاً في الصف الثالث، وأي السيارات تترك مساحة للحقائب.',
      author: 'هبة رضوان', ago: 2950, read: 10, cars: ['jetour_x70', 'xtrail'], img: 'xtrail.jpg' },
    { id: 'n7', sec: 'local', region: 'eg', type: 'خبر', title: 'التجميع المحلي يتوسع: خطوط إنتاج جديدة لموديلات الكروس أوفر في 2027',
      dek: 'مصانع العاشر من رمضان والسادس من أكتوبر تستعد لموديلات جديدة، وهذا ما قد يعنيه ذلك للأسعار.',
      author: 'عمر جلال', ago: 4300, read: 4, cars: ['tiggo4', 'jolion'], img: 'car_show.jpg' },
    { id: 'n8', sec: 'drive', region: 'eg', type: 'تجربة طويلة', title: 'هيونداي توسان بعد 10,000 كم في شوارع القاهرة',
      dek: 'الاستهلاك الحقيقي وتكلفة الصيانة الأولى وما لاحظناه بعد ثلاثة أشهر من الاستخدام اليومي.',
      author: 'كريم منصور', ago: 4400, read: 11, cars: ['tucson'], img: 'tucson.jpg' },
    { id: 'n9', sec: 'drive', region: 'eg', type: 'تجربة قيادة', title: 'رينو أوسترال الهجينة الخفيفة: استهلاك واقعي في زحام المحور',
      dek: 'اختبرنا السيارة في ساعة الذروة على محور 26 يوليو وفي رحلة إلى الساحل.',
      author: 'محمود فهمي', ago: 5800, read: 6, cars: ['austral'], img: 'austral.jpg' },
    { id: 'n10', sec: 'guide', region: 'eg', type: 'دليل', title: 'كم تتكلف سيارتك في السنة؟ الصيانة والتأمين والوقود بالأرقام',
      dek: 'حسبنا التكلفة السنوية لخمس سيارات شائعة، وفوجئنا بالفروق بين الفئات.',
      author: 'هبة رضوان', ago: 7200, read: 7, cars: ['sunny', 'mg5', 'elantra'], img: 'dashboard.jpg' },
    { id: 'n11', sec: 'ev', region: 'eg', type: 'تجربة قيادة', title: 'BYD Seal: سيدان كهربائية بأداء رياضي، فهل حان وقتها في مصر؟',
      dek: 'تسارع لافت ومقصورة هادئة، لكن السؤال الحقيقي يتعلق بالمدى والشحن في الرحلات الطويلة.',
      author: 'سارة عادل', ago: 10000, read: 8, cars: ['seal'], img: 'seal.jpg' },
    { id: 'n12', sec: 'guide', region: 'eg', type: 'أسئلة القراء', title: 'هل أنتظر يناير لأشتري؟ ما نعرفه عن أسعار الموديلات الجديدة',
      dek: 'جمعنا أكثر أسئلة القراء تكراراً عن توقيت الشراء، وأجبنا عنها بما تقوله حركة الأسعار في آخر 12 شهراً.',
      author: 'عمر جلال', ago: 10100, read: 5, cars: ['elantra', 'sunny', 'corolla'], img: 'cairo_traffic.jpg' },
    { id: 'n13', sec: 'prices', region: 'eg', type: 'خبر', title: 'وكلاء يمددون عروض نهاية العام على الكروس أوفر حتى منتصف يناير',
      dek: 'تخفيضات نقدية وأنظمة تقسيط بدون مقدم على عدد من الطرازات، مع اختلاف الشروط من وكيل لآخر.',
      author: 'ندى الشريف', ago: 18, read: 3, cars: ['coolray', 'mg_zs'], img: 'showroom.jpg' },
    { id: 'n14', sec: 'makers', region: 'eg', type: 'خبر', title: 'مركز خدمة جديد لشيري في الإسكندرية بطاقة 60 سيارة يومياً',
      dek: 'المركز يضم ورشة للسمكرة والدهان ومخزناً لقطع الغيار، ضمن خطة توسع في محافظات الدلتا والساحل.',
      author: 'عمر جلال', ago: 42, read: 3, cars: ['tiggo7', 'tiggo4'], img: 'tiggo4.jpg' },
    { id: 'n15', sec: 'launch', region: 'eg', type: 'إطلاق', title: 'رسمياً في مصر: شانجان إيدو بلس بفئتين وسعر يبدأ من مليون جنيه',
      dek: 'سيدان بمحرك تيربو 1.4 لتر وناقل DCT، وتجهيزات أمان أعلى من المتوقع في فئتها.',
      author: 'محمود فهمي', ago: 65, read: 4, cars: ['eado'], img: 'eado.jpg' },
    { id: 'n16', sec: 'prices', region: 'eg', type: 'تحديث أسعار', title: 'BYD Atto 3 تنخفض نحو 125 ألف جنيه في تحديث الأسعار الأخير',
      dek: 'الانخفاض يشمل الفئتين، ويضع الكروس أوفر الكهربائية في منافسة مباشرة مع موديلات البنزين المجهزة.',
      author: 'ندى الشريف', ago: 95, read: 3, cars: ['atto3'], img: 'atto3.jpg' },
    { id: 'n17', sec: 'world', region: 'world', type: 'خبر عالمي', title: 'مبيعات السيارات الكهربائية في أوروبا تنمو للشهر السادس على التوالي',
      dek: 'الطرازات الصينية تواصل كسب حصة سوقية رغم الرسوم الإضافية، والهجينة القابلة للشحن تعود إلى الواجهة.',
      author: 'سارة عادل', ago: 140, read: 4, cars: [], img: 'ev_charging.jpg' },
    { id: 'n18', sec: 'prices', region: 'eg', type: 'تحديث أسعار', title: 'سكودا أوكتافيا ترتفع نحو 21 ألف جنيه لفئة Ambition',
      dek: 'الزيادة الثانية خلال العام، والوكيل يربطها بتكلفة الشحن وسعر الصرف.',
      author: 'ندى الشريف', ago: 170, read: 2, cars: ['octavia'], img: 'octavia.jpg' },
    { id: 'n19', sec: 'world', region: 'world', type: 'خبر عالمي', title: 'الصين تتصدر صادرات السيارات العالمية للعام الثالث',
      dek: 'الأسواق العربية بين الأسرع نمواً في الواردات الصينية، وهذا ينعكس على عدد الماركات الجديدة في مصر.',
      author: 'عمر جلال', ago: 200, read: 5, cars: [], img: 'car_show.jpg' },
    { id: 'n20', sec: 'makers', region: 'eg', type: 'خبر', title: 'نيسان مصر تعلن رفع نسبة المكون المحلي في صني خلال 2027',
      dek: 'الخطوة قد تمنح الموديل الأشهر في الفئة الاقتصادية هامشاً أكبر لتثبيت سعره.',
      author: 'عمر جلال', ago: 240, read: 3, cars: ['sunny'], img: 'sunny.jpg' },
    { id: 'n21', sec: 'launch', region: 'world', type: 'كشف عالمي', title: 'رينو تكشف عن داستر بمحرك هجين جديد، والسوق المصري ضمن خطة 2027',
      dek: 'محرك هجين كامل وناقل أوتوماتيكي، مع وعد باستهلاك أقل بنحو 20% في المدينة.',
      author: 'محمود فهمي', ago: 330, read: 4, cars: ['duster'], img: 'duster.jpg' },
    { id: 'n22', sec: 'ev', region: 'world', type: 'تكنولوجيا', title: 'بطاريات الحالة الصلبة: متى تصل فعلاً إلى السيارات الاقتصادية؟',
      dek: 'المصنعون يعدون بمدى أطول وشحن أسرع، لكن الإنتاج الواسع ما زال بعيداً عن السيارات الشعبية.',
      author: 'سارة عادل', ago: 420, read: 6, cars: [], img: 'dashboard.jpg' },
    { id: 'n23', sec: 'local', region: 'eg', type: 'خبر', title: 'خطوات ترخيص السيارة الجديدة: ما الذي تحتاجه قبل زيارة وحدة المرور',
      dek: 'المستندات المطلوبة، والفحص الفني، ومتى يكفي الحجز الإلكتروني لتوفير الوقت.',
      author: 'هبة رضوان', ago: 480, read: 4, cars: [], img: 'cairo_bridge.jpg' },
    { id: 'n24', sec: 'launch', region: 'eg', type: 'إطلاق', title: 'بيجو 2008 المحدثة تصل صالات العرض الشهر المقبل بشاشة أكبر',
      dek: 'تحديث في الواجهة الأمامية والمقصورة، والمحرك 1.2 تيربو يبقى كما هو.',
      author: 'محمود فهمي', ago: 600, read: 3, cars: ['p2008'], img: 'p2008.jpg' },
    { id: 'n25', sec: 'world', region: 'world', type: 'خبر عالمي', title: 'قواعد أوروبية جديدة تجعل الكبح الطارئ الذكي إلزامياً في كل الفئات',
      dek: 'ما تعنيه هذه القواعد للسيارات الأوروبية التي تصل إلى مصر، وهل ترفع تكلفة الفئات الأولى.',
      author: 'سارة عادل', ago: 780, read: 4, cars: ['p3008', 'octavia'], img: 'p3008.jpg' },
    { id: 'n26', sec: 'drive', region: 'eg', type: 'تجربة قيادة', title: 'Haval Jolion HEV على الدائري: هجين كامل يحسم معركة الاستهلاك',
      dek: 'سجلنا 5.6 لتر لكل 100 كم في أسبوع من التنقل اليومي، مع ملاحظات على ثبات السيارة في السرعات العالية.',
      author: 'كريم منصور', ago: 900, read: 7, cars: ['jolion'], img: 'jolion.jpg' },
    { id: 'n27', sec: 'makers', region: 'world', type: 'خبر عالمي', title: 'هيونداي تطرح توسان هجينة في أسواق الخليج، فهل تصل مصر؟',
      dek: 'الوكيل المحلي لم يعلن موعداً بعد، لكن الطلب على الهجينة يرتفع في فئة SUV المتوسطة.',
      author: 'عمر جلال', ago: 1100, read: 3, cars: ['tucson'], img: 'tucson.jpg' },
    { id: 'n28', sec: 'ev', region: 'eg', type: 'خبر', title: 'محطات شحن سريع جديدة على طريق العين السخنة قبل موسم الشتاء',
      dek: 'ثلاث محطات بقدرة 120 كيلوواط تقلص فجوة الشحن بين القاهرة والبحر الأحمر.',
      author: 'سارة عادل', ago: 1300, read: 3, cars: ['atto3', 'seal'], img: 'desert_road.jpg' },
    { id: 'n29', sec: 'launch', region: 'eg', type: 'إطلاق قريب', title: 'كيا تستعد لطرح سبورتاج المحدثة في الربع الأول من 2027',
      dek: 'تعديلات في التصميم وتجهيزات جديدة للفئة الأولى، والسعر لم يُعلن بعد.',
      author: 'محمود فهمي', ago: 1700, read: 3, cars: ['sportage'], img: 'sportage.jpg' },
    { id: 'n30', sec: 'drive', region: 'eg', type: 'تجربة قيادة', title: 'جيلي كولراي بعد أسبوع: سريعة ومجهزة، لكن ماذا عن الراحة؟',
      dek: 'محرك 177 حصاناً يجعلها الأسرع في فئتها السعرية، والتعليق يميل إلى الصلابة.',
      author: 'كريم منصور', ago: 2100, read: 6, cars: ['coolray'], img: 'coolray.jpg' },
    { id: 'n31', sec: 'ev', region: 'world', type: 'تكنولوجيا', title: 'أنظمة الوسائط في سيارات 2027: من يدعم الاتصال اللاسلكي بالهاتف؟',
      dek: 'راجعنا 12 طرازاً متاحاً في مصر، وفوجئنا بأن بعض الفئات الأعلى ما زالت تحتاج إلى كابل.',
      author: 'سارة عادل', ago: 2600, read: 5, cars: ['tiggo7', 'mg_zs', 'elantra'], img: 'dashboard.jpg' },
    { id: 'n32', sec: 'world', region: 'world', type: 'خبر عالمي', title: 'الجيل الجديد من تويوتا كورولا يظهر في اختبارات الطرق',
      dek: 'صور اختبارات تكشف تصميماً أقرب إلى الفئات الأعلى، وتوقعات بمحرك هجين في كل الفئات.',
      author: 'عمر جلال', ago: 3200, read: 3, cars: ['corolla'], img: 'corolla.jpg' },
  ];

  /*
   * priceLog[] — ILLUSTRATIVE price announcements and dealer offers (not official).
   * kind: up | down | offer | new. delta in EGP (signed). news = related article id.
   */
  const priceLog = [
    { car: 'atto3', kind: 'down', delta: -124000, note: 'تحديث أسعار الفئتين', ago: 95, news: 'n16' },
    { car: 'octavia', kind: 'up', delta: 21000, note: 'زيادة لفئة Ambition', ago: 170, news: 'n18' },
    { car: 'eado', kind: 'new', delta: 0, note: 'سعر إطلاق رسمي', ago: 65, news: 'n15' },
    { car: 'coolray', kind: 'offer', delta: -40000, note: 'خصم نقدي لدى بعض الوكلاء', ago: 18, news: 'n13' },
    { car: 'austral', kind: 'down', delta: -92000, note: 'خفض على فئة Techno', ago: 1400, news: 'n1' },
    { car: 'tiggo7', kind: 'down', delta: -70000, note: 'خفض للشهر الثالث', ago: 2000, news: 'n1' },
    { car: 'jetour_t2', kind: 'up', delta: 36000, note: 'زيادة لفئة Adventure', ago: 2500, news: 'n2' },
    { car: 'mg_zs', kind: 'offer', delta: -30000, note: 'تقسيط بدون مقدم لمدة محدودة', ago: 3000, news: 'n13' },
  ];

  /* Visual stories (local image sequences, no external video needed) */
  const stories = [
    { id: 's1', title: 'T2 في الصحراء', cover: 'jetour_t2.jpg', slides: [
      { img: 'jetour_t2.jpg', text: 'بدأنا الرحلة من القاهرة في السادسة صباحاً.' },
      { img: 'desert_road.jpg', text: 'على الرمال، نظام الدفع الرباعي هو الحكم الأول.' },
      { img: 'dashboard.jpg', text: 'الاستهلاك ارتفع إلى 12 لتراً لكل 100 كم في الطرق الوعرة.' } ] },
    { id: 's2', title: 'أسبوع مع Atto 3', cover: 'atto3.jpg', slides: [
      { img: 'atto3.jpg', text: 'سبعة أيام كهربائية بالكامل بين القاهرة والجيزة.' },
      { img: 'ev_charging.jpg', text: 'الشحن السريع من 20% إلى 80% استغرق نحو 35 دقيقة.' },
      { img: 'cairo_traffic.jpg', text: 'في الزحام، الكهرباء ميزة واضحة: صفر استهلاك أثناء التوقف.' } ] },
    { id: 's3', title: 'جولة في معرض السيارات', cover: 'car_show.jpg', slides: [
      { img: 'car_show.jpg', text: 'أبرز ما شاهدناه في جناح الطرازات الجديدة.' },
      { img: 'showroom.jpg', text: 'الوكلاء يركزون على أنظمة التقسيط بدون مقدم.' },
      { img: 'p3008.jpg', text: 'الجيل الجديد من الكروس أوفر الأوروبية جذب الزوار.' } ] },
    { id: 's4', title: 'كورولا: لماذا تصمد؟', cover: 'corolla.jpg', slides: [
      { img: 'corolla.jpg', text: 'قيمة إعادة البيع هي كلمة السر.' },
      { img: 'cairo_bridge.jpg', text: 'سيارة يعرفها كل ميكانيكي في مصر.' } ] },
    { id: 's5', title: 'عائلة وسبعة مقاعد', cover: 'jetour_x70.jpg', slides: [
      { img: 'jetour_x70.jpg', text: 'اختبرنا الصف الثالث مع ثلاثة أطفال وحقائب السفر.' },
      { img: 'xtrail.jpg', text: 'المنافس الياباني أغلى، لكنه أهدأ على الطريق.' } ] },
  ];

  /* Video items: poster is local. The demo player is a local preview; no external stream is required. */
  const videos = [
    { id: 'v1', title: 'تجربة قيادة: Hyundai Tucson في الطريق إلى العين السخنة', dur: '12:40', poster: 'tucson.jpg', kind: 'إنتاج HENA' },
    { id: 'v2', title: 'مقارنة سريعة: Sportage أم Tiggo 7 Pro؟', dur: '08:15', poster: 'sportage.jpg', kind: 'إنتاج HENA' },
    { id: 'v3', title: 'في دقيقة: ما الفرق بين الهجين والهجين الخفيف؟', dur: '01:05', poster: 'qashqai.jpg', kind: 'قصير' },
    { id: 'v4', title: 'من المعرض: أبرز طرازات 2027', dur: '05:30', poster: 'car_show.jpg', kind: 'تقرير' },
  ];

  // Derived labels: section name and a relative publication time (no absolute dates are invented)
  const relTime = (m) => (m <= 10 ? `منذ ${m} دقائق` : m < 60 ? `منذ ${m} دقيقة` : m < 120 ? 'منذ ساعة' : m < 180 ? 'منذ ساعتين'
    : m < 660 ? `منذ ${Math.round(m / 60)} ساعات` : m < 1440 ? `منذ ${Math.round(m / 60)} ساعة` : m < 2880 ? 'أمس'
    : m < 4320 ? 'منذ يومين' : m < 10080 ? `منذ ${Math.round(m / 1440)} أيام` : 'منذ أسبوع');
  news.forEach((n) => { n.cat = SECTIONS[n.sec]; n.time = relTime(n.ago); n.place = n.region === 'eg' ? 'مصر' : 'العالم'; });
  priceLog.forEach((p) => { p.time = relTime(p.ago); });

  /*
   * ads — ILLUSTRATIVE advertisements. Real Egyptian-market brands/dealers are used for realism only;
   * no partnership exists. Every unit renders with the label «إعلان توضيحي». Copy avoids invented
   * discounts or claims. Finance/insurance/service/leasing providers are fictional.
   */
  const ads = {
    jetourShowcase: { advertiser: 'Jetour', kind: 'brand', headline: 'T2: الطريق يبدأ من حيث ينتهي الأسفلت', sub: 'اكتشف جيتور T2 في صالات العرض.', cta: 'احجز تجربة قيادة', img: 'jetour_t2.jpg', car: 'jetour_t2' },
    mgBanner: { advertiser: 'MG', kind: 'brand', headline: 'MG ZS: مساحة للمدينة، وراحة للعائلة', sub: 'تعرّف على الفئات والتجهيزات.', cta: 'اعرف أكثر', img: 'mg_zs.jpg', car: 'mg_zs' },
    cheryShowroom: { advertiser: 'Chery', kind: 'showroom', headline: 'صالة عرض شيري', sub: 'تصفح طرازات شيري المتاحة في السوق المصري.', cars: ['tiggo4', 'tiggo7', 'arrizo5'] },
    hyundaiSponsor: { advertiser: 'Hyundai', kind: 'section', headline: 'قسم تجارب القيادة', sub: 'برعاية هيونداي' },
    dealer: { advertiser: 'جي بي أوتو', kind: 'dealer', headline: 'متاح للتسليم من صالة عرض التجمع الخامس', cta: 'اطلب عرض سعر' },
    finance: { advertiser: 'نيل للتمويل', kind: 'finance', fictional: true, headline: 'احسب قسطك قبل أن تزور الوكيل', rate: 18.5 },
    insurance: { advertiser: 'درع لتأمين السيارات', kind: 'native', fictional: true, headline: 'خمسة أسئلة قبل أن تختار تأمين سيارتك الجديدة', dek: 'ما الذي يغطيه التأمين الشامل فعلاً، ومتى يستحق الإضافات الاختيارية؟', img: 'cairo_traffic.jpg' },
    service: { advertiser: 'فيكس برو للصيانة', kind: 'contextual', fictional: true, headline: 'صيانة الـ 10,000 كم بموعد محدد', cta: 'احجز موعداً' },
    // ---- added in refinement phase 2 ----
    havalPremium: { advertiser: 'Haval', kind: 'premium', headline: 'جوليون الهجينة: هدوء في الزحام', sub: 'هجين كامل، بدون شحن خارجي.', cta: 'تعرّف على السيارة', img: 'jolion.jpg', car: 'jolion' },
    sealVertical: { advertiser: 'BYD', kind: 'vertical', headline: 'Seal كهربائية بالكامل', sub: 'مدى معلن حتى 570 كم حسب الفئة.', cta: 'احجز تجربة قيادة', img: 'seal.jpg', car: 'seal' },
    australVertical: { advertiser: 'Renault', kind: 'vertical', headline: 'أوسترال الهجينة الخفيفة', sub: 'تصميم أوروبي لعائلة المدينة.', cta: 'اطلب عرض سعر', img: 'austral.jpg', car: 'austral' },
    p3008Vertical: { advertiser: 'Peugeot', kind: 'vertical', headline: 'بيجو 3008', sub: 'مقصورة i-Cockpit وسبع وسائد هوائية.', cta: 'احجز تجربة قيادة', img: 'p3008.jpg', car: 'p3008' },
    sportageLaunch: { advertiser: 'Kia', kind: 'launch', headline: 'سبورتاج المحدثة: قريباً في مصر', sub: 'سجّل اهتمامك لتصلك تفاصيل الفئات عند الإعلان.', cta: 'سجّل اهتمامك', img: 'sportage.jpg', car: 'sportage' },
    eadoLaunch: { advertiser: 'Changan', kind: 'launch', headline: 'إيدو بلس وصلت', sub: 'سيدان تيربو بناقل DCT في صالات العرض الآن.', cta: 'احجز تجربة قيادة', img: 'eado.jpg', car: 'eado' },
    tucsonCampaign: { advertiser: 'Hyundai', kind: 'campaign', headline: 'توسان: مساحة لكل مشوار', sub: 'تعرّف على الفئات الثلاث وتجهيزات الأمان.', cta: 'اعرف أكثر', img: 'tucson.jpg', car: 'tucson' },
    eadoBreak: { advertiser: 'Changan', kind: 'break', headline: 'شانجان إيدو بلس', sub: 'تيربو 1.4 لتر، ناقل DCT بسبع سرعات.', cta: 'اعرف أكثر', img: 'eado.jpg', car: 'eado' },
    coolrayDrive: { advertiser: 'Geely', kind: 'sponsored-drive', headline: 'تجربة قيادة برعاية جيلي', sub: 'التجربة والتقييم من فريق التحرير، والسيارة مقدمة من الوكيل.', car: 'coolray', news: 'n30' },
    qashqaiNative: { advertiser: 'Nissan', kind: 'native', headline: 'قاشقاي e-POWER: كيف تعمل الكهرباء بدون شاحن؟', dek: 'شرح مبسط من نيسان لتقنية الهجين المتسلسل.', img: 'qashqai.jpg', car: 'qashqai' },
    indexSponsor: { advertiser: 'بوابة للتأجير التمويلي', kind: 'index', fictional: true, headline: 'مؤشر هينا برعاية بوابة للتأجير التمويلي' },
    fixproNative: { advertiser: 'فيكس برو للصيانة', kind: 'native', fictional: true, headline: 'قبل الشتاء: سبعة فحوصات لسيارتك في 30 دقيقة', dek: 'قائمة فحص سريعة للإطارات والبطارية والمساحات.', img: 'dashboard.jpg' },
    insuranceSticky: { advertiser: 'درع لتأمين السيارات', kind: 'sticky', fictional: true, headline: 'قارن عروض التأمين الشامل لسيارتك الجديدة', cta: 'ابدأ المقارنة' },
  };

  const dealers = ['جي بي أوتو', 'المنصور للسيارات', 'قصراوي جروب', 'أبو غالي موتورز', 'المجموعة البافارية'];
  const governorates = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'المنوفية', 'الغربية', 'أسيوط', 'بورسعيد'];

  /* Monthly labels for the illustrative 12-month price history (Jan–Dec 2026) */
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  window.HENA = { BODY, POWER, USES, SECTIONS, cars, news, priceLog, stories, videos, ads, dealers, governorates, months };
})();
