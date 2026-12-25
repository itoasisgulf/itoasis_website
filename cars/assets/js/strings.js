// All site text, English and Arabic. K(key, english, arabic).
(function () {
  const S = { en: {}, ar: {} }, K = (k, en, ar) => { S.en[k] = en; S.ar[k] = ar; };
  window.OV = window.OV || {}; OV.S = S;

  // titles and menu
  K('t_home', 'Private supercar gallery, Dubai (demo)', 'معرض خاص للسيارات الخارقة في دبي (تجريبي)');
  K('t_inv', 'The collection', 'المجموعة'); K('t_car', 'Car', 'السيارة'); K('t_at', '3D atelier', 'الأتيليه ثلاثي الأبعاد');
  K('t_cmp', 'Compare two cars', 'قارن بين سيارتين'); K('t_trade', 'Trade-in valuation', 'تقييم سيارتك'); K('t_con', 'Concierge and delivery', 'الكونسيرج والتوصيل');
  K('n_home', 'Home', 'الرئيسية'); K('n_collection', 'Collection', 'المجموعة'); K('n_atelier', '3D Atelier', 'الأتيليه 3D'); K('n_compare', 'Compare', 'قارن');
  K('n_trade', 'Trade-in', 'استبدال'); K('n_concierge', 'Concierge', 'الكونسيرج'); K('n_book', 'Book a viewing', 'احجز معاينة');
  K('menu', 'Menu', 'القائمة'); K('close', 'Close', 'إغلاق'); K('whatsapp', 'WhatsApp', 'واتساب'); K('scroll', 'Scroll', 'مرّر للأسفل'); K('drag', 'DRAG', 'اسحب');
  K('aed', 'AED', 'درهم'); K('all', 'All', 'الكل'); K('any', 'Any', 'الكل'); K('yes', 'Yes', 'نعم'); K('no', 'No', 'لا'); K('back', 'Back', 'رجوع'); K('next', 'Next', 'التالي'); K('clear', 'Clear', 'مسح');
  K('car', 'Car', 'السيارة'); K('price', 'Price', 'السعر'); K('compare', 'Compare', 'قارن');

  // home: the film
  K('sk_skip', 'Skip to the cars', 'انتقل إلى السيارات');
  K('ch_arrive', 'Arrive', 'الوصول');
  K('ch_city', 'City', 'المدينة');
  K('ch_desert', 'Desert', 'الصحراء');
  K('h_eyebrow', 'Private motor gallery · Dubai', 'معرض سيارات خاص · دبي');
  K('h_t1', 'We leave the', 'نترك لك');
  K('h_t2', '<em>light</em> on for you.', '<em>الأضواء</em> مضاءة.');
  K('h_p', 'A private gallery of real icons. Scroll, and the shutter goes up.', 'معرض خاص لأيقونات حقيقية. مرّر للأسفل ليرتفع الباب.');
  K('h_b1', 'See the collection', 'شاهد المجموعة');
  K('h_b2', 'Open the 3D atelier', 'افتح الأتيليه 3D');
  K('fa1_e', 'The hall', 'القاعة');
  K('fa1_t', 'No ropes. <em>No rush.</em>', 'بلا حواجز. <em>بلا عجلة.</em>');
  K('fa1_p', 'Walk between them. Every car here starts, and every key is on the wall.', 'تجوّل بينها. كل سيارة هنا جاهزة للتشغيل، ومفاتيحها على الجدار.');
  K('fa2_e', 'Five rooms ahead', 'خمس غرف أمامك');
  K('fa2_t', 'Behind the red wall, they each get <em>a room.</em>', 'خلف الجدار الأحمر، لكل سيارة <em>غرفتها.</em>');
  K('rm', 'Room', 'غرفة');
  K('rm_open', 'Open the car', 'افتح السيارة');
  K('rm_ask', 'Ask about it', 'اسأل عنها');
  K('rm_3d', 'Turn it in 3D', 'أدرها 3D');
  K('ro_huracan', 'Ten cylinders, right behind your ears.', 'عشر أسطوانات خلف أذنيك مباشرة.');
  K('ro_turbos', 'The one you drive to work, then take the long way home.', 'تذهب بها إلى العمل، وتعود من أطول طريق.');
  K('ro_db4', 'Sixty years old and still the best dressed in the room.', 'عمرها ستون عاماً وما زالت الأكثر أناقة في القاعة.');
  K('ro_ghost', 'Close the door and Dubai goes silent.', 'أغلق الباب فتصمت دبي.');
  K('ro_aventador', 'The doors are the introduction. The engine is the speech.', 'الأبواب مجرد مقدمة. والمحرك هو الخطاب.');
  K('fc_e', '01:40, windows down', '01:40، والنوافذ مفتوحة');
  K('fc_t', 'The city looks better <em>at speed.</em>', 'المدينة أجمل <em>وأنت تقود.</em>');
  K('fc_p', 'Take the AMG GT out with one of us after dark. You drive, we know the roads.', 'خذ AMG GT في جولة ليلية مع أحدنا. أنت تقود ونحن نعرف الطرق.');
  K('fc_b', 'Book a night drive', 'احجز جولة ليلية');
  K('fd_e', 'Last light, Al Qudra', 'آخر ضوء، القدرة');
  K('fd_t', 'The road <em>runs out</em>. Keep going.', 'وحين <em>ينتهي الطريق</em>، واصل.');
  K('fd_p', '650 horsepower, five seats, and sand in the door pockets by sunset.', '650 حصاناً وخمسة مقاعد ورمل في جيوب الأبواب عند الغروب.');
  K('fd_b', 'See the Urus', 'شاهد Urus');
  K('lv_e', 'Live 3D', 'ثلاثي الأبعاد مباشر');
  K('lv_t', 'Now turn one <em>yourself.</em>', 'والآن أدر واحدة <em>بنفسك.</em>');
  K('lv_p', 'This is the real car model, lit live on your screen. Drag it, change the colour, switch the lights on.', 'هذا مجسم السيارة الحقيقي، مضاء مباشرة على شاشتك. اسحبه وغيّر لونه وشغّل أضواءه.');
  K('un_100', '0 to 100', '0 إلى 100');
  K('un_top', 'Top km/h', 'السرعة كم/س');
  K('un_sample', 'sample price', 'سعر نموذجي');
  K('n_credits', 'Credits', 'المصادر والحقوق');
  K('f_aff', 'Demo site. Not affiliated with any car maker.', 'موقع تجريبي. غير تابع لأي شركة سيارات.');
  K('cr_e', 'Credits', 'المصادر والحقوق');
  K('cr_t', 'The artists <em>behind</em> the cars.', 'الفنانون <em>وراء</em> السيارات.');
  K('cr_p', 'Every 3D car on this site is the licensed work of the artist below, used under Creative Commons Attribution 4.0. We cleaned the files, made them smaller, removed number plates and changed paint and lighting.', 'كل سيارة ثلاثية الأبعاد هنا عمل مرخّص للفنان المذكور أدناه، بموجب رخصة المشاع الإبداعي نَسب المُصنَّف 4.0. قمنا بتنظيف الملفات وتصغيرها وإزالة أرقام اللوحات وتغيير الطلاء والإضاءة.');
  K('cr_by', '3D model by', 'المجسم من عمل');
  K('cr_src', 'Source', 'المصدر');
  K('cr_lic', 'Licence', 'الرخصة');
  K('cr_other', 'Everything else', 'كل ما عدا ذلك');
  K('cr_o1', 'Light maps: Studio Small 09 by Sergej Majboroda, Goegap Road by Greg Zaal and James Ray Cock, Rooftop Night by Greg Zaal. Poly Haven, public domain (CC0).', 'خرائط الإضاءة: Studio Small 09 من Sergej Majboroda، وGoegap Road من Greg Zaal وJames Ray Cock، وRooftop Night من Greg Zaal. موقع Poly Haven، ملكية عامة (CC0).');
  K('cr_o2', 'Film scenes and still pictures: rendered for this site from the models above. The gallery building, city and desert are our own drawings.', 'مشاهد الفيلم والصور: أُنتجت لهذا الموقع من المجسمات أعلاه. مبنى المعرض والمدينة والصحراء من رسمنا.');
  K('cr_o3', '3D engine: three.js (MIT). Fonts: Bodoni Moda, Outfit, El Messiri and Tajawal (SIL Open Font License).', 'محرك العرض: three.js (رخصة MIT). الخطوط: Bodoni Moda وOutfit وEl Messiri وTajawal (رخصة SIL المفتوحة).');
  K('cr_o4', 'Car names belong to their makers and are used only to say which car is shown. No maker has approved, sponsored or seen this demo.', 'أسماء السيارات ملك لشركاتها وتُستخدم فقط لتعريف السيارة المعروضة. لم توافق أي شركة على هذا العرض ولم ترعه.');
  K('t_cr', 'Credits', 'المصادر والحقوق');
  K('tbc', 'Not published', 'غير معلن');
  K('st_wait', 'Waiting list', 'قائمة انتظار');
  K('b_classic', 'Classic', 'كلاسيكية');
  K('eng_f6tt', '3.7 flat six, twin turbo', '6 أسطوانات مسطح سعة 3.7 توربو مزدوج');
  K('eng_f6t', '3.0 flat six, turbo', '6 أسطوانات مسطح سعة 3.0 توربو');
  K('eng_i6', '3.7 straight six', '6 أسطوانات متتالية سعة 3.7');
  K('eng_v8s', '5.4 V8 supercharged', 'V8 سعة 5.4 سوبرتشارج');
  K('eng_v8na', '4.2 V8', 'V8 سعة 4.2');
  K('eng_ev3', 'Three electric motors', 'ثلاثة محركات كهربائية');
  K('f_restored', 'Engine rebuilt by a marque specialist', 'محرك أعيد بناؤه لدى مختص');
  K('f_books', 'Original books and tools', 'الكتيبات والعدة الأصلية');
  K('f_wire', 'Wire wheels', 'عجلات سلكية');
  K('f_history', 'Full history file', 'ملف تاريخ كامل');
  K('f_storage', 'Climate controlled storage', 'تخزين مكيّف');
  K('f_doors', 'Doors that open upwards', 'أبواب تفتح للأعلى');
  K('c_story_classic', 'They stopped making them. They never stopped being looked at.', 'توقف إنتاجها، ولم يتوقف الناس عن النظر إليها.');
  K('c_story_p2', 'This {car} has not been delivered yet. The figures are targets announced by the maker. Join the list and we call you when a build slot opens.', 'لم تُسلَّم {car} بعد. الأرقام أهداف أعلنتها الشركة. انضم إلى القائمة ونتصل بك عند توفر موعد.');
  K('pn_amber', 'Amber orange', 'برتقالي كهرماني');
  K('a_ts', 'Scene', 'المشهد');
  K('en_studio', 'Studio', 'الاستوديو');
  K('en_desert', 'Desert road', 'طريق صحراوي');
  K('en_city', 'City at night', 'المدينة ليلاً');
  K('rn_own', 'As delivered', 'كما هي');
  K('a_load', 'Bringing the car in', 'نحضر السيارة');
  K('d_gcc_no', 'Import', 'وارد');

  // home sections
  K('c_e', 'In the gallery now', 'في المعرض الآن'); K('c_t', 'Six cars people <em>ask about</em> first.', 'ست سيارات يسأل عنها الجميع <em>أولاً</em>.'); K('c_all', 'All twelve cars', 'كل السيارات');
  K('s_e', 'Sound', 'الصوت'); K('s_t', 'Hear it <em>before</em> you see it.', 'اسمعها <em>قبل</em> أن تراها.');
  K('s_p', 'Pick an engine, then press and hold. The longer you hold, the higher it revs. Let go and it settles back to idle.', 'اختر محركاً ثم اضغط مع الاستمرار. كلما طال الضغط ارتفعت الدورات. اترك الزر فيعود إلى الهدوء.');
  K('s_note', 'Sound is made live in your browser. Turn your volume up a little.', 'الصوت يُولَّد مباشرة في متصفحك. ارفع الصوت قليلاً.');
  K('s_hold', 'Hold to rev', 'اضغط للتدوير'); K('s_nosound', 'Sound is not available in this browser', 'الصوت غير متاح في هذا المتصفح');
  K('st1', 'Cars in the gallery', 'سيارة في المعرض'); K('st2', 'Point inspection', 'نقطة فحص'); K('st3', 'Delivery inside Dubai', 'التوصيل داخل دبي'); K('st4', 'Concierge line', 'خط الكونسيرج');
  K('j_e', 'Concierge delivery', 'توصيل الكونسيرج'); K('j_t', 'From our floor to <em>your</em> door.', 'من صالتنا إلى <em>بابك</em>.'); K('j_more', 'How it works', 'كيف يعمل');
  K('j1_t', 'Reserve', 'احجز'); K('j1_p', 'Hold the car with a refundable deposit. It leaves the floor the same minute.', 'ثبّت السيارة بعربون قابل للاسترداد. تُسحب من العرض في الدقيقة نفسها.');
  K('j2_t', 'Inspect', 'افحص'); K('j2_p', '212 checks, paint depth readings and a full history file, sent to your phone.', '212 فحصاً، قياس سماكة الطلاء وملف تاريخ كامل يصلك على هاتفك.');
  K('j3_t', 'Prepare', 'جهّز'); K('j3_p', 'Registration, insurance, plates and protection film handled for you.', 'التسجيل والتأمين واللوحات وفيلم الحماية، كلها علينا.');
  K('j4_t', 'Arrive', 'استلم'); K('j4_p', 'An enclosed truck brings it to your door, any hour, any emirate.', 'شاحنة مغلقة توصلها إلى بابك، في أي ساعة وأي إمارة.');
  K('r_e', 'Clients', 'العملاء'); K('r_t', 'What a good handover <em>feels</em> like.', 'كيف يكون <em>شعور</em> التسليم الجيد.'); K('r_sample', 'Sample reviews for this demo', 'آراء نموذجية لهذا العرض'); K('r_tag', 'Sample', 'نموذج');
  K('r1', 'I chose the colour on my phone at midnight. The car was outside my villa before lunch.', 'اخترت اللون من هاتفي عند منتصف الليل. كانت السيارة أمام الفيلا قبل الغداء.'); K('r1w', 'Collector, Emirates Hills', 'جامع سيارات، تلال الإمارات');
  K('r2', 'No pressure, no games. They sent the inspection file before I even asked for it.', 'بلا ضغط وبلا مراوغة. أرسلوا ملف الفحص قبل أن أطلبه.'); K('r2w', 'First supercar, Dubai Marina', 'أول سيارة خارقة، دبي مارينا');
  K('r3', 'They valued my old GT in ten minutes and took care of every paper.', 'قيّموا سيارتي القديمة في عشر دقائق وتكفلوا بكل الأوراق.'); K('r3w', 'Trade-in client, Abu Dhabi', 'عميل استبدال، أبوظبي');
  K('t_e', 'Trade-in', 'استبدال'); K('t_t', 'Your car is worth <em>more</em> here.', 'سيارتك تساوي <em>أكثر</em> هنا.'); K('t_p', 'Get a price range in one minute. No calls unless you ask for one.', 'احصل على نطاق سعري في دقيقة. لا اتصالات إلا إذا طلبت.'); K('t_b1', 'Value my car', 'قيّم سيارتي');

  // footer
  K('f_about', 'A private gallery for supercars, grand tourers and the people who drive them properly.', 'معرض خاص للسيارات الخارقة والفاخرة ولمن يقودها كما يجب.');
  K('f_explore', 'Explore', 'استكشف'); K('f_gallery', 'The gallery', 'المعرض'); K('f_talk', 'Talk to us', 'تواصل معنا');
  K('f_addr1', 'Gallery 07, Orvane House', 'المعرض 07، دار أورفان'); K('f_addr2', 'Dubai, UAE (made-up address)', 'دبي، الإمارات (عنوان غير حقيقي)'); K('f_hours', 'Every day, 10:00 to 22:00', 'كل يوم، من 10:00 إلى 22:00');
  K('f_demo', 'Demo website. The dealer, prices, stock and reviews are invented. Nothing here is for sale.', 'موقع تجريبي. المعرض والأسعار والمخزون والآراء من الخيال. لا شيء هنا للبيع.');
  K('f_by', 'Demo built by IT Oasis Gulf', 'عرض تجريبي من IT Oasis Gulf');

  // cards, units, status
  K('u_hp', 'hp', 'حصان'); K('u_s', 's 0-100', 'ث 0-100'); K('u_km', 'km', 'كم');
  K('st_new', 'Just arrived', 'وصلت للتو'); K('st_res', 'Reserved', 'محجوزة'); K('st_show', 'In the gallery', 'في المعرض');
  K('b_coupe', 'Coupe', 'كوبيه'); K('b_convertible', 'Convertible', 'مكشوفة'); K('b_hypercar', 'Hypercar', 'هايبركار'); K('b_gt', 'Grand tourer', 'غراند تورر'); K('b_saloon', 'Saloon', 'سيدان'); K('b_suv', 'SUV', 'دفع رباعي');
  K('cmp_max', 'Two cars at a time. Untick one first.', 'سيارتان فقط في المرة. ألغِ واحدة أولاً.'); K('cmp_one', '{car} picked. Tick one more.', 'اخترت {car}. اختر سيارة أخرى.'); K('cmp_go', 'Compare now', 'قارن الآن');

  // inventory
  K('i_e', 'Twelve cars · updated today', 'اثنتا عشرة سيارة · محدّثة اليوم'); K('i_t', 'The <em>collection</em>.', '<em>المجموعة</em>.');
  K('i_p', 'Every car is inspected and priced. Filter, compare two, or open one and turn it around.', 'كل سيارة مفحوصة ومسعّرة. صفِّ، قارن بين اثنتين، أو افتح واحدة وأدرها.');
  K('fl_make', 'Marque', 'الماركة'); K('fl_body', 'Body', 'الهيكل'); K('fl_price', 'Price', 'السعر'); K('fl_year', 'Year', 'السنة'); K('fl_sort', 'Sort by', 'ترتيب'); K('fl_reset', 'Clear filters', 'مسح التصفية');
  K('p_u1', 'Under AED 1M', 'أقل من مليون درهم'); K('p_m12', 'AED 1M to 2M', 'من 1 إلى 2 مليون درهم'); K('p_m25', 'AED 2M to 5M', 'من 2 إلى 5 مليون درهم'); K('p_o5', 'Over AED 5M', 'أكثر من 5 مليون درهم');
  K('so_feat', 'Featured', 'المميزة'); K('so_low', 'Price, low to high', 'السعر من الأقل'); K('so_high', 'Price, high to low', 'السعر من الأعلى'); K('so_power', 'Most power', 'الأقوى'); K('so_new', 'Newest', 'الأحدث');
  K('i_count', '{n} cars', '{n} سيارة'); K('i_count1', '1 car', 'سيارة واحدة'); K('i_none', 'No car matches that.', 'لا توجد سيارة مطابقة.'); K('i_none_p', 'Try fewer filters, or ask the concierge to find it for you.', 'جرّب تصفية أقل، أو اطلب من الكونسيرج أن يجدها لك.');

  // car page
  K('c_none', 'We could not find that car.', 'لم نجد هذه السيارة.'); K('c_none_p', 'It may have been sold, or the link is wrong.', 'ربما بيعت أو أن الرابط غير صحيح.');
  K('c_photo', 'Show this picture', 'اعرض هذه الصورة'); K('c_drag', 'Drag to turn the car', 'اسحب لتدوير السيارة'); K('c_no3d', '3D view is not available on this device', 'العرض ثلاثي الأبعاد غير متاح على هذا الجهاز');
  K('un_s', 's', 'ث'); K('un_min', 'min', 'دقيقة');
  K('sp_hp', 'Horsepower', 'حصان'); K('sp_s', '0 to 100 km/h', '0 إلى 100 كم/س'); K('sp_top', 'Top speed km/h', 'السرعة القصوى كم/س'); K('sp_nm', 'Torque Nm', 'العزم ن.م');
  K('c_story_e', 'The car', 'السيارة');
  K('c_story_coupe', 'Built for the road you take the long way to find.', 'صُنعت للطريق الذي تسلكه عمداً من أطول مسار.'); K('c_story_convertible', 'Roof down, Jumeirah at dusk, nothing between you and the sound.', 'سقف مفتوح، جميرا عند الغروب، ولا شيء بينك وبين الصوت.');
  K('c_story_hypercar', 'One of very few. Most people will only ever see it once.', 'واحدة من عدد قليل جداً. معظم الناس لن يروها إلا مرة.'); K('c_story_gt', 'Dubai to Muscat before lunch, and you step out fresh.', 'من دبي إلى مسقط قبل الغداء، وتنزل منها مرتاحاً.');
  K('c_story_saloon', 'The back seat is the best seat. The front is not bad either.', 'المقعد الخلفي هو الأفضل. والأمامي ليس سيئاً أيضاً.'); K('c_story_suv', 'School run, dune run, valet line. It does all three without trying.', 'مشوار المدرسة، الكثبان، وصف الفاليه. تؤدي الثلاثة بلا عناء.');
  K('c_story_p', 'This {car} has covered {km} km with one owner. It comes with a full service file, a 212-point inspection and paint depth readings on every panel. See it at the gallery or have it brought to you.', 'قطعت هذه {car} مسافة {km} كم مع مالك واحد. تأتي مع ملف صيانة كامل وفحص من 212 نقطة وقياس سماكة الطلاء لكل لوح. شاهدها في المعرض أو نحضرها إليك.');
  K('c_det_e', 'Details', 'التفاصيل'); K('c_det_t', 'The facts, no small print.', 'الحقائق، بلا شروط خفية.');
  K('d_year', 'Year', 'السنة'); K('d_km', 'Mileage', 'المسافة'); K('d_eng', 'Engine', 'المحرك'); K('d_drive', 'Drive', 'الدفع'); K('d_body', 'Body', 'الهيكل'); K('d_seats', 'Seats', 'المقاعد'); K('d_col', 'Colour', 'اللون');
  K('d_spec', 'Specification', 'المواصفات'); K('d_gcc', 'GCC', 'خليجية'); K('d_war', 'Warranty', 'الضمان'); K('d_war_v', '24 months', '24 شهراً'); K('d_svc', 'Service', 'الصيانة'); K('d_svc_v', 'Full history', 'سجل كامل');
  K('eng_v8tt', '4.0 V8 twin turbo', 'V8 سعة 4.0 توربو مزدوج'); K('eng_v12h', '6.5 V12 hybrid', 'V12 سعة 6.5 هجين'); K('eng_v10tt', '5.2 V10 twin turbo', 'V10 سعة 5.2 توربو مزدوج'); K('eng_v12tt', '6.6 V12 twin turbo', 'V12 سعة 6.6 توربو مزدوج');
  K('eng_v10na', '5.2 V10', 'V10 سعة 5.2'); K('eng_v8h', '4.0 V8 hybrid', 'V8 سعة 4.0 هجين'); K('eng_ev4', 'Four electric motors', 'أربعة محركات كهربائية'); K('eng_v12na', '6.5 V12', 'V12 سعة 6.5');
  K('dr_rwd', 'Rear wheel drive', 'دفع خلفي'); K('dr_awd', 'All wheel drive', 'دفع كلي');
  K('c_feat_e', 'Equipment', 'التجهيزات'); K('c_feat_t', 'What is on this car.', 'ما تحمله هذه السيارة.');
  K('f_carbon', 'Carbon exterior pack', 'باقة كربون خارجية'); K('f_lift', 'Front axle lift', 'رفع المحور الأمامي'); K('f_ceramic', 'Carbon ceramic brakes', 'مكابح كربون سيراميك'); K('f_track', 'Track telemetry', 'قياسات الحلبة'); K('f_audio', 'Studio sound system', 'نظام صوت استوديو'); K('f_ppf', 'Full paint protection film', 'فيلم حماية كامل');
  K('f_roof', 'Removable glass roof', 'سقف زجاجي قابل للفك'); K('f_seats', 'Heated and cooled seats', 'مقاعد مدفأة ومبردة'); K('f_mono', 'Carbon monocoque', 'هيكل كربون أحادي'); K('f_aero', 'Active aerodynamics', 'ديناميكا هوائية نشطة'); K('f_one', 'Numbered build plate', 'لوحة تصنيع مرقمة'); K('f_tele', 'Remote diagnostics', 'تشخيص عن بعد');
  K('f_hide', 'Hand stitched leather', 'جلد مخيط يدوياً'); K('f_night', 'Night vision', 'رؤية ليلية'); K('f_soft', 'Soft close doors', 'أبواب بإغلاق هادئ'); K('f_rear', 'Rear lounge seats', 'مقاعد خلفية فاخرة'); K('f_stars', 'Starlight roof lining', 'سقف مرصع بالنجوم'); K('f_fridge', 'Rear cooler', 'مبرد خلفي');
  K('f_air', 'Air suspension', 'تعليق هوائي'); K('f_tow', 'Tow pack', 'باقة السحب'); K('f_cage', 'Half roll cage', 'قفص حماية نصفي'); K('f_range', '1,000 km range (target)', 'مدى 1000 كم (مستهدف)'); K('f_fast', '10 to 80 percent in 18 minutes', 'من 10 إلى 80 بالمئة في 18 دقيقة'); K('f_sand', 'Desert drive mode', 'وضع القيادة الصحراوية');
  K('c_snd_t', 'Start it from here.', 'شغّلها من هنا.'); K('c_snd_b', 'Tap to hear the engine', 'اضغط لسماع المحرك');
  K('fi_e', 'Finance', 'التمويل'); K('fi_t', 'What it costs each month.', 'كم تكلف كل شهر.'); K('fi_down', 'Down payment', 'الدفعة الأولى'); K('fi_term', 'Term', 'المدة'); K('fi_months', '{n} months', '{n} شهراً');
  K('fi_loan', 'Amount financed', 'مبلغ التمويل'); K('fi_rate', 'Rate (example)', 'النسبة (مثال)'); K('fi_int', 'Total interest', 'إجمالي الفائدة'); K('fi_month', 'Monthly payment', 'القسط الشهري'); K('fi_ask', 'Ask for this plan', 'اطلب هذه الخطة');
  K('fi_note', 'Example only, not an offer. A bank sets the real rate. UAE rules ask for at least 20 percent down.', 'مثال فقط وليس عرضاً. البنك يحدد النسبة الفعلية. الأنظمة في الإمارات تطلب 20 بالمئة دفعة أولى على الأقل.');
  K('fi_sub', 'A finance specialist would call you back with real bank offers.', 'سيتصل بك مختص تمويل بعروض حقيقية من البنوك.'); K('fi_msg', 'Finance for {car}: {down} percent down, {term} months.', 'تمويل {car}: دفعة أولى {down} بالمئة، {term} شهراً.');
  K('c_from', 'or from', 'أو ابتداءً من'); K('c_pm', 'a month', 'شهرياً');
  K('c_reserve', 'Reserve with deposit', 'احجز بعربون'); K('c_wait', 'Join the waiting list', 'انضم لقائمة الانتظار'); K('c_view', 'Book a private viewing', 'احجز معاينة خاصة');
  K('c_reserve_s', 'Reserve', 'احجز'); K('c_wait_s', 'Wait list', 'الانتظار'); K('c_view_s', 'Viewing', 'معاينة'); K('c_3d', 'Open in 3D atelier', 'افتح في الأتيليه 3D');
  K('c_more_e', 'Keep looking', 'واصل البحث'); K('c_more_t', 'You may <em>also</em> like.', 'قد يعجبك <em>أيضاً</em>.');
  K('pn_ember', 'Ember red', 'أحمر جمري'); K('pn_obsidian', 'Obsidian black', 'أسود أوبسيديان'); K('pn_pearl', 'Pearl white', 'أبيض لؤلؤي'); K('pn_liquid', 'Liquid silver', 'فضي سائل'); K('pn_gulf', 'Gulf blue', 'أزرق الخليج');
  K('pn_racing', 'Racing green', 'أخضر السباق'); K('pn_dune', 'Dune gold', 'ذهبي الكثبان'); K('pn_saffron', 'Saffron yellow', 'أصفر الزعفران'); K('pn_amethyst', 'Amethyst', 'أرجواني'); K('pn_storm', 'Storm satin', 'رمادي العاصفة مطفي');

  // forms
  K('demo_note', 'Demo site: please use made-up details. Nothing you type is sent or saved.', 'موقع تجريبي: الرجاء استخدام بيانات غير حقيقية. لا يُرسل ولا يُحفظ أي شيء تكتبه.');
  K('fm_name', 'Full name', 'الاسم الكامل'); K('fm_name_ph', 'A made-up name is fine', 'اسم غير حقيقي يكفي'); K('fm_phone', 'Mobile', 'الجوال'); K('fm_email', 'Email (optional)', 'البريد (اختياري)'); K('fm_msg', 'Message', 'الرسالة'); K('fm_msg_ph', 'Anything we should know', 'أي شيء تود إخبارنا به');
  K('er_name', 'Please type a name, at least two letters.', 'اكتب اسماً من حرفين على الأقل.'); K('er_phone', 'That does not look like a phone number. Use 8 to 15 digits.', 'هذا لا يبدو رقم هاتف. استخدم من 8 إلى 15 رقماً.'); K('er_email', 'That email looks wrong. Leave it empty if you prefer.', 'البريد يبدو غير صحيح. اتركه فارغاً إن شئت.');
  K('er_car', 'Tell us the make and model.', 'اكتب الماركة والموديل.'); K('er_km', 'Type the mileage in numbers only.', 'اكتب المسافة بالأرقام فقط.');
  K('dn_eyebrow', 'Done', 'تم'); K('dn_note', 'This is a demo: nothing was sent, saved or charged. On a live site this lands in your sales team\'s inbox and on WhatsApp.', 'هذا عرض تجريبي: لم يُرسل أو يُحفظ أو يُخصم أي شيء. في الموقع الحقيقي يصل الطلب إلى فريق المبيعات وعلى واتساب.'); K('dn_close', 'Close', 'إغلاق');
  K('rs_eyebrow', 'Reserve with deposit', 'احجز بعربون'); K('rs_sub', 'Hold this car while you decide. Fully refundable.', 'ثبّت هذه السيارة ريثما تقرر. قابل للاسترداد بالكامل.'); K('rs_choose', 'Choose a deposit', 'اختر العربون');
  K('rs_h24', 'Holds 24 hours', 'حجز 24 ساعة'); K('rs_h72', 'Holds 72 hours', 'حجز 72 ساعة'); K('rs_h7', 'Holds 7 days', 'حجز 7 أيام'); K('rs_refund', 'Change your mind inside the hold and the full deposit comes back.', 'إذا غيّرت رأيك خلال مدة الحجز يعود العربون كاملاً.');
  K('rs_dep', 'Deposit', 'العربون'); K('rs_bal', 'Balance on handover', 'المتبقي عند التسليم'); K('rs_nopay', 'Demo: no card is asked for and no payment is taken.', 'تجريبي: لا نطلب بطاقة ولا يُخصم أي مبلغ.'); K('rs_cta', 'Confirm reservation', 'أكّد الحجز');
  K('rs_done_t', 'It is yours to lose.', 'أصبحت بانتظارك.'); K('rs_done_p', 'The {car} is off the floor. A concierge would call you within ten minutes.', 'تم سحب {car} من العرض. سيتصل بك الكونسيرج خلال عشر دقائق.');
  K('vw_eyebrow', 'Private viewing', 'معاينة خاصة'); K('vw_title', 'Book a private viewing', 'احجز معاينة خاصة'); K('vw_sub', 'The gallery closes for you, or we bring the car to your door.', 'نغلق المعرض لك، أو نحضر السيارة إلى بابك.');
  K('vw_where', 'Where', 'المكان'); K('vw_gallery', 'At the gallery', 'في المعرض'); K('vw_gallery_s', 'Closed room, coffee ready', 'قاعة خاصة وقهوة جاهزة'); K('vw_home', 'At my address', 'في عنواني'); K('vw_home_s', 'Enclosed truck, 90 minutes', 'شاحنة مغلقة خلال 90 دقيقة');
  K('vw_day', 'Day', 'اليوم'); K('vw_time', 'Time', 'الوقت'); K('vw_when', 'When', 'الموعد'); K('vw_cta', 'Book the viewing', 'احجز المعاينة');
  K('vw_done_t', 'We will be ready.', 'سنكون جاهزين.'); K('vw_done_p', 'A concierge would confirm on WhatsApp and send the location pin.', 'سيؤكد الكونسيرج عبر واتساب ويرسل الموقع.');
  K('eq_eyebrow', 'Enquiry', 'استفسار'); K('eq_title', 'Ask the concierge', 'اسأل الكونسيرج'); K('eq_sub', 'One person answers, start to finish.', 'شخص واحد يتابع معك من البداية للنهاية.'); K('eq_cta', 'Send', 'إرسال');
  K('eq_done_t', 'Message received.', 'وصلت رسالتك.'); K('eq_done_p', 'A concierge would reply within the hour.', 'سيرد عليك الكونسيرج خلال ساعة.');
  K('wa_title', 'Chat on WhatsApp', 'تحدث عبر واتساب'); K('wa_sub', 'On a live site this opens WhatsApp with the message ready to send:', 'في الموقع الحقيقي يفتح واتساب والرسالة جاهزة للإرسال:');
  K('wa_car', 'Hello Orvane, I am interested in the {car}. Is it still available?', 'مرحباً أورفان، أنا مهتم بسيارة {car}. هل ما زالت متوفرة؟'); K('wa_gen', 'Hello Orvane, I would like to speak to the concierge.', 'مرحباً أورفان، أود التحدث مع الكونسيرج.');
  K('wa_note', 'Demo: {n} is a placeholder number, so no chat is opened.', 'تجريبي: الرقم {n} غير حقيقي، لذلك لا تُفتح محادثة.');

  // atelier
  K('a_e', '3D atelier', 'الأتيليه 3D'); K('a_hint', 'Drag to turn · pinch to zoom', 'اسحب للتدوير · قرّب بإصبعين'); K('a_lights', 'Lights', 'الأضواء'); K('a_sound', 'Start engine', 'تشغيل المحرك'); K('a_blue', 'X-ray view', 'رؤية بالأشعة'); K('a_view', 'Next view', 'الزاوية التالية'); K('a_spec', 'Spec sheet', 'المواصفات');
  K('a_tm', 'Model', 'الموديل'); K('a_tp', 'Paint', 'الطلاء'); K('a_tw', 'Wheels', 'العجلات'); K('a_tf', 'Finish', 'اللمسات'); K('a_total', 'Your build', 'تصميمك'); K('a_incl', 'Included', 'مشمول'); K('a_send', 'Send my build', 'أرسل تصميمي'); K('a_open', 'Open the car page', 'افتح صفحة السيارة');
  K('a_send_sub', 'We would price this exact build and hold a slot for you.', 'سنسعّر هذا التصميم تحديداً ونحجز لك موعداً.'); K('a_msg', 'My build: {car}, {paint}, rims: {rim}.', 'تصميمي: {car}، {paint}، الجنوط: {rim}.');
  K('wn_blade', 'Twin blade', 'شفرة مزدوجة'); K('wn_multi', 'Twelve spoke', 'اثنا عشر شعاعاً'); K('wn_turbine', 'Turbine', 'توربين'); K('wn_mono', 'Aero disc', 'قرص هوائي');
  K('rn', 'Rim finish', 'لون الجنط'); K('rn_silver', 'Polished silver', 'فضي مصقول'); K('rn_shadow', 'Shadow black', 'أسود داكن'); K('rn_bronze', 'Satin bronze', 'برونزي مطفي');
  K('cn', 'Calipers', 'المكابح'); K('cn_ember', 'Ember', 'جمري'); K('cn_yellow', 'Yellow', 'أصفر'); K('cn_black', 'Black', 'أسود'); K('cn_blue', 'Blue', 'أزرق');
  K('hs1', 'Headlights', 'المصابيح الأمامية'); K('hs1p', 'Tap the light button and watch them wake up.', 'اضغط زر الأضواء وشاهدها تستيقظ.');
  K('hs2', 'Wheels and brakes', 'العجلات والمكابح'); K('hs2p', 'Measured, balanced and checked for kerb marks before the car goes on the floor.', 'تُقاس وتُوازن وتُفحص من الخدوش قبل عرض السيارة.');
  K('hs3', 'Tail', 'المؤخرة'); K('hs3p', 'The view most people will get.', 'المنظر الذي سيراه معظم الناس.');

  // compare
  K('cp_e', 'Compare', 'قارن'); K('cp_t', 'Two cars, <em>one</em> answer.', 'سيارتان، وجواب <em>واحد</em>.'); K('cp_p', 'Pick any two. The stronger number on each line lights up.', 'اختر أي سيارتين. الرقم الأفضل في كل سطر يضيء.');
  K('cp_change', 'Change car', 'غيّر السيارة'); K('cp_ve', 'The short answer', 'الخلاصة'); K('cp_tie', 'It is a tie. Drive both.', 'تعادل. جرّب الاثنتين.'); K('cp_win', '{car} wins {n} of {m}.', '{car} تتفوق في {n} من {m}.');
  K('cp_vp', 'Quicker to 100: {fast}. Easier on the wallet: {cheap}. Numbers only tell half of it, so come and sit in both.', 'الأسرع إلى 100: {fast}. الأخف على المحفظة: {cheap}. الأرقام نصف الحكاية، فتعال واجلس في الاثنتين.'); K('cp_both', 'See both in one visit', 'شاهد الاثنتين في زيارة واحدة');

  // trade-in
  K('ti_e', 'Trade-in', 'استبدال'); K('ti_t', 'What is your car <em>worth</em>?', 'كم <em>تساوي</em> سيارتك؟'); K('ti_p', 'Answer six quick questions and see a price range straight away.', 'أجب عن ستة أسئلة سريعة وشاهد النطاق السعري فوراً.');
  K('ti_b1', 'A range in one minute', 'نطاق سعري في دقيقة'); K('ti_b1p', 'No waiting for a call back just to hear a number.', 'لا انتظار لاتصال فقط لتسمع رقماً.');
  K('ti_b2', 'We settle your bank loan', 'نسدد قرض البنك عنك'); K('ti_b2p', 'Still financed? We clear it and handle the transfer.', 'ما زالت ممولة؟ نسدد القرض ونتولى نقل الملكية.');
  K('ti_b3', 'Paid the same day', 'الدفع في اليوم نفسه'); K('ti_b3p', 'Or use the value against any car in the gallery.', 'أو استخدم القيمة مقابل أي سيارة في المعرض.');
  K('ti_s1', 'Step 1 of 2 · your car', 'الخطوة 1 من 2 · سيارتك'); K('ti_s2', 'Step 2 of 2 · your estimate', 'الخطوة 2 من 2 · التقدير');
  K('ti_car', 'Make and model', 'الماركة والموديل'); K('ti_car_ph', 'For example: sports coupe V8', 'مثال: كوبيه رياضية V8'); K('ti_km', 'Mileage (km)', 'المسافة (كم)');
  K('ti_band', 'Price when new', 'السعر وهي جديدة'); K('ti_ba', 'Under 300k', 'أقل من 300 ألف'); K('ti_bb', '300k to 600k', '300 إلى 600 ألف'); K('ti_bc', '600k to 1M', '600 ألف إلى مليون'); K('ti_bd', 'Over 1M', 'أكثر من مليون');
  K('ti_cond', 'Condition', 'الحالة'); K('ti_ex', 'Excellent', 'ممتازة'); K('ti_ex_s', 'Like new', 'كالجديدة'); K('ti_good', 'Good', 'جيدة'); K('ti_good_s', 'Light marks', 'علامات خفيفة'); K('ti_fair', 'Fair', 'مقبولة'); K('ti_fair_s', 'Needs work', 'تحتاج إصلاحاً');
  K('ti_gcc', 'GCC specification?', 'مواصفات خليجية؟'); K('ti_see', 'See my estimate', 'أظهر التقدير'); K('ti_low', 'Lower', 'أقل'); K('ti_high', 'Higher', 'أعلى');
  K('ti_est_note', 'A quick guide from demo maths, not an offer. The real figure comes after a 20 minute inspection.', 'تقدير سريع بحسابات تجريبية وليس عرضاً. الرقم الفعلي بعد فحص مدته 20 دقيقة.');
  K('ti_want', 'Car you want instead', 'السيارة التي تريدها'); K('ti_want_none', 'Not sure yet', 'لم أقرر بعد'); K('ti_send', 'Book my inspection', 'احجز الفحص'); K('ti_range', 'Estimate', 'التقدير');
  K('ti_done_t', 'Inspection requested.', 'تم طلب الفحص.'); K('ti_done_p', 'An appraiser would come to you, or you drive in. Twenty minutes either way.', 'يأتيك المقيّم أو تحضر إلينا. عشرون دقيقة في الحالتين.'); K('ti_again', 'Value another car', 'قيّم سيارة أخرى');

  // concierge
  K('co_e', 'Concierge', 'الكونسيرج'); K('co_t', 'We bring the car. <em>You</em> bring the road.', 'نحن نحضر السيارة. و<em>أنت</em> تختار الطريق.');
  K('co_p', 'One person looks after you from the first message to the first service. Delivery inside Dubai takes about 90 minutes.', 'شخص واحد يهتم بك من أول رسالة إلى أول صيانة. التوصيل داخل دبي يستغرق نحو 90 دقيقة.');
  K('co_ask', 'Ask the concierge', 'اسأل الكونسيرج'); K('co_ask_sub', 'Delivery, sourcing, storage, anything.', 'توصيل، بحث عن سيارة، تخزين، أي شيء.'); K('co_map', 'Drawing of a delivery route from the gallery to a home', 'رسم لمسار التوصيل من المعرض إلى المنزل');
  K('co_m1', 'Orvane gallery', 'معرض أورفان'); K('co_m2', 'Your door', 'بابك'); K('co_s3', 'Emirates covered', 'إمارات نغطيها');
  K('co_se', 'What we take off your hands', 'ما نتولاه عنك'); K('co_st', 'Six things you never <em>queue</em> for.', 'ستة أمور لن <em>تنتظر</em> من أجلها.');
  K('sv1', 'Enclosed delivery', 'توصيل مغلق'); K('sv1p', 'Covered truck, soft straps, a driver who sends photos on the way.', 'شاحنة مغطاة وأحزمة ناعمة وسائق يرسل الصور في الطريق.');
  K('sv2', '212-point inspection', 'فحص من 212 نقطة'); K('sv2p', 'Paint depth, engine health, service file. Sent to you as one report.', 'سماكة الطلاء وصحة المحرك وملف الصيانة في تقرير واحد.');
  K('sv3', 'Papers handled', 'الأوراق علينا'); K('sv3p', 'Registration, insurance, plates and export papers done for you.', 'التسجيل والتأمين واللوحات وأوراق التصدير ننجزها عنك.');
  K('sv4', 'Storage and care', 'تخزين وعناية'); K('sv4p', 'Climate controlled, battery kept charged, washed before every drive.', 'تخزين مكيّف وبطارية مشحونة وغسيل قبل كل مشوار.');
  K('sv5', 'Protection studio', 'استوديو الحماية'); K('sv5p', 'Paint protection film and ceramic coating before the first kilometre.', 'فيلم حماية الطلاء وطبقة سيراميك قبل أول كيلومتر.');
  K('sv6', 'Find me a car', 'ابحث لي عن سيارة'); K('sv6p', 'Not in the gallery? Tell us the spec and we search worldwide.', 'ليست في المعرض؟ أخبرنا بالمواصفات ونبحث حول العالم.');
  K('co_ve', 'Visit', 'الزيارة'); K('co_vt', 'Come and <em>sit</em> in one.', 'تعال و<em>اجلس</em> في واحدة.'); K('co_city', 'City', 'المدينة'); K('co_hours', 'Open', 'ساعات العمل'); K('co_phone', 'Phone', 'الهاتف');
  K('co_fake', 'Demo: the address and phone number are placeholders, not a real business.', 'تجريبي: العنوان ورقم الهاتف غير حقيقيين وليسا لنشاط تجاري فعلي.'); K('co_fe', 'Questions', 'أسئلة');
  K('fq1', 'Can I see a car outside opening hours?', 'هل يمكنني رؤية سيارة خارج ساعات العمل؟'); K('fq1a', 'Yes. Book a private viewing and pick any time up to 21:30, or ask the concierge for later.', 'نعم. احجز معاينة خاصة واختر أي وقت حتى 21:30، أو اطلب وقتاً أبعد من الكونسيرج.');
  K('fq2', 'Is the deposit refundable?', 'هل العربون قابل للاسترداد؟'); K('fq2a', 'Fully, inside the hold period you choose: 24 hours, 72 hours or 7 days.', 'بالكامل، خلال مدة الحجز التي تختارها: 24 ساعة أو 72 ساعة أو 7 أيام.');
  K('fq3', 'Do you deliver outside Dubai?', 'هل توصلون خارج دبي؟'); K('fq3a', 'All seven emirates by enclosed truck, and export worldwide by air or sea.', 'إلى الإمارات السبع بشاحنة مغلقة، والتصدير عالمياً جواً أو بحراً.');
  K('fq4', 'Can you arrange finance?', 'هل ترتبون التمويل؟'); K('fq4a', 'Yes, through UAE banks. Use the calculator on any car page for an example.', 'نعم، عبر بنوك الإمارات. استخدم الحاسبة في صفحة أي سيارة لترى مثالاً.');
  K('fq5', 'Will you take my car in part exchange?', 'هل تقبلون سيارتي كاستبدال؟'); K('fq5a', 'Yes. Start with the trade-in page for a price range in one minute.', 'نعم. ابدأ من صفحة الاستبدال لتحصل على نطاق سعري في دقيقة.');
})();
