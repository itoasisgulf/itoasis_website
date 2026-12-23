// Demo data. Company, buildings, units and prices are fictional. Area names are real Dubai districts.
window.AREAS = [
  {id:'marina', en:'Dubai Marina', ar:'دبي مارينا', lng:55.1395, lat:25.0790, img:'u8.jpg',
   den:'Waterfront towers, the marina walk and beach in minutes. Popular with young professionals.', dar:'أبراج على الواجهة المائية وممشى المارينا والشاطئ على بعد دقائق. مفضلة لدى المهنيين الشباب.', yield:'6.8%', from:1250000},
  {id:'downtown', en:'Downtown Dubai', ar:'وسط مدينة دبي', lng:55.2790, lat:25.1925, img:'u1.jpg',
   den:'The city centre. Skyline views, boulevard cafes and the biggest malls next door.', dar:'قلب المدينة. إطلالات على الأفق ومقاهي البوليفارد وأكبر المراكز التجارية بجوارك.', yield:'5.9%', from:1900000},
  {id:'businessbay', en:'Business Bay', ar:'الخليج التجاري', lng:55.2655, lat:25.1855, img:'u20.jpg',
   den:'Canal side living close to offices. Strong rental demand all year.', dar:'سكن على ضفاف القناة بالقرب من المكاتب. طلب قوي على الإيجار طوال العام.', yield:'7.1%', from:1100000},
  {id:'hills', en:'Dubai Hills Estate', ar:'دبي هيلز استيت', lng:55.2470, lat:25.1080, img:'u14.jpg',
   den:'Green master community with a golf course, parks and family villas.', dar:'مجتمع أخضر متكامل مع ملعب غولف وحدائق وفلل عائلية.', yield:'5.2%', from:2400000},
  {id:'palm', en:'Palm Jumeirah', ar:'نخلة جميرا', lng:55.1360, lat:25.1180, img:'u10.jpg',
   den:'Island living with private beaches and resort style villas.', dar:'حياة الجزيرة مع شواطئ خاصة وفلل بطابع المنتجعات.', yield:'4.9%', from:3200000},
  {id:'jvc', en:'Jumeirah Village Circle', ar:'قرية جميرا الدائرية', lng:55.2095, lat:25.0590, img:'u15.jpg',
   den:'Best value for first time buyers. Quiet streets, parks and new launches.', dar:'أفضل قيمة للمشترين لأول مرة. شوارع هادئة وحدائق ومشاريع جديدة.', yield:'7.6%', from:780000}
];

window.LISTINGS = [
  {id:'SR-1042', area:'marina', type:'apartment', beds:2, baths:3, sqft:1340, price:2650000, status:'ready',
   en:'Aurelia Tower, 2 bed with marina view', ar:'برج أوريليا، غرفتان بإطلالة على المارينا', bld:'Aurelia Tower', bldAr:'برج أوريليا', floor:23, floors:48, unit:'2304',
   imgs:['u4.jpg','u19.jpg','u16.jpg'], lng:55.1402, lat:25.0784, h:190, featured:true},
  {id:'SR-1057', area:'downtown', type:'apartment', beds:1, baths:2, sqft:860, price:1950000, status:'ready',
   en:'Lune Residences, 1 bed with skyline view', ar:'مساكن لون، غرفة بإطلالة على الأفق', bld:'Lune Residences', bldAr:'مساكن لون', floor:31, floors:56, unit:'3112',
   imgs:['u5.jpg','u6.jpg','u7.jpg'], lng:55.2802, lat:25.1918, h:220, featured:true},
  {id:'SR-1063', area:'businessbay', type:'apartment', beds:3, baths:4, sqft:1980, price:3400000, status:'offplan', handover:'Q4 2028',
   en:'Sable Heights, 3 bed canal front (off-plan)', ar:'سيبل هايتس، 3 غرف على القناة (على الخارطة)', bld:'Sable Heights', bldAr:'سيبل هايتس', floor:18, floors:40, unit:'1806',
   imgs:['u18.jpg','u4.jpg','u19.jpg'], lng:55.2668, lat:25.1849, h:160, featured:true, plan:'60/40'},
  {id:'SR-1071', area:'hills', type:'villa', beds:4, baths:5, sqft:3900, price:6900000, status:'ready',
   en:'Verde Park, 4 bed villa on the park', ar:'فيردي بارك، فيلا 4 غرف على الحديقة', bld:'Verde Park Villas', bldAr:'فلل فيردي بارك', floor:1, floors:2, unit:'V-14',
   imgs:['u14.jpg','u2.jpg','u7.jpg'], lng:55.2475, lat:25.1072, h:9},
  {id:'SR-1078', area:'palm', type:'villa', beds:5, baths:6, sqft:6200, price:18500000, status:'ready',
   en:'Coral Key, 5 bed beach villa', ar:'كورال كي، فيلا شاطئية 5 غرف', bld:'Coral Key Villas', bldAr:'فلل كورال كي', floor:1, floors:2, unit:'CK-3',
   imgs:['u10.jpg','u9.jpg','u16.jpg'], lng:55.1352, lat:25.1191, h:10, featured:true},
  {id:'SR-1084', area:'jvc', type:'apartment', beds:0, baths:1, sqft:430, price:690000, status:'offplan', handover:'Q2 2028',
   en:'Oak Crescent, studio (off-plan)', ar:'أوك كريسنت، استوديو (على الخارطة)', bld:'Oak Crescent', bldAr:'أوك كريسنت', floor:7, floors:14, unit:'0712',
   imgs:['u6.jpg','u5.jpg','u18.jpg'], lng:55.2101, lat:25.0596, h:50, plan:'70/30'},
  {id:'SR-1090', area:'jvc', type:'townhouse', beds:3, baths:4, sqft:2100, price:2350000, status:'ready',
   en:'Oak Crescent Mews, 3 bed townhouse', ar:'أوك كريسنت ميوز، تاون هاوس 3 غرف', bld:'Oak Crescent Mews', bldAr:'أوك كريسنت ميوز', floor:1, floors:3, unit:'M-08',
   imgs:['u17.jpg','u3.jpg','u19.jpg'], lng:55.2080, lat:25.0602, h:11},
  {id:'SR-1096', area:'marina', type:'penthouse', beds:4, baths:5, sqft:4800, price:14200000, status:'ready',
   en:'Aurelia Tower, 4 bed penthouse', ar:'برج أوريليا، بنتهاوس 4 غرف', bld:'Aurelia Tower', bldAr:'برج أوريليا', floor:47, floors:48, unit:'PH-1',
   imgs:['u16.jpg','u4.jpg','u7.jpg'], lng:55.1402, lat:25.0784, h:190},
  {id:'SR-1103', area:'downtown', type:'apartment', beds:2, baths:2, sqft:1210, price:2980000, status:'offplan', handover:'Q1 2029',
   en:'Lune Two, 2 bed (off-plan)', ar:'لون 2، غرفتان (على الخارطة)', bld:'Lune Two', bldAr:'لون 2', floor:26, floors:60, unit:'2608',
   imgs:['u19.jpg','u5.jpg','u6.jpg'], lng:55.2815, lat:25.1930, h:235, plan:'50/50'},
  {id:'SR-1110', area:'businessbay', type:'apartment', beds:1, baths:1, sqft:720, price:1180000, status:'ready',
   en:'Sable Heights, 1 bed canal view', ar:'سيبل هايتس، غرفة بإطلالة على القناة', bld:'Sable Heights', bldAr:'سيبل هايتس', floor:12, floors:40, unit:'1203',
   imgs:['u7.jpg','u18.jpg','u4.jpg'], lng:55.2668, lat:25.1849, h:160},
  {id:'SR-1117', area:'hills', type:'apartment', beds:2, baths:2, sqft:1150, price:2150000, status:'offplan', handover:'Q3 2027',
   en:'Verde Point, 2 bed park view (off-plan)', ar:'فيردي بوينت، غرفتان بإطلالة على الحديقة (على الخارطة)', bld:'Verde Point', bldAr:'فيردي بوينت', floor:9, floors:22, unit:'0905',
   imgs:['u5.jpg','u16.jpg','u14.jpg'], lng:55.2440, lat:25.1101, h:80, plan:'60/40'},
  {id:'SR-1124', area:'palm', type:'apartment', beds:3, baths:4, sqft:2300, price:7400000, status:'ready',
   en:'Coral Key Residences, 3 bed sea view', ar:'مساكن كورال كي، 3 غرف بإطلالة بحرية', bld:'Coral Key Residences', bldAr:'مساكن كورال كي', floor:11, floors:16, unit:'1101',
   imgs:['u9.jpg','u4.jpg','u19.jpg'], lng:55.1385, lat:25.1150, h:58}
];

window.TYPES = {apartment:['Apartment','شقة'], villa:['Villa','فيلا'], townhouse:['Townhouse','تاون هاوس'], penthouse:['Penthouse','بنتهاوس']};

// Trust data (all fictional): listing checks, agents and their ratings.
window.AGENTS = [
  {id:'ag1', en:'Layla Haddad', ar:'ليلى حداد', ini:'LH', role:['Senior consultant, Marina and Palm','مستشارة أولى، المارينا والنخلة'], rating:4.9, reviews:128, reply:6, deals:64, langs:['English','Arabic','French'], super:1, areas:['marina','palm']},
  {id:'ag2', en:'Omar Siddiqui', ar:'عمر صديقي', ini:'OS', role:['Consultant, Downtown and Business Bay','مستشار، وسط المدينة والخليج التجاري'], rating:4.8, reviews:93, reply:9, deals:41, langs:['English','Arabic','Urdu','Hindi'], super:1, areas:['downtown','businessbay']},
  {id:'ag3', en:'Anna Petrova', ar:'آنا بيتروفا', ini:'AP', role:['Villa specialist, Dubai Hills','متخصصة فلل، دبي هيلز'], rating:4.7, reviews:57, reply:12, deals:29, langs:['English','Russian'], super:0, areas:['hills']},
  {id:'ag4', en:'Karim Mansour', ar:'كريم منصور', ini:'KM', role:['Off-plan and JVC consultant','مستشار مشاريع على الخارطة وقرية جميرا'], rating:4.8, reviews:71, reply:8, deals:38, langs:['English','Arabic'], super:0, areas:['jvc']}
];
window.agentFor = p => AGENTS.find(a => a.areas.includes(p.area)) || AGENTS[0];
LISTINGS.forEach((p, i) => {
  // checked by the team against the title deed / permit; one listing still waiting for its check
  p.verified = p.id !== 'SR-1117';
  p.vdays = 2 + (i * 5) % 19; // days since the check
  p.permit = '71' + String(10000000 + (i * 7919331 + 4471) % 89999999); // demo permit number, not real
});
