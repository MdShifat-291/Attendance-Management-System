/* BTEB Diploma-in-Engineering book list, regulation 2022 (semesters 1 to 7) */
const DEPARTMENTS = {
 "CST": {
  "name": "Computer Science & Technology",
  "tech": "85"
 },
 "EEE": {
  "name": "Electrical Technology",
  "tech": "67"
 },
 "CT": {
  "name": "Civil Technology",
  "tech": "64"
 },
 "MT": {
  "name": "Mechanical Technology",
  "tech": "70"
 },
 "TEX": {
  "name": "Textile (Yarn Manufacturing Technology)",
  "tech": "11"
 }
};
const BOOKLIST = {"CST":[[["21011","Engineering Drawing"],["25711","Bangla-I"],["25712","English-I"],["25911","Mathematics-I"],["25912","Physics-I"],["28511","Computer Office Application"],["26711","Basic Electricity"]],
  [["25721","Bangla-II"],["25722","English-II"],["25812","Physical Education & Life Skills Development"],["25913","Chemistry"],["25921","Mathematics-II"],["28521","Python Programming"],["28522","Computer Graphics Design-I"],["26811","Basic Electronics"]],
  [["25811","Social Science"],["25922","Physics-II"],["25931","Mathematics-III"],["28531","Application Development Using Python"],["28532","Computer Graphics Design-II"],["28533","IT Support Services"],["26831","Digital Electronics-I"]],
  [["25831","Business Communication"],["28541","Java Programming"],["28542","Data Structure & Algorithm"],["28543","Computer Peripherals & Interfacing"],["28544","Web Design & Development-I"],["26841","Digital Electronics-II"],["29041","Environmental Studies"]],
  [["25841","Accounting"],["28551","Application Development Using Java"],["28552","Web Design & Development-II"],["28553","Computer Architecture & Microprocessor"],["28554","Data Communication"],["28555","Operating System"],["28556","Project Work-I"]],
  [["25851","Principles of Marketing"],["25852","Industrial Management"],["28561","Database Management System"],["28562","Computer Networking"],["28563","Sensor & IoT System"],["28564","Microcontroller Based System Design & Development"],["28565","Surveillance Security System"],["28566","Web Development Project"]],
  [["25853","Innovation & Entrepreneurship"],["28571","Digital Marketing Technique"],["28572","Network Administration & Services"],["28573","Cyber Security & Ethics"],["28574","Apps Development Project"],["28575","Multimedia & Animation"],["28576","Project Work-II"]]],"EEE":[[["21011","Engineering Drawing"],["25711","Bangla-I"],["25712","English-I"],["25812","Physical Education & Life Skills Development"],["25911","Mathematics-I"],["25912","Physics-I"],["26711","Basic Electricity"],["26712","Electrical Engineering Materials"]],
  [["25721","Bangla-II"],["25722","English-II"],["25921","Mathematics-II"],["25922","Physics-II"],["26721","Electrical Circuits-I"],["26722","Electrical Engineering Drawing"],["26811","Basic Electronics"]],
  [["25931","Mathematics-III"],["25913","Chemistry"],["28511","Computer Office Application"],["26731","Electrical Circuits-II"],["26732","Electrical Appliances"],["26833","Industrial Electronics"]],
  [["25811","Social Science"],["25841","Accounting"],["26741","Electrical Installation, Planning and Estimating"],["26742","DC Machine"],["26743","Electrical Engineering Project-I"],["26845","Digital Electronics"],["27044","Applied Mechanics"]],
  [["25851","Principles of Marketing"],["25852","Industrial Management"],["26751","Generation of Electrical Power"],["26752","Electrical & Electronic Measurements-I"],["26753","Testing and Maintenance of Electrical Equipments"],["26754","Electrical Engineering Project-II"],["26853","Microprocessor & Microcontroller"]],
  [["28567","Programming in C"],["26761","AC Machine-I"],["26762","Transmission and Distribution of Electrical Power-I"],["26763","Electrical & Electronic Measurements-II"],["26842","Communication Engineering"],["29041","Environmental Studies"]],
  [["25831","Business Communication"],["25853","Innovation & Entrepreneurship"],["26771","AC Machine-II"],["26772","Transmission and Distribution of Electrical Power-II"],["26773","Switch Gear and Protection"],["26774","Electrical Engineering Project-III"],["26875","Automation Engineering & PLC"]]],"CT":[[["21011","Engineering Drawing"],["25711","Bangla-I"],["25712","English-I"],["25811","Social Science"],["25911","Mathematics-I"],["25913","Chemistry"],["26411","Civil Engineering Materials"],["26711","Basic Electricity"]],
  [["25721","Bangla-II"],["25722","English-II"],["25812","Physical Education & Life Skills Development"],["25912","Physics-I"],["25921","Mathematics-II"],["26421","Civil Engineering Drawing"],["26811","Basic Electronics"],["27011","Basic Workshop Practice"]],
  [["25831","Business Communication"],["25922","Physics-II"],["25931","Mathematics-III"],["26431","Structural Mechanics"],["26432","Surveying-I"],["26433","Construction Process-I"],["28511","Computer Office Application"]],
  [["25841","Accounting"],["26441","Construction Process-II"],["26442","Estimating & Costing-I"],["26443","Civil CAD-I"],["26444","Surveying-II"],["26445","Geotechnical Engineering"],["26446","Hydrology"],["26521","Wood Workshop Practice"]],
  [["25852","Industrial Management"],["26451","Foundation Engineering"],["26452","Civil CAD-II"],["26453","Surveying-III"],["26454","Theory of Structure"],["26455","Water Supply Engineering"],["26456","Hydraulics"]],
  [["26461","Water Resources Engineering"],["26462","Advance Surveying"],["26463","Transportation Engineering-I"],["26464","Design of Structure-I"],["28863","Steel Structures"],["28861","Advanced Construction"],["29041","Environmental Studies"]],
  [["25851","Principles of Marketing"],["65853","Innovation & Entrepreneurship"],["26471","Civil Engineering Project"],["26472","Sanitary Engineering"],["26473","Transportation Engineering-II"],["26474","Design of Structure-II"],["26475","Estimating & Costing-II"],["28871","Construction Management & Documentation"]]],"MT":[[["21011","Engineering Drawing"],["25711","Bangla-I"],["25712","English-I"],["25812","Physical Education & Life Skills Development"],["25911","Mathematics-I"],["25912","Physics-I"],["27011","Basic Workshop Practice"],["27012","Machine Shop Practice-I"]],
  [["25721","Bangla-II"],["25722","English-II"],["25913","Chemistry"],["25921","Mathematics-II"],["25922","Physics-II"],["26711","Basic Electricity"],["27021","Mechanical Engineering Drawing"]],
  [["25811","Social Science"],["25831","Business Communication"],["25931","Mathematics-III"],["27031","Mechanical Engineering Materials"],["27032","Machine Shop Practice-II"],["27231","RAC Cycles and Components"],["28511","Computer Office Application"]],
  [["25841","Accounting"],["26811","Basic Electronics"],["27041","Engineering Mechanics"],["27042","Machine Shop Practice-III"],["27043","Metallurgy"],["27131","Engineering Thermodynamics"],["29041","Environmental Studies"]],
  [["25852","Industrial Management"],["27051","Fluid Mechanics & Machineries"],["27052","Mechanical Estimating & Costing"],["27053","Advanced Welding-I"],["27054","Foundry & Pattern Making"],["27055","Manufacturing Process"],["28567","Programming in C"]],
  [["25851","Principles of Marketing"],["26211","Automobile Fundamentals"],["27061","Strength of Materials"],["27062","Mechanical Measurement & Metrology"],["27063","CAD & CAM"],["27064","Advanced Welding-II"],["27065","Plant Engineering & Maintenance"]],
  [["25853","Innovation & Entrepreneurship"],["27071","Design of Machine Elements"],["27072","Tool Design"],["27073","Heat Treatment of Metal"],["27074","Mechanical Engineering Project"],["27075","Production Planning & Control"],["29231","Mechatronics & PLC"]]],"TEX":[[["21111","General Textile Processing-I"],["25711","Bangla-I"],["25712","English-I"],["25811","Social Science"],["25812","Physical Education & Life Skills Development"],["25911","Mathematics-I"],["25912","Physics-I"],["25914","Chemistry-I"]],
  [["21011","Engineering Drawing"],["21121","General Textile Processing-II"],["25721","Bangla-II"],["25722","English-II"],["25921","Mathematics-II"],["25922","Physics-II"],["25924","Chemistry-II"]],
  [["21131","Natural Textile Fibre"],["21132","Yarn Manufacturing-I"],["21231","Fabric Manufacturing-I"],["25831","Business Communication"],["25916","Statistics"],["26711","Basic Electricity"],["27011","Basic Workshop Practice"],["28511","Computer Office Application"]],
  [["21141","Man Made Fibre & Filament"],["21142","Yarn Manufacturing-II"],["21241","Fabric Manufacturing-II"],["21341","Wet Processing-I"],["21342","Sustainability in Textile Industry"],["21441","Apparel Manufacturing-I"],["26811","Basic Electronics"]],
  [["21151","Textile Testing & Quality Control-I"],["21251","Fabric Structure & Design"],["21351","Wet Processing-II"],["21451","Apparel Manufacturing-II"],["21452","Compliance in Textile Industry"],["21861","General Maintenance & Utility Service"]],
  [["21161","Textile Testing & Quality Control-II"],["21162","Advanced Yarn Manufacturing-I"],["21163","Spinning Process Control"],["21164","Textile Calculation"],["21165","Application of Computer in Yarn Manufacturing"],["25851","Principles of Marketing"],["29041","Environmental Studies"]],
  [["21171","Advanced Yarn Manufacturing-II"],["21172","Special Yarn Production"],["21173","Production Planning & Control"],["21862","Yarn Manufacturing Machinery and Maintenance"],["25842","Accounting & Cost Management"],["25852","Industrial Management"],["25853","Innovation & Entrepreneurship"]]]};
