/* Homepage content and order. This mirrors templates/index.json in the Shopify theme:
   every entry becomes a section file, every setting a field in the Theme Customizer.
   Move a name in "order" to move the section; change a setting to change the page. */
const TEMPLATE_INDEX={
order:["hero","marquee","collections","best_sellers","showcase","highlights","needs","why","offers","reviews","story","journal"],
sections:{
 hero:{type:"hero-cinematic",settings:{autoplay_seconds:8},blocks:[
  {product:"axe-oil",heading:"A handy medicine for the home",text:"Axe Brand Universal Oil. Over 90 years of gentle relief from colds, headaches and muscular aches.",tab:"Universal Oil",button:"Shop now",light:"#15925a",dark:"#04301f",floor:"#0b5c3b",layers:["axe-box","axe-bottle"]},
  {product:"axe-brand-red-flower-oil",heading:"Soothing warmth for muscular pain",text:"Axe Brand Red Flower Oil. Made for sore muscles and joints, backaches and knee pain.",tab:"Red Flower Oil",button:"Shop now",light:"#d8452b",dark:"#5a0d09",floor:"#8d1f14"},
  {product:"gold-medal-oil",heading:"Pain relief with a refreshing aroma",text:"Gold Medal Oil. For rheumatic pains, blocked noses and stomach-aches, a drop or two at a time.",tab:"Gold Medal Oil",button:"Shop now",light:"#b98a1a",dark:"#4a3206",floor:"#7a570c"}]},
 marquee:{type:"brand-marquee",settings:{},blocks:["Axe Brand","Siddhalepa","Gold Medal","Poy Sian","Ammeltz","Radian","Pearl","Bioqur"]},
 collections:{type:"collection-mosaic",settings:{heading:"One cabinet, every corner covered",link_label:"Shop all",link:"#/shop"},blocks:[
  {title:"Axe Brand",text:"The originals from Leung Kai Fook, Singapore.",link:"#/shop/axe",image:"c-axe1",bg:"#1c3a8c",height:"64%"},
  {title:"Medicated oils",link:"#/shop/oils",image:"c-red1",bg:"#b8301c",height:"62%"},
  {title:"Balms & inhalers",link:"#/shop/balms",image:"c-sid1",bg:"#f6c945",ink:"#0d1f18",height:"54%"},
  {title:"Beauty & skincare",text:"Serums and hair care from Bioqur.",link:"#/shop/beauty",image:"lum1",bg:"#e1e1e3",ink:"#0d1f18",photo:true}]},
 best_sellers:{type:"product-carousel",settings:{heading:"Best sellers",limit:10}},
 showcase:{type:"product-story",settings:{product:"axe-oil",layers:["axe-box","axe-bottle"]},blocks:[
  {heading:"Over 90 years in the medicine cabinet",text:"Renowned worldwide, Axe Brand Universal Oil is a pure, pleasantly scented oil made by Leung Kai Fook in Singapore.",bg:"#d5ecdd"},
  {kind:"ingredients",heading:"Four ingredients, one small bottle",text:"Named here just as they are on the label.",bg:"#c3dcf3",items:[["ing1","Nilgiri ka tel","Eucalyptus oil"],["ing2","Pudina ka phool","Menthol"],["ing3","Karpoor tel","Camphor oil"],["ing4","Gandhapura tel","Wintergreen oil"]]},
  {kind:"drop",heading:"Just a few drops",text:"Massage gently into the affected area. For a blocked nose, put 2–3 drops on a handkerchief and inhale deeply.",bg:"#f4dfd3"},
  {kind:"buy",heading:"Now pick your bottle",text:"From a pocket-sized 3 ml to the 56 ml family bottle.",bg:"#e4f2ea"}]},
 highlights:{type:"highlight-numbers",settings:{heading:"Small packs, long histories"},blocks:[
  {number:90,suffix:"+",label:"years of Axe Brand Universal Oil",product:"axe-brand-red-flower-oil",bg:"#b8301c",ink:"#fff"},
  {number:1934,label:"the year Siddhalepa Balm reached the market",product:"siddhalepa-balm-pain-relief",bg:"#f6c945"},
  {number:100,suffix:"%",label:"natural ingredients in the Poy Sian inhaler",product:"poy-sian-pim-saen-cotton-balm-oil-herbal-inhaler",bg:"#a9dcc0"},
  {number:60,label:"washes from one bar of Pearl soap",product:"pearl-biomaculate-soap-skin-lightening-fade-dark-spots",bg:"#d3dfbf"}]},
 needs:{type:"need-finder",settings:{heading:"What needs looking after?",note:"Matches follow each product’s own description. Read the label before use, and see a doctor if symptoms persist."}},
 why:{type:"why-choose",settings:{heading:"Why choose Axeon",letter:"letter",image:"c-axe1"},blocks:[
  ["seal","Authorised partner","The authorised official Axe Brand partner in India, supplied directly by the maker, LKF Medical of Singapore."],["truck","Express delivery","All shipments go out on the same day or the next working day."],["chat","Top-notch support","A helpline that is always available to assist with your queries."],["lock","Secure payments","Powered by PhonePe for instant, secure and convenient payment."]]},
 offers:{type:"offer-banners",settings:{heading:"On offer now",link_label:"See every offer"},blocks:[
  {product:"siddhalepa-balm-pain-relief",variant:2,bg:"#f6c945"},{product:"pearl-biomaculate-soap-skin-lightening-fade-dark-spots",variant:0,bg:"#bcd3a4"},{product:"poy-sian-pim-saen-cotton-balm-oil-herbal-inhaler",variant:0,bg:"#a9dcc0"}]},
 reviews:{type:"review-carousel",settings:{heading:"From people who bought it",text:"Verified-buyer reviews from the Axeon store, word for word."}},
 story:{type:"brand-story",settings:{quote:"Every bottle carries within it three generations of care, attention & relief.",image:"ev2l",image_heading:"Chennai, since 2007",text:"Axeon Marketing India imports and supplies medicated products, primarily Axe Brand oils. We source from certified vendors and deliver by road, sea and cargo, right to the doorstep.",button:"Read our story",link:"#/about"},blocks:[["Over 90 years","Axe Brand Universal Oil in homes around the world"],["1934","Siddhalepa Balm reaches the market"],["2007","Axeon Marketing India is established in Chennai"],["2014","The maker of Axe Brand certifies Axeon in writing"]]},
 journal:{type:"journal-cards",settings:{heading:"From the journal"},blocks:["the-healing-power-of-axe-oil-a-comprehensive-guide","ammeltz-yoko-yoko-unleashing-the-healing-power-of-japan-for-effective-pain-relief","unlocking-the-secrets-to-joint-pain-relief"]}
}};
