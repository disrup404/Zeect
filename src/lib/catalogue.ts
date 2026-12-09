export const categories=[
{name:"Face Cream",slug:"face-cream",description:"Facial creams and face-care essentials.",image:"/products/Panoxyl.jpg"},
{name:"Kids Cream",slug:"kids-cream",description:"Gentle everyday moisturising care for babies and children.",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/79/5081024/1.jpg?6859="},
{name:"Body Lotion",slug:"body-lotion",description:"Body lotions, oils, washes and daily body care.",image:"/products/turmeric_super_whitening_oil_upscaled.jpg"},
{name:"Soap",slug:"soap",description:"Bath and cleansing soaps.",image:"/products/alpha%20arbutin%203.jpeg"},
{name:"Hair Care",slug:"hair-care",description:"Shampoos and everyday hair-care essentials.",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/75/6766914/1.jpg?3407="}
] as const;
export const products=[
["Irene's Lat Injection Plus 7 Days Super Whitening Body Lotion","irene","body-lotion","irene.jpg"],
["Bioaqua Vitamin C Lotion","bioaqua-vitamin-c-lotion","body-lotion","bioaqua vitamin c lotion.jpg"],
["Family Care Petroleum Jelly","family-care-petroleum-jelly","body-lotion","cream (I don't know the brand).jpg"],
["Turmeric Super Whitening Oil","turmeric-super-whitening-oil","body-lotion","turmeric_super_whitening_oil_upscaled.jpg"],
["Dove Body Love","dove-body-love","body-lotion","dove body love.jpeg"],
["Dove Body Wash","dove-body-wash","body-lotion","dove body cream.jpeg"],
["Easy Glow Lightening Body Milk","easy-glow-lightening-body-milk","body-lotion","easy glow lightening body milk.jpg"],
["Easy Glow Super 3X","easy-glow-super-3x","body-lotion","Easy glow super 3x.jpg"],
["Easy Glow Gold Lotion","easy-glow-gold-lotion","body-lotion","easy glow gold lotion.jpg"],
["Miss & Queen Gold Half Cast Injection","miss-queen-gold-half-cast-injection","body-lotion","miss & queen gold half cast injection.jpg"],
["Medix 5.5","medix-55","body-lotion","medix (5.5).jpeg"],
["Alpha Skin Care","alpha-skin-care","face-cream","alpha skin care.jpeg"],
["Gluta White","gluta-white","face-cream","gluta white.jpeg"],
["Familia Creme","familia-creme","face-cream","familia creme.jpg"],
["Sadia Alpha Arbutin","sadia-alpha-arbutin","face-cream","sadia alpha arbutin.jpeg"],
["Skin Bleach Plus Vitamin C and Turmeric Body Lotion","skin-bleach-vitamin-c-turmeric","body-lotion","Skin Bleach plus Vitamin C and Turmeric Body Lotion.jpeg"],
["Majesty 5D Oil and Molato Soap Set","majesty-5d-molato-soap-set","soap","Majesty 5D Asian Lightening Oil AND Molato Soap Set.jpg"],
["Face Facts Ceramide Blemish Clarifying","face-facts-ceramide","face-cream","FACEFACTS Ceramide Blemish Clarifying.jpg"],
["Alpha 3 Arbutin Collagen Soap","alpha-3-arbutin-soap","soap","alpha arbutin 3.jpeg"],
["Slime Luxe","slime-luxe","face-cream","slime luxe.jpeg"],
["Whitening Soap Combo","whitening-soap-combo","soap","whitening soap combo.jpg"],
["Cotton Pads","cotton-pads","face-cream","cotton pads.jpg"],
["Passion Petroleum Jelly","passion-petroleum-jelly","body-lotion","passion petroleum jelly.jpg"],
["Blemish Patches","blemish-patches","face-cream","blemish patches.jpg"],
["Revox B77 JUST Glycolic Acid 7% Toner","revox-glycolic-toner","face-cream","Revox.jpeg"],
["Carrot Magic Exclusive Face Cream","carrot-magic-face-cream","face-cream","carrot magic exclusive face cream.jpg"],
["PanOxyl Acne Creamy Wash 4%","panoxyl-acne-creamy-wash","face-cream","Panoxyl.jpg"],
["Olay Vitamin C Body Wash and Lotion Set","olay-vitamin-c-set","body-lotion","OLAY-COMBO.jpeg"],
["Disaar Anti-Acne Facial Cream","disaar-anti-acne-cream","face-cream","Disaar Anti-Acne facial Cream.jpeg"],
["Nivea UV Super Water Gel SPF 50","nivea-uv-super-water-gel","face-cream","Nevea Super water gel.jpeg"]
].map(([name,slug,category,file])=>({name,slug,category,image:"/products/"+encodeURIComponent(file)}));
export const additionalProducts=[
{name:"TRESemmé Rich Moisture Shampoo 500ml",slug:"tresemme-rich-moisture-shampoo-500ml",category:"hair-care",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/75/6766914/1.jpg?3407=",referenceUrl:"https://www.jumia.com.ng/tresemme-rich-moisture-shampoo-500ml-419667657.html"},
{name:"Baby Secret Milk Amino Acid Baby Body Lotion 400ml",slug:"baby-secret-milk-amino-acid-baby-body-lotion-400ml",category:"kids-cream",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/79/5081024/1.jpg?6859=",referenceUrl:"https://www.jumia.com.ng/baby-secret-milk-amino-acid-baby-body-lotion-400ml-420180597.html"}
];
export const allProducts=[...products,...additionalProducts];
export const productsFor=(slug:string)=>allProducts.filter(p=>p.category===slug);
export const productBySlug=(slug:string)=>allProducts.find(p=>p.slug===slug);
export const categoryBySlug=(slug:string)=>categories.find(c=>c.slug===slug);
