// Bangladesh Administrative Geo Data Service
// Open source API integration with https://bdapis.com and comprehensive offline fallback

export const FALLBACK_DIVISIONS = [
  { division: 'Dhaka', divisionbn: 'ঢাকা' },
  { division: 'Chattogram', divisionbn: 'চট্টগ্রাম' },
  { division: 'Rajshahi', divisionbn: 'রাজশাহী' },
  { division: 'Khulna', divisionbn: 'খুলনা' },
  { division: 'Barishal', divisionbn: 'বরিশাল' },
  { division: 'Sylhet', divisionbn: 'সিলেট' },
  { division: 'Rangpur', divisionbn: 'রংপুর' },
  { division: 'Mymensingh', divisionbn: 'ময়মনসিংহ' }
];

export const DHAKA_METRO_THANAS = [
  'Gulshan',
  'Banani',
  'Dhanmondi',
  'Uttara',
  'Mirpur',
  'Mohammadpur',
  'Badda',
  'Bashundhara',
  'Tejgaon',
  'Motijheel',
  'Khilkhet',
  'Rampura',
  'Khilgaon',
  'Paltan',
  'Shahbagh',
  'New Market',
  'Lalbagh',
  'Hazaribagh',
  'Jatrabari',
  'Wari',
  'Sutrapur',
  'Chawkbazar',
  'Biman Bandar',
  'Kafrul',
  'Cantonment',
  'Vatara',
  'Adabor',
  'Demra',
  'Savar',
  'Keraniganj',
  'Dhamrai',
  'Dohar',
  'Nawabganj'
];

export const FALLBACK_DISTRICTS = {
  Dhaka: [
    { district: 'Dhaka', districtbn: 'ঢাকা', upazilla: DHAKA_METRO_THANAS },
    { district: 'Gazipur', districtbn: 'গাজীপুর', upazilla: ['Gazipur Sadar', 'Kaliakair', 'Kaliganj', 'Kapasia', 'Sreepur', 'Tongi'] },
    { district: 'Narayanganj', districtbn: 'নারায়ণগঞ্জ', upazilla: ['Araihazar', 'Bandar', 'Narayanganj Sadar', 'Rupganj', 'Sonargaon'] },
    { district: 'Tangail', districtbn: 'টাঙ্গাইল', upazilla: ['Tangail Sadar', 'Basail', 'Bhuapur', 'Delduar', 'Ghatail', 'Gopalpur', 'Kalihati', 'Madhupur', 'Mirzapur', 'Nagarpur', 'Sakhipur', 'Dhanbari'] },
    { district: 'Faridpur', districtbn: 'ফরিদপুর', upazilla: ['Faridpur Sadar', 'Alfadanga', 'Bhanga', 'Boalmari', 'Charbhadrasan', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha'] },
    { district: 'Manikganj', districtbn: 'মানিকগঞ্জ', upazilla: ['Manikganj Sadar', 'Daulatpur', 'Ghior', 'Harirampur', 'Saturia', 'Shivalaya', 'Singair'] },
    { district: 'Munshiganj', districtbn: 'মুন্সীগঞ্জ', upazilla: ['Munshiganj Sadar', 'Gazaria', 'Lohajang', 'Sirajdikhan', 'Sreenagar', 'Tongibari'] },
    { district: 'Narsingdi', districtbn: 'নরসিংদী', upazilla: ['Narsingdi Sadar', 'Belabo', 'Monohardi', 'Palash', 'Raipura', 'Shibpur'] },
    { district: 'Gopalganj', districtbn: 'গোপালগঞ্জ', upazilla: ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'] },
    { district: 'Madaripur', districtbn: 'মাদারীপুর', upazilla: ['Madaripur Sadar', 'Kalkini', 'Rajoir', 'Shibchar'] },
    { district: 'Rajbari', districtbn: 'রাজবাড়ী', upazilla: ['Rajbari Sadar', 'Baliakandi', 'Goalandaghat', 'Pangsha', 'Kalukhali'] },
    { district: 'Shariatpur', districtbn: 'শরীয়তপুর', upazilla: ['Shariatpur Sadar', 'Bhedarganj', 'Damudya', 'Gosairhat', 'Naria', 'Zajira'] },
    { district: 'Kishoreganj', districtbn: 'কিশোরগঞ্জ', upazilla: ['Kishoreganj Sadar', 'Austagram', 'Bajitpur', 'Bhairab', 'Hossainpur', 'Itna', 'Karimganj', 'Katiadi', 'Kuliarchar', 'Mithamain', 'Nikli', 'Pakundia', 'Tarail'] }
  ],
  Chattogram: [
    { district: 'Chattogram', districtbn: 'চট্টগ্রাম', upazilla: ['Kotwali', 'Panchlaish', 'Double Mooring', 'Halishahar', 'Khulshi', 'Bakalia', 'Bayazid', 'Anwara', 'Banshkhali', 'Boalkhali', 'Chandanaish', 'Fatikchhari', 'Hathazari', 'Lohagara', 'Mirsharai', 'Patiya', 'Rangunia', 'Raozan', 'Sandwip', 'Satkania', 'Sitakunda'] },
    { district: 'Coxsbazar', districtbn: 'কক্সবাজার', upazilla: ['Coxsbazar Sadar', 'Chakaria', 'Kutubdia', 'Maheshkhali', 'Ramu', 'Teknaf', 'Ukhia', 'Pekua'] },
    { district: 'Cumilla', districtbn: 'কুমিল্লা', upazilla: ['Cumilla Adarsha Sadar', 'Cumilla Sadar Dakshin', 'Barura', 'Brahmanpara', 'Burichang', 'Chandina', 'Chauddagram', 'Daudkandi', 'Debidwar', 'Homna', 'Laksam', 'Meghna', 'Muradnagar', 'Nangalkot', 'Titas', 'Monohargonj'] },
    { district: 'Feni', districtbn: 'ফেনী', upazilla: ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Parshuram', 'Fulgazi', 'Sonagazi'] },
    { district: 'Brahmanbaria', districtbn: 'ব্রাহ্মণবাড়িয়া', upazilla: ['Brahmanbaria Sadar', 'Ashuganj', 'Akhaura', 'Bancharampur', 'Bijoynagar', 'Kasba', 'Nabinagar', 'Nasirnagar', 'Sarail'] },
    { district: 'Noakhali', districtbn: 'নোয়াখালী', upazilla: ['Noakhali Sadar', 'Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Senbagh', 'Sonaimuri', 'Subarnachar', 'Kabirhat'] },
    { district: 'Chandpur', districtbn: 'চাঁদপুর', upazilla: ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Haziganj', 'Kachua', 'Matlab Dakshin', 'Matlab Uttar', 'Shahrasti'] },
    { district: 'Lakshmipur', districtbn: 'লক্ষ্মীপুর', upazilla: ['Lakshmipur Sadar', 'Raipur', 'Ramganj', 'Ramgati', 'Kamalnagar'] },
    { district: 'Bandarban', districtbn: 'বান্দরবান', upazilla: ['Bandarban Sadar', 'Ali Kadam', 'Lama', 'Naikhongchhari', 'Rowangchhari', 'Ruma', 'Thanchi'] },
    { district: 'Rangamati', districtbn: 'রাঙ্গামাটি', upazilla: ['Rangamati Sadar', 'Bagaichhari', 'Barkal', 'Belaichhari', 'Juraichhari', 'Kaptai', 'Kawkhali', 'Langadu', 'Naniarchar', 'Rajasthali'] },
    { district: 'Khagrachhari', districtbn: 'খাগড়াছড়ি', upazilla: ['Khagrachhari Sadar', 'Dighinala', 'Lakshmichhari', 'Mahalchhari', 'Manikchhari', 'Matiranga', 'Panchhari', 'Ramgarh', 'Guimara'] }
  ],
  Sylhet: [
    { district: 'Sylhet', districtbn: 'সিলেট', upazilla: ['Sylhet Sadar', 'Balaganj', 'Beanibazar', 'Bishwanath', 'Companiganj', 'Fenchuganj', 'Golapganj', 'Gowainghat', 'Jaintiapur', 'Kanaighat', 'Zakiganj', 'Dakshin Surma', 'Osmani Nagar'] },
    { district: 'Moulvibazar', districtbn: 'মৌলভীবাজার', upazilla: ['Moulvibazar Sadar', 'Barlekha', 'Juri', 'Kamalganj', 'Kulaura', 'Rajnagar', 'Sreemangal'] },
    { district: 'Habiganj', districtbn: 'হবিগঞ্জ', upazilla: ['Habiganj Sadar', 'Ajmiriganj', 'Bahubal', 'Baniachong', 'Chunarughat', 'Lakhai', 'Madhabpur', 'Nabiganj', 'Sayestaganj'] },
    { district: 'Sunamganj', districtbn: 'সুনামগঞ্জ', upazilla: ['Sunamganj Sadar', 'Bishwamvarpur', 'Chhatak', 'Derai', 'Dharampasha', 'Dowarabazar', 'Jagannathpur', 'Jamalganj', 'Shantiganj', 'Sullah', 'Tahirpur'] }
  ],
  Rajshahi: [
    { district: 'Rajshahi', districtbn: 'রাজশাহী', upazilla: ['Boalia', 'Motihar', 'Rajpara', 'Shah Makhdum', 'Bagha', 'Bagmara', 'Charghat', 'Durgapur', 'Godagari', 'Mohanpur', 'Paba', 'Puthia', 'Tanore'] },
    { district: 'Bogura', districtbn: 'বগুড়া', upazilla: ['Bogura Sadar', 'Adamdighi', 'Dhunat', 'Dhupchanchia', 'Gabtali', 'Kahaloo', 'Nandigram', 'Sariakandi', 'Shajahanpur', 'Sherpur', 'Shibganj', 'Sonatala'] },
    { district: 'Pabna', districtbn: 'পাবনা', upazilla: ['Pabna Sadar', 'Atgharia', 'Bera', 'Bhangura', 'Chatmohar', 'Faridpur', 'Ishwardi', 'Santhia', 'Sujanagar'] },
    { district: 'Sirajganj', districtbn: 'সিরাজগঞ্জ', upazilla: ['Sirajganj Sadar', 'Belkuchi', 'Chauhali', 'Kamarkhanda', 'Kazipur', 'Raiganj', 'Shahjadpur', 'Tarash', 'Ullapara'] },
    { district: 'Natore', districtbn: 'নাটোর', upazilla: ['Natore Sadar', 'Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Singra', 'Naldanga'] },
    { district: 'Naogaon', districtbn: 'নওগাঁ', upazilla: ['Naogaon Sadar', 'Atrai', 'Badalgachhi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Sapahar'] },
    { district: 'Chapainawabganj', districtbn: 'চাঁপাইনবাবগঞ্জ', upazilla: ['Bholahat', 'Gomastapur', 'Nachole', 'Nawabganj Sadar', 'Shibganj'] },
    { district: 'Joypurhat', districtbn: 'জয়পুরহাট', upazilla: ['Joypurhat Sadar', 'Akkelpur', 'Kalai', 'Khetlal', 'Panchbibi'] }
  ],
  Khulna: [
    { district: 'Khulna', districtbn: 'খুলনা', upazilla: ['Khulna Sadar', 'Sonadanga', 'Khalishpur', 'Daulatpur', 'Khan Jahan Ali', 'Batiaghata', 'Dacope', 'Dumuria', 'Dighalia', 'Koyra', 'Paikgachha', 'Phultala', 'Rupsha', 'Terokhada'] },
    { district: 'Jashore', districtbn: 'যশোর', upazilla: ['Jashore Sadar', 'Abhaynagar', 'Bagherpara', 'Chaugachha', 'Jhikargachha', 'Keshabpur', 'Manirampur', 'Sharsha'] },
    { district: 'Kushtia', districtbn: 'কুষ্টিয়া', upazilla: ['Kushtia Sadar', 'Bheramara', 'Daulatpur', 'Khoksa', 'Kumarkhali', 'Mirpur'] },
    { district: 'Satkhira', districtbn: 'সাতক্ষীরা', upazilla: ['Satkhira Sadar', 'Assasuni', 'Debhata', 'Kalaroa', 'Kaliganj', 'Shyamnagar', 'Tala'] },
    { district: 'Bagerhat', districtbn: 'বাগেরহাট', upazilla: ['Bagerhat Sadar', 'Chitalmari', 'Fakirhat', 'Kachua', 'Mollahat', 'Mongla', 'Morrelganj', 'Rampal', 'Sarankhola'] },
    { district: 'Chuadanga', districtbn: 'চুয়াডাঙ্গা', upazilla: ['Chuadanga Sadar', 'Alamdanga', 'Damurhuda', 'Jibannagar'] },
    { district: 'Jhenaidah', districtbn: 'ঝিনাইদহ', upazilla: ['Jhenaidah Sadar', 'Harinakunda', 'Kaliganj', 'Kotchandpur', 'Maheshpur', 'Shailkupa'] },
    { district: 'Magura', districtbn: 'মাগুরা', upazilla: ['Magura Sadar', 'Mohammadpur', 'Shalikha', 'Sreepur'] },
    { district: 'Meherpur', districtbn: 'মেহেরপুর', upazilla: ['Meherpur Sadar', 'Gangni', 'Mujibnagar'] },
    { district: 'Narail', districtbn: 'নড়াইল', upazilla: ['Narail Sadar', 'Kalia', 'Lohagara'] }
  ],
  Barishal: [
    { district: 'Barishal', districtbn: 'বরিশাল', upazilla: ['Barishal Sadar', 'Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Gaurnadi', 'Hizla', 'Mehendiganj', 'Muladi', 'Wazirpur'] },
    { district: 'Bhola', districtbn: 'ভোলা', upazilla: ['Bhola Sadar', 'Burhanuddin', 'Char Fasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'] },
    { district: 'Jhalokati', districtbn: 'ঝালকাঠি', upazilla: ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'] },
    { district: 'Patuakhali', districtbn: 'পটুয়াখালী', upazilla: ['Patuakhali Sadar', 'Bauphal', 'Dashmina', 'Galachipa', 'Kalapara', 'Mirzaganj', 'Rangabali', 'Dumki'] },
    { district: 'Pirojpur', districtbn: 'পিরোজপুর', upazilla: ['Pirojpur Sadar', 'Bhandaria', 'Kawkhali', 'Mathbaria', 'Nazirpur', 'Nesarabad', 'Indurkani'] },
    { district: 'Barguna', districtbn: 'বরগুনা', upazilla: ['Barguna Sadar', 'Amtali', 'Bamna', 'Betagi', 'Patharghata', 'Taltali'] }
  ],
  Rangpur: [
    { district: 'Rangpur', districtbn: 'রংপুর', upazilla: ['Rangpur Sadar', 'Badarganj', 'Gangachhara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Taraganj'] },
    { district: 'Dinajpur', districtbn: 'দিনাজপুর', upazilla: ['Dinajpur Sadar', 'Birampur', 'Birganj', 'Biral', 'Bochaganj', 'Chirirbandar', 'Fulbari', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur'] },
    { district: 'Gaibandha', districtbn: 'গাইবান্ধা', upazilla: ['Gaibandha Sadar', 'Fulchhari', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Saghata', 'Sundarganj'] },
    { district: 'Kurigram', districtbn: 'কুড়িগ্রাম', upazilla: ['Kurigram Sadar', 'Bhurungamari', 'Char Rajibpur', 'Chilmari', 'Nageshwari', 'Phulbari', 'Rajarhat', 'Raomari', 'Ulipur'] },
    { district: 'Lalmonirhat', districtbn: 'লালমনিরহাট', upazilla: ['Lalmonirhat Sadar', 'Aditmari', 'Hatibandha', 'Kaliganj', 'Patgram'] },
    { district: 'Nilphamari', districtbn: 'নীলফামারী', upazilla: ['Nilphamari Sadar', 'Dimla', 'Domar', 'Jaldhaka', 'Kishoreganj', 'Saidpur'] },
    { district: 'Panchagarh', districtbn: 'পঞ্চগড়', upazilla: ['Panchagarh Sadar', 'Atwari', 'Boda', 'Debiganj', 'Tetulia'] },
    { district: 'Thakurgaon', districtbn: 'ঠাকুরগাঁও', upazilla: ['Thakurgaon Sadar', 'Baliadangi', 'Haripur', 'Pirganj', 'Ranisankail'] }
  ],
  Mymensingh: [
    { district: 'Mymensingh', districtbn: 'ময়মনসিংহ', upazilla: ['Mymensingh Sadar', 'Bhaluka', 'Dhobaura', 'Fulbaria', 'Gaffargaon', 'Gauripur', 'Haluaghat', 'Ishwarganj', 'Muktagachha', 'Nandail', 'Phulpur', 'Trishal', 'Tara Khanda'] },
    { district: 'Jamalpur', districtbn: 'জামালপুর', upazilla: ['Jamalpur Sadar', 'Baksiganj', 'Dewanganj', 'Islampur', 'Madarganj', 'Melandaha', 'Sarishabari'] },
    { district: 'Netrokona', districtbn: 'নেত্রকোণা', upazilla: ['Netrokona Sadar', 'Atpara', 'Barhatta', 'Durgapur', 'Kalmakanda', 'Kendua', 'Madan', 'Mohanganj', 'Purbadhala', 'Khaliajuri'] },
    { district: 'Sherpur', districtbn: 'শেরপুর', upazilla: ['Sherpur Sadar', 'Jhenaigati', 'Nakla', 'Nalitabari', 'Sreebardi'] }
  ]
};

// Cache for API responses to ensure super-fast subsequent requests
const apiCache = {
  divisions: null,
  divisionDistricts: {}
};

/**
 * Fetches all divisions from open-source API with fallback
 */
export async function fetchBangladeshDivisions() {
  if (apiCache.divisions) return apiCache.divisions;

  try {
    const res = await fetch('https://bdapis.com/api/v1.2/divisions', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        apiCache.divisions = data.data.map(d => ({
          division: d.division,
          divisionbn: d.divisionbn || ''
        }));
        return apiCache.divisions;
      }
    }
  } catch (err) {
    console.warn('bdapis.com divisions fetch fallback to local data:', err);
  }

  apiCache.divisions = FALLBACK_DIVISIONS;
  return FALLBACK_DIVISIONS;
}

/**
 * Fetches districts and upazillas for a specific division
 */
export async function fetchBangladeshDistrictsByDivision(divisionName) {
  if (!divisionName) return [];

  // Normalize division name (e.g., 'Dhaka', 'Chattogram')
  const matchedKey = Object.keys(FALLBACK_DISTRICTS).find(
    k => k.toLowerCase() === divisionName.toLowerCase()
  ) || divisionName;

  if (apiCache.divisionDistricts[matchedKey]) {
    return apiCache.divisionDistricts[matchedKey];
  }

  try {
    const res = await fetch(`https://bdapis.com/api/v1.2/division/${encodeURIComponent(divisionName.toLowerCase())}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const json = await res.json();
      if (json && Array.isArray(json.data) && json.data.length > 0) {
        const districts = json.data.map(d => {
          let upazillas = Array.isArray(d.upazilla) ? [...d.upazilla] : [];
          // Ensure Dhaka city prime thanas are included
          if (d.district.toLowerCase() === 'dhaka') {
            const combined = Array.from(new Set([...DHAKA_METRO_THANAS, ...upazillas]));
            upazillas = combined;
          }
          return {
            district: d.district,
            districtbn: d.districtbn || '',
            upazilla: upazillas
          };
        });

        apiCache.divisionDistricts[matchedKey] = districts;
        return districts;
      }
    }
  } catch (err) {
    console.warn(`bdapis.com fetch for division ${divisionName} fallback:`, err);
  }

  const fallback = FALLBACK_DISTRICTS[matchedKey] || [];
  apiCache.divisionDistricts[matchedKey] = fallback;
  return fallback;
}
