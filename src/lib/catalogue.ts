export const categories=[
{name:"Face Cream",slug:"face-cream",description:"Facial creams and face-care essentials.",image:"/products/Panoxyl.jpg"},
{name:"Kids Cream",slug:"kids-cream",description:"Gentle everyday moisturising care for babies and children.",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/79/5081024/1.jpg?6859="},
{name:"Body Lotion",slug:"body-lotion",description:"Body lotions, oils, washes and daily body care.",image:"/products/turmeric_super_whitening_oil_upscaled.jpg"},
{name:"Soap",slug:"soap",description:"Bath and cleansing soaps.",image:"/products/alpha%20arbutin%203.jpeg"},
{name:"Hair Care",slug:"hair-care",description:"Shampoos and everyday hair-care essentials.",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/75/6766914/1.jpg?3407="}
] as const;
const productDescriptions:Record<string,string>={
  "irene": "A body lotion from Irene’s Lat Injection Plus range, presented for daily body moisturising. Apply to clean, dry skin and follow the product label for directions and precautions.",
  "bioaqua-vitamin-c-lotion": "A Vitamin C body lotion from Bioaqua for everyday skin moisturising. Smooth over clean skin and allow it to absorb before dressing. Check the pack for full ingredients and directions.",
  "family-care-petroleum-jelly": "A multipurpose petroleum jelly for helping protect dry areas of skin and reduce moisture loss. Suitable for targeted use on areas such as elbows, knees, hands and heels.",
  "turmeric-super-whitening-oil": "A turmeric body oil designed for body-care routines. Apply a small amount to the skin and massage gently until absorbed. Review the ingredient list and patch-test before wider use.",
  "dove-body-love": "Dove Body Love moisturiser for everyday body care. Its lotion format is designed to leave skin feeling soft and moisturised. Apply generously to clean, dry skin.",
  "dove-body-wash": "A Dove body wash for cleansing during your daily shower. Work into a lather on wet skin and rinse thoroughly. Avoid contact with eyes.",
  "easy-glow-lightening-body-milk": "Easy Glow Lightening Body Milk is a body moisturiser for regular use. Apply evenly to clean, dry skin and follow the directions and precautions printed on the packaging.",
  "easy-glow-super-3x": "Easy Glow Super 3X body lotion for a daily moisturising routine. Smooth a suitable amount over clean skin and use according to the product label.",
  "easy-glow-gold-lotion": "Easy Glow Gold Lotion is a body-care lotion made for everyday application. Massage gently into clean, dry skin and check the packaging for ingredients and usage guidance.",
  "miss-queen-gold-half-cast-injection": "Miss & Queen Gold Half Cast Injection body lotion for topical body care. Apply as directed on the pack. Check the full ingredient list and patch-test before regular use.",
  "medix-55": "Medix 5.5 body-care product for your daily skincare routine. Use according to the directions on its packaging and review the ingredients before applying.",
  "alpha-skin-care": "Alpha Skin Care facial product for a considered face-care routine. Apply only as directed on the packaging, avoiding the eye area. Check the ingredient list and patch-test first.",
  "gluta-white": "Gluta White face-care cream for topical skincare use. Apply according to the product directions and avoid contact with eyes. Review the ingredients and patch-test before regular use.",
  "familia-creme": "Familia Creme is a cream for everyday topical skincare. Use a small amount as directed on the packaging and check the ingredient list before applying.",
  "sadia-alpha-arbutin": "Sadia Alpha Arbutin face-care product for topical use. Apply as directed on the pack, avoid the eye area and use sun protection during the day as part of your skincare routine.",
  "skin-bleach-vitamin-c-turmeric": "A body lotion featuring Vitamin C and turmeric in its product name, intended for topical body care. Apply only as directed, check the ingredients and patch-test before use.",
  "majesty-5d-molato-soap-set": "A coordinated Majesty 5D set featuring Asian Lightening Oil and Molato Soap. Use each item according to its own packaging directions and check ingredients before use.",
  "face-facts-ceramide": "Face Facts Ceramide Blemish Clarifying facial skincare for a daily routine. Apply as directed on the packaging, avoiding the eyes. Introduce new skincare gradually and check the ingredients.",
  "alpha-3-arbutin-soap": "Alpha 3 Arbutin Collagen Soap is a cleansing bar for everyday washing. Lather with water, gently apply to the skin and rinse thoroughly. Avoid the eye area and discontinue use if irritation occurs.",
  "slime-luxe": "Slime Luxe face-care product for topical use. Apply according to the instructions on its packaging and review the ingredients before adding it to your skincare routine.",
  "whitening-soap-combo": "A combination soap set for your bathing and cleansing routine. Use each soap as directed, rinse thoroughly and check the individual ingredient lists before use.",
  "cotton-pads": "Soft cotton pads for everyday beauty and skincare tasks, including applying toner or removing makeup. Use gently and dispose of after use.",
  "passion-petroleum-jelly": "Passion Petroleum Jelly helps seal in moisture and protect dry areas of skin. Apply a thin layer to clean skin where extra moisturising care is needed.",
  "blemish-patches": "Blemish patches designed to cover individual spots as part of a skincare routine. Apply to clean, dry skin and follow the pack instructions for wear time and removal.",
  "revox-glycolic-toner": "REVOX B77 JUST Glycolic Acid 7% is an exfoliating facial toner. Use sparingly as directed, avoid the eye area and do not combine with multiple strong exfoliants in one routine. Wear sunscreen during the day.",
  "carrot-magic-face-cream": "Carrot Magic Exclusive Face Cream for topical facial skincare. Apply as directed on the packaging, avoiding the eyes. Check the ingredient list and patch-test before regular use.",
  "panoxyl-acne-creamy-wash": "PanOxyl Acne Creamy Wash 4% is a benzoyl peroxide acne wash. Follow the label carefully, start gradually if new to the product and avoid the eyes, lips and sensitive areas. It may dry skin and bleach fabrics.",
  "olay-vitamin-c-set": "An Olay body-care set pairing Vitamin C Body Wash with Lotion. Use the wash to cleanse, rinse thoroughly, then apply the lotion to clean skin for moisturising care.",
  "disaar-anti-acne-cream": "Disaar Anti-Acne Facial Cream for topical facial skincare. Use according to the packaging directions, avoid the eye area and review the ingredients before use.",
  "nivea-uv-super-water-gel": "NIVEA UV Super Water Gel SPF 50 is a lightweight sunscreen gel for daily UV protection. Apply generously before sun exposure and reapply regularly, especially after sweating, swimming or towel-drying.",
  "tresemme-rich-moisture-shampoo-500ml": "TRESemmé Rich Moisture Shampoo cleanses hair while helping it feel soft and manageable. Massage into wet hair, work into a lather and rinse thoroughly. Repeat if needed.",
  "baby-secret-milk-amino-acid-baby-body-lotion-400ml": "Baby Secret Milk Amino Acid Baby Body Lotion is a moisturiser for a baby's delicate skin. Apply gently as directed on the packaging. Check the ingredients and avoid use if irritation occurs."
};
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
].map(([name,slug,category,file])=>({name,slug,category,image:"/products/"+encodeURIComponent(file),description:productDescriptions[slug]||"A product for your everyday personal-care routine. Use as directed on the packaging."}));
export const additionalProducts=[
{name:"TRESemmé Rich Moisture Shampoo 500ml",slug:"tresemme-rich-moisture-shampoo-500ml",category:"hair-care",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/75/6766914/1.jpg?3407=",description:productDescriptions["tresemme-rich-moisture-shampoo-500ml"],referenceUrl:"https://www.jumia.com.ng/tresemme-rich-moisture-shampoo-500ml-419667657.html"},
{name:"Baby Secret Milk Amino Acid Baby Body Lotion 400ml",slug:"baby-secret-milk-amino-acid-baby-body-lotion-400ml",category:"kids-cream",image:"https://ng.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/79/5081024/1.jpg?6859=",description:productDescriptions["baby-secret-milk-amino-acid-baby-body-lotion-400ml"],referenceUrl:"https://www.jumia.com.ng/baby-secret-milk-amino-acid-baby-body-lotion-400ml-420180597.html"}
];
export const allProducts=[...products,...additionalProducts];
export const productsFor=(slug:string)=>allProducts.filter(p=>p.category===slug);
export const productBySlug=(slug:string)=>allProducts.find(p=>p.slug===slug);
export const categoryBySlug=(slug:string)=>categories.find(c=>c.slug===slug);
