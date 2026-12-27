/**
 * FICTIONAL demonstration catalogue. Product names are generic descriptions; manufacturers are invented
 * ("Demo"/"Sample"/"Fictional" in every name). Prices and stock are illustrative only — NOT market prices,
 * NOT medical recommendations.
 */
export interface CatalogItem {
  code: string;
  name: string;
  generic: string | null;
  category: string;
  form: string;
  strength: string | null;
  pack: string;
  rx: boolean;
  mrp: number;
  kind: "MEDICINE" | "DEVICE" | "HEALTHCARE";
  /** Fixed demo stock (for the documented examples); otherwise generated deterministically. */
  stock?: number;
  hospitalOnly?: boolean;
  hospitalToo?: boolean;
}

export const MANUFACTURERS = [
  "DemoLabs Pharma (Fictional)",
  "Sample Remedies Pvt Ltd (Demo)",
  "Fictional Healthcare Co.",
  "Example Lifesciences (Demo)",
  "Placeholder Pharmaceuticals (Demo)",
  "Mock Generics Ltd (Fictional)",
];
export const DEVICE_MAKERS = ["Example MedTech (Demo)", "Fictional Surgicals Co.", "Sample Devices Pvt Ltd (Demo)"];

const c = (
  code: string, name: string, generic: string | null, category: string, form: string, strength: string | null, pack: string,
  rx: boolean, mrp: number, kind: CatalogItem["kind"] = "MEDICINE", extra: Partial<CatalogItem> = {},
): CatalogItem => ({ code, name, generic, category, form, strength, pack, rx, mrp, kind, ...extra });

export const CATALOG: CatalogItem[] = [
  // Pain & fever
  c("PCM500", "Paracetamol 500 mg Tablet", "Paracetamol", "Pain & Fever", "Tablet", "500 mg", "Strip of 10", false, 25, "MEDICINE", { stock: 150, hospitalToo: true }),
  c("PCM650", "Paracetamol 650 mg Tablet", "Paracetamol", "Pain & Fever", "Tablet", "650 mg", "Strip of 15", false, 32, "MEDICINE", { hospitalToo: true }),
  c("PCMSYP", "Paracetamol Oral Suspension", "Paracetamol", "Pain & Fever", "Suspension", "125 mg/5 ml", "Bottle of 60 ml", false, 48),
  c("IBU400", "Ibuprofen 400 mg Tablet", "Ibuprofen", "Pain & Fever", "Tablet", "400 mg", "Strip of 15", true, 30),
  c("DCLGEL", "Diclofenac Gel 1%", "Diclofenac Diethylamine", "Pain & Fever", "Gel", "1% w/w", "Tube of 30 g", false, 95),
  c("ACEPCM", "Aceclofenac + Paracetamol Tablet", "Aceclofenac + Paracetamol", "Pain & Fever", "Tablet", "100 mg + 325 mg", "Strip of 10", true, 68),
  // Allergy & cold
  c("CTZ10", "Cetirizine 10 mg Tablet", "Cetirizine Hydrochloride", "Allergy & Cold", "Tablet", "10 mg", "Strip of 10", false, 35, "MEDICINE", { stock: 60 }),
  c("LCTZ5", "Levocetirizine 5 mg Tablet", "Levocetirizine", "Allergy & Cold", "Tablet", "5 mg", "Strip of 10", false, 48),
  c("MNTLC", "Montelukast + Levocetirizine Tablet", "Montelukast + Levocetirizine", "Allergy & Cold", "Tablet", "10 mg + 5 mg", "Strip of 10", true, 165),
  c("DXMSYP", "Dextromethorphan Cough Syrup", "Dextromethorphan Hydrobromide", "Allergy & Cold", "Syrup", "10 mg/5 ml", "Bottle of 100 ml", false, 110),
  c("STMCAP", "Steam Inhalation Capsules", "Menthol + Camphor", "Allergy & Cold", "Capsule", null, "Pack of 10", false, 60, "HEALTHCARE"),
  c("SALNSP", "Saline Nasal Spray", "Sodium Chloride 0.65%", "Allergy & Cold", "Spray", "0.65%", "Bottle of 20 ml", false, 85),
  // Digestive
  c("PAN40", "Pantoprazole 40 mg Tablet", "Pantoprazole", "Digestive Care", "Tablet", "40 mg", "Strip of 15", true, 95, "MEDICINE", { stock: 35, hospitalToo: true }),
  c("OMZ20", "Omeprazole 20 mg Capsule", "Omeprazole", "Digestive Care", "Capsule", "20 mg", "Strip of 15", true, 62),
  c("OND4", "Ondansetron 4 mg Tablet", "Ondansetron", "Digestive Care", "Tablet", "4 mg", "Strip of 10", true, 58, "MEDICINE", { hospitalToo: true }),
  c("ORS21", "ORS Sachet", "Oral Rehydration Salts (WHO formula)", "Digestive Care", "Sachet", "21.8 g", "1 sachet", false, 22, "HEALTHCARE", { stock: 90, hospitalToo: true }),
  c("ANTSUS", "Antacid Oral Suspension", "Aluminium Hydroxide + Magnesium Hydroxide", "Digestive Care", "Suspension", null, "Bottle of 170 ml", false, 120),
  c("DOM10", "Domperidone 10 mg Tablet", "Domperidone", "Digestive Care", "Tablet", "10 mg", "Strip of 10", true, 40),
  c("LOP2", "Loperamide 2 mg Tablet", "Loperamide", "Digestive Care", "Tablet", "2 mg", "Strip of 10", true, 26),
  c("PROBIO", "Probiotic Capsules", "Lactic Acid Bacillus", "Digestive Care", "Capsule", null, "Strip of 10", false, 210, "HEALTHCARE"),
  // Vitamins
  c("VITC500", "Vitamin C 500 mg Chewable Tablet", "Ascorbic Acid", "Vitamins & Supplements", "Tablet", "500 mg", "Strip of 15", false, 65, "HEALTHCARE", { stock: 45 }),
  c("CALD3", "Calcium + Vitamin D3 Tablet", "Calcium Carbonate + Cholecalciferol", "Vitamins & Supplements", "Tablet", "500 mg + 250 IU", "Strip of 15", false, 140, "HEALTHCARE", { stock: 40 }),
  c("MULTIV", "Multivitamin Capsule", "Multivitamins & Minerals", "Vitamins & Supplements", "Capsule", null, "Strip of 10", false, 180, "HEALTHCARE"),
  c("BCOMP", "Vitamin B-Complex Capsule", "Vitamin B-Complex", "Vitamins & Supplements", "Capsule", null, "Strip of 10", false, 45, "HEALTHCARE"),
  c("IFA", "Iron + Folic Acid Tablet", "Ferrous Sulphate + Folic Acid", "Vitamins & Supplements", "Tablet", null, "Strip of 10", false, 38),
  c("ZNC50", "Zinc 50 mg Tablet", "Zinc Sulphate", "Vitamins & Supplements", "Tablet", "50 mg", "Strip of 15", false, 90, "HEALTHCARE"),
  c("VD60K", "Vitamin D3 60000 IU Capsule", "Cholecalciferol", "Vitamins & Supplements", "Capsule", "60000 IU", "Strip of 4", false, 125),
  // Diabetes
  c("MET500", "Metformin 500 mg Tablet", "Metformin Hydrochloride", "Diabetes Care", "Tablet", "500 mg", "Strip of 20", true, 32, "MEDICINE", { hospitalToo: true }),
  c("GLM1", "Glimepiride 1 mg Tablet", "Glimepiride", "Diabetes Care", "Tablet", "1 mg", "Strip of 10", true, 85),
  c("MET1000", "Metformin SR 1000 mg Tablet", "Metformin Hydrochloride (Sustained Release)", "Diabetes Care", "Tablet", "1000 mg", "Strip of 10", true, 72),
  c("GLUSTR", "Glucometer Test Strips", null, "Diabetes Care", "Device", null, "Box of 50", false, 899, "DEVICE"),
  c("LANCET", "Sterile Lancets", null, "Diabetes Care", "Device", "30G", "Box of 100", false, 250, "DEVICE"),
  // Heart & BP
  c("AML5", "Amlodipine 5 mg Tablet", "Amlodipine Besylate", "Heart & Blood Pressure", "Tablet", "5 mg", "Strip of 15", true, 45, "MEDICINE", { hospitalToo: true }),
  c("TEL40", "Telmisartan 40 mg Tablet", "Telmisartan", "Heart & Blood Pressure", "Tablet", "40 mg", "Strip of 15", true, 98),
  c("ATV10", "Atorvastatin 10 mg Tablet", "Atorvastatin Calcium", "Heart & Blood Pressure", "Tablet", "10 mg", "Strip of 15", true, 110, "MEDICINE", { hospitalToo: true }),
  c("ASP75", "Aspirin 75 mg Gastro-resistant Tablet", "Acetylsalicylic Acid", "Heart & Blood Pressure", "Tablet", "75 mg", "Strip of 14", true, 18, "MEDICINE", { hospitalToo: true }),
  c("LOS50", "Losartan 50 mg Tablet", "Losartan Potassium", "Heart & Blood Pressure", "Tablet", "50 mg", "Strip of 15", true, 70),
  c("MTP25", "Metoprolol 25 mg Tablet", "Metoprolol Succinate", "Heart & Blood Pressure", "Tablet", "25 mg", "Strip of 10", true, 60),
  // Antibiotics
  c("AMX500", "Amoxicillin 500 mg Capsule", "Amoxicillin", "Antibiotics", "Capsule", "500 mg", "Strip of 10", true, 85, "MEDICINE", { hospitalToo: true }),
  c("AZI500", "Azithromycin 500 mg Tablet", "Azithromycin", "Antibiotics", "Tablet", "500 mg", "Strip of 3", true, 120, "MEDICINE", { hospitalToo: true }),
  c("AMC625", "Amoxicillin + Clavulanic Acid 625 Tablet", "Amoxicillin + Potassium Clavulanate", "Antibiotics", "Tablet", "500 mg + 125 mg", "Strip of 6", true, 205),
  c("CFX200", "Cefixime 200 mg Tablet", "Cefixime", "Antibiotics", "Tablet", "200 mg", "Strip of 10", true, 110),
  c("CIP500", "Ciprofloxacin 500 mg Tablet", "Ciprofloxacin", "Antibiotics", "Tablet", "500 mg", "Strip of 10", true, 65),
  // Skin
  c("CLTCRM", "Clotrimazole Cream 1%", "Clotrimazole", "Skin Care", "Cream", "1% w/w", "Tube of 15 g", false, 70),
  c("CALAM", "Calamine Lotion", "Calamine + Zinc Oxide", "Skin Care", "Solution", null, "Bottle of 100 ml", false, 95, "HEALTHCARE"),
  c("MUPOIN", "Mupirocin Ointment 2%", "Mupirocin", "Skin Care", "Ointment", "2% w/w", "Tube of 5 g", true, 150),
  c("ANTSOL", "Antiseptic Solution", "Chloroxylenol", "First Aid", "Solution", "4.8% w/v", "Bottle of 100 ml", false, 85, "HEALTHCARE", { stock: 20, hospitalToo: true }),
  c("PVIOIN", "Povidone-Iodine Ointment 5%", "Povidone-Iodine", "First Aid", "Ointment", "5% w/w", "Tube of 15 g", false, 75),
  // First aid
  c("GAUZE", "Sterile Gauze Swabs", null, "First Aid", "Consumable", "10 cm x 10 cm", "Pack of 10", false, 45, "HEALTHCARE", { stock: 55, hospitalToo: true }),
  c("BANDAID", "Adhesive Bandage Strips", null, "First Aid", "Consumable", null, "Pack of 20", false, 30, "HEALTHCARE", { stock: 100 }),
  c("CREPE10", "Crepe Bandage 10 cm", null, "First Aid", "Consumable", "10 cm x 4 m", "1 roll", false, 160, "HEALTHCARE"),
  c("COTTON", "Absorbent Cotton Roll", null, "First Aid", "Consumable", null, "100 g", false, 55, "HEALTHCARE", { hospitalToo: true }),
  c("SURTAP", "Surgical Paper Tape 1 inch", null, "First Aid", "Consumable", "2.5 cm x 9 m", "1 roll", false, 40, "HEALTHCARE"),
  c("SANIT", "Hand Sanitizer", "Ethyl Alcohol 70%", "First Aid", "Solution", "70% v/v", "Bottle of 100 ml", false, 50, "HEALTHCARE"),
  c("MASK3P", "3-Ply Disposable Face Mask", null, "First Aid", "Consumable", null, "Pack of 10", false, 99, "HEALTHCARE"),
  // Devices
  c("THERMO", "Digital Thermometer", null, "Medical Devices", "Device", null, "1 unit", false, 249, "DEVICE", { stock: 12 }),
  c("OXIMTR", "Fingertip Pulse Oximeter", null, "Medical Devices", "Device", null, "1 unit", false, 1499, "DEVICE"),
  c("BPMON", "Digital Blood Pressure Monitor", null, "Medical Devices", "Device", null, "1 unit", false, 2299, "DEVICE"),
  c("NEBUL", "Compressor Nebulizer", null, "Medical Devices", "Device", null, "1 unit", false, 1899, "DEVICE"),
  c("HWBAG", "Hot Water Bag", null, "Medical Devices", "Device", null, "1 unit", false, 199, "DEVICE"),
  c("SYR5", "Disposable Syringe 5 ml", null, "Medical Devices", "Device", "5 ml", "Pack of 10", false, 60, "DEVICE", { hospitalToo: true }),
  c("INSSYR", "Insulin Syringe 40 IU", null, "Medical Devices", "Device", "1 ml", "Pack of 10", false, 120, "DEVICE", { hospitalToo: true }),
  // Eye & ear
  c("LUBEYE", "Lubricating Eye Drops", "Carboxymethylcellulose 0.5%", "Eye & Ear Care", "Drops", "0.5% w/v", "Bottle of 10 ml", false, 145),
  c("CIPEYE", "Ciprofloxacin Eye Drops 0.3%", "Ciprofloxacin", "Eye & Ear Care", "Drops", "0.3% w/v", "Bottle of 5 ml", true, 30),
  c("EARWAX", "Ear Wax Softening Drops", "Paradichlorobenzene + Benzocaine", "Eye & Ear Care", "Drops", null, "Bottle of 10 ml", false, 80),
  // Respiratory
  c("SALINH", "Salbutamol Inhaler 100 mcg", "Salbutamol", "Respiratory Care", "Inhaler", "100 mcg/dose", "200 doses", true, 175, "MEDICINE", { hospitalToo: true }),
  c("BUDRES", "Budesonide Respules 0.5 mg", "Budesonide", "Respiratory Care", "Solution", "0.5 mg/2 ml", "Pack of 5", true, 240, "MEDICINE", { hospitalToo: true }),
  // Others
  c("THY50", "Thyroxine 50 mcg Tablet", "Levothyroxine Sodium", "Thyroid & Hormones", "Tablet", "50 mcg", "Bottle of 100", true, 150),
  c("PGB75", "Pregabalin 75 mg Capsule", "Pregabalin", "Neuro Care", "Capsule", "75 mg", "Strip of 10", true, 190),
  c("SRT50", "Sertraline 50 mg Tablet", "Sertraline", "Neuro Care", "Tablet", "50 mg", "Strip of 10", true, 120),
  c("FOL5", "Folic Acid 5 mg Tablet", "Folic Acid", "Women's Health", "Tablet", "5 mg", "Strip of 10", false, 25),
  c("PRENAT", "Prenatal Multivitamin Tablet", "Multivitamins with DHA", "Women's Health", "Tablet", null, "Strip of 10", false, 210, "HEALTHCARE"),
  c("BRASH", "Baby Rash Cream", "Zinc Oxide", "Baby Care", "Cream", null, "Tube of 50 g", false, 140, "HEALTHCARE"),
  // V3: everyday healthcare range (fictional generic descriptions; not real brands)
  c("MOISTL", "Moisturising Body Lotion", null, "Personal Care", "Lotion", null, "Bottle of 200 ml", false, 245, "HEALTHCARE"),
  c("SUNSPF", "Sunscreen Lotion SPF 30", null, "Personal Care", "Lotion", "SPF 30", "Tube of 50 ml", false, 299, "HEALTHCARE"),
  c("FWASH", "Gentle Face Wash", null, "Personal Care", "Gel", null, "Tube of 100 ml", false, 180, "HEALTHCARE"),
  c("SOAPGL", "Glycerine Bathing Bar", null, "Personal Care", "Soap", null, "Bar of 75 g", false, 55, "HEALTHCARE"),
  c("LIPBLM", "Lip Balm", null, "Personal Care", "Balm", null, "Stick of 4.5 g", false, 99, "HEALTHCARE"),
  c("ANDSHP", "Anti-Dandruff Shampoo", "Ketoconazole 2%", "Personal Care", "Shampoo", "2% w/v", "Bottle of 100 ml", false, 330),
  c("HNDWSH", "Liquid Hand Wash", null, "Personal Care", "Liquid", null, "Pump bottle of 200 ml", false, 99, "HEALTHCARE"),
  c("PETJEL", "White Petroleum Jelly", null, "Personal Care", "Jelly", null, "Jar of 50 g", false, 65, "HEALTHCARE"),
  c("TPSENS", "Sensitive Toothpaste", "Potassium Nitrate + Sodium Fluoride", "Oral Care", "Paste", null, "Tube of 70 g", false, 135, "HEALTHCARE"),
  c("TBSOFT", "Soft Bristle Toothbrush", null, "Oral Care", "Consumable", null, "1 unit", false, 40, "HEALTHCARE"),
  c("MWASH", "Antiseptic Mouthwash", "Chlorhexidine 0.2%", "Oral Care", "Liquid", "0.2% w/v", "Bottle of 150 ml", false, 120),
  c("FLOSS", "Dental Floss", null, "Oral Care", "Consumable", null, "50 m", false, 150, "HEALTHCARE"),
  c("BBYWIP", "Baby Wipes (Fragrance-free)", null, "Baby Care", "Consumable", null, "Pack of 72", false, 199, "HEALTHCARE"),
  c("BBYOIL", "Baby Massage Oil", null, "Baby Care", "Oil", null, "Bottle of 100 ml", false, 175, "HEALTHCARE"),
  c("BBYPWD", "Baby Dusting Powder", null, "Baby Care", "Powder", null, "Container of 100 g", false, 120, "HEALTHCARE"),
  c("DIAPM", "Baby Diaper Pants (Medium)", null, "Baby Care", "Consumable", "Size M", "Pack of 20", false, 449, "HEALTHCARE"),
  c("BBYDRP", "Paediatric Multivitamin Drops", "Multivitamins", "Baby Care", "Drops", null, "Bottle of 15 ml", false, 95),
  c("FEEDB", "Feeding Bottle 250 ml", null, "Baby Care", "Consumable", "250 ml", "1 unit", false, 220, "HEALTHCARE"),
  c("PROTPW", "Protein Powder (Vanilla)", null, "Vitamins & Supplements", "Powder", null, "Jar of 400 g", false, 599, "HEALTHCARE"),
  c("OMEGA3", "Omega-3 Fish Oil Capsule", "Omega-3 Fatty Acids", "Vitamins & Supplements", "Capsule", "1000 mg", "Bottle of 60", false, 499, "HEALTHCARE"),
  c("ELECT", "Electrolyte Drink Powder", null, "Vitamins & Supplements", "Powder", null, "Sachet of 25 g", false, 35, "HEALTHCARE"),
  c("GLUCD", "Glucose-D Energy Powder", "Dextrose Monohydrate", "Vitamins & Supplements", "Powder", null, "Pack of 500 g", false, 140, "HEALTHCARE"),
  c("STEAMR", "Steam Vaporizer", null, "Medical Devices", "Device", null, "1 unit", false, 399, "DEVICE"),
  c("WEIGHS", "Digital Weighing Scale", null, "Medical Devices", "Device", null, "1 unit", false, 999, "DEVICE"),
  c("HEATPD", "Electric Heating Pad", null, "Medical Devices", "Device", null, "1 unit", false, 799, "DEVICE"),
  c("KNEECP", "Knee Support (Medium)", null, "Medical Devices", "Device", "Size M", "1 pair", false, 349, "DEVICE"),
  c("WRSTSP", "Wrist Brace", null, "Medical Devices", "Device", "Universal", "1 unit", false, 299, "DEVICE"),
  c("GLUCMT", "Blood Glucose Meter", null, "Diabetes Care", "Device", null, "1 kit", false, 1199, "DEVICE"),
  c("PILLBX", "Weekly Pill Organiser", null, "Medical Devices", "Device", null, "1 unit", false, 149, "DEVICE"),
  c("ICEPK", "Reusable Ice Gel Pack", null, "First Aid", "Consumable", null, "1 unit", false, 189, "HEALTHCARE"),
  c("FAKIT", "Home First Aid Kit", null, "First Aid", "Consumable", null, "1 kit", false, 499, "HEALTHCARE"),
  c("ELASTB", "Elastic Adhesive Bandage 7.5 cm", null, "First Aid", "Consumable", "7.5 cm x 4 m", "1 roll", false, 210, "HEALTHCARE"),
  c("BURNGL", "Soothing Burn Gel", "Aloe Vera + Lidocaine", "First Aid", "Gel", null, "Tube of 20 g", false, 115),
  c("ANTSCR", "Antiseptic Cream", "Cetrimide", "First Aid", "Cream", "0.5% w/w", "Tube of 20 g", false, 60, "HEALTHCARE"),
  c("COLDRB", "Cold Rub Balm", "Menthol + Camphor + Eucalyptus Oil", "Allergy & Cold", "Balm", null, "Jar of 25 g", false, 85, "HEALTHCARE"),
  c("LOZNG", "Throat Lozenges (Honey Lemon)", "Amylmetacresol + Dichlorobenzyl Alcohol", "Allergy & Cold", "Lozenge", null, "Pack of 8", false, 40),
  c("NSDRP", "Xylometazoline Nasal Drops 0.1%", "Xylometazoline", "Allergy & Cold", "Drops", "0.1% w/v", "Bottle of 10 ml", false, 75),
  c("DIGEST", "Digestive Enzyme Syrup", null, "Digestive Care", "Syrup", null, "Bottle of 200 ml", false, 160, "HEALTHCARE"),
  c("ISABG", "Isabgol Husk Powder", "Psyllium Husk", "Digestive Care", "Powder", null, "Pack of 100 g", false, 145, "HEALTHCARE"),
  c("ALOEJ", "Aloe Vera Gel", null, "Skin Care", "Gel", null, "Tube of 100 g", false, 150, "HEALTHCARE"),
  // Hospital / inpatient
  c("CTRX1G", "Ceftriaxone 1 g Injection", "Ceftriaxone Sodium", "Injectables", "Injection", "1 g", "1 vial", true, 65, "MEDICINE", { hospitalOnly: true }),
  c("NS500", "Sodium Chloride 0.9% IV Infusion", "Normal Saline", "IV Fluids", "Solution", "0.9% w/v", "500 ml bottle", true, 35, "MEDICINE", { hospitalOnly: true }),
  c("RL500", "Ringer Lactate IV Infusion", "Compound Sodium Lactate", "IV Fluids", "Solution", null, "500 ml bottle", true, 40, "MEDICINE", { hospitalOnly: true }),
  c("D5500", "Dextrose 5% IV Infusion", "Dextrose", "IV Fluids", "Solution", "5% w/v", "500 ml bottle", true, 38, "MEDICINE", { hospitalOnly: true }),
  c("PANINJ", "Pantoprazole 40 mg Injection", "Pantoprazole Sodium", "Injectables", "Injection", "40 mg", "1 vial", true, 55, "MEDICINE", { hospitalOnly: true }),
  c("ONDINJ", "Ondansetron 2 mg/ml Injection", "Ondansetron", "Injectables", "Injection", "2 mg/ml", "2 ml ampoule", true, 18, "MEDICINE", { hospitalOnly: true }),
  c("PCMINF", "Paracetamol 1 g/100 ml Infusion", "Paracetamol", "IV Fluids", "Solution", "10 mg/ml", "100 ml bottle", true, 160, "MEDICINE", { hospitalOnly: true }),
  c("HEP5K", "Heparin 5000 IU/ml Injection", "Heparin Sodium", "Injectables", "Injection", "5000 IU/ml", "5 ml vial", true, 210, "MEDICINE", { hospitalOnly: true }),
  c("IVC20", "IV Cannula 20G", null, "Hospital Consumables", "Device", "20G", "1 unit", false, 95, "DEVICE", { hospitalOnly: true }),
  c("IVSET", "IV Infusion Set", null, "Hospital Consumables", "Device", null, "1 unit", false, 75, "DEVICE", { hospitalOnly: true }),
  c("SGLOVE", "Sterile Surgical Gloves", null, "Hospital Consumables", "Device", "Size 7", "1 pair", false, 45, "DEVICE", { hospitalOnly: true }),
  c("URBAG", "Urine Collection Bag", null, "Hospital Consumables", "Device", "2000 ml", "1 unit", false, 60, "DEVICE", { hospitalOnly: true }),
  c("FOLEY16", "Foley Catheter 16 Fr", null, "Hospital Consumables", "Device", "16 Fr", "1 unit", false, 120, "DEVICE", { hospitalOnly: true }),
  c("O2MASK", "Oxygen Mask (Adult)", null, "Hospital Consumables", "Device", null, "1 unit", false, 110, "DEVICE", { hospitalOnly: true }),
  c("EXGLOV", "Examination Gloves", null, "Hospital Consumables", "Device", "Medium", "Box of 100", false, 450, "DEVICE", { hospitalOnly: true }),
  c("TRMINJ", "Tramadol 50 mg/ml Injection", "Tramadol Hydrochloride", "Injectables", "Injection", "50 mg/ml", "2 ml ampoule", true, 22, "MEDICINE", { hospitalOnly: true }),
  c("MTZIV", "Metronidazole IV Infusion", "Metronidazole", "IV Fluids", "Solution", "500 mg/100 ml", "100 ml bottle", true, 28, "MEDICINE", { hospitalOnly: true }),
  c("AMK500", "Amikacin 500 mg Injection", "Amikacin Sulphate", "Injectables", "Injection", "500 mg/2 ml", "1 vial", true, 70, "MEDICINE", { hospitalOnly: true }),
  c("INSREG", "Regular Insulin 40 IU/ml Injection", "Human Insulin", "Injectables", "Injection", "40 IU/ml", "10 ml vial", true, 160, "MEDICINE", { hospitalOnly: true }),
  c("ENOX40", "Enoxaparin 40 mg Injection", "Enoxaparin Sodium", "Injectables", "Injection", "40 mg/0.4 ml", "Pre-filled syringe", true, 380, "MEDICINE", { hospitalOnly: true }),
];

/** Deterministic PRNG so every seed run produces identical demo data. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rupee helpers operating on integer paise (no float money). */
export const paiseToStr = (p: number) => (Math.round(p) / 100).toFixed(2);
export const pct = (mrp: number, ratio: number) => paiseToStr(Math.round((mrp * 100 * ratio) / 50) * 50); // round to ₹0.50
