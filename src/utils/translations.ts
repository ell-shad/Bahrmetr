export type Language = 'az' | 'tr' | 'en';

export interface TranslationSet {
  appName: string;
  badge: string;
  title1: string;
  title2: string;
  subtitle: string;
  poemInputHeader: string;
  poemInputSub: string;
  liveAnalysisActive: string;
  presetsTitle: string;
  textareaPlaceholder: string;
  textareaHelper: string;
  lineCount: string;
  resetButton: string;
  dominantBahrHeader: string;
  dominantBahrNameSuffix: string;
  compositeIndex: string;
  avgAccuracy: string;
  dominantBahrDescription: string;
  identifiedClassicalMeterTemplates: string;
  alternativeHighPrecisionMeter: string;
  alternativeHighPrecisionDescription: string;
  totalLinesCount: string;
  avgSimilarityWeight: string;
  bahrDistributionTitle: string;
  averageSimilarityPct: string;
  detailedAnalysisTitle: string;
  lineLabel: string;
  syllablesClassification: string;
  syllablesCountSuffix: string;
  dbMatchingTitle: string;
  exactLineMatchBadge: string;
  qelibFormulaLabel: string;
  alternativeLabel: string;
  noExactMatchTitle: string;
  noExactMatchDesc: string;
  closestClassicalTemplatesTitle: string;
  matchPercentageSuffix: string;
  templateLabel: string;
  yourLineLabel: string;
  openSyllableLabel: string;
  closedSyllableLabel: string;
  differenceLabel: string;
  noPoemTitle: string;
  noPoemDesc: string;
  clearTooltip: string;
  infoButton: string;
  infoTitle: string;
  infoText: string;
  closeButton: string;
}

export const BEHR_LANG_MAP: Record<Language, Record<string, string>> = {
  az: {
    'hazac': 'Həzəc',
    'ramal': 'Rəməl',
    'mutaqarib': 'Mütəqarib',
    'racaz': 'Rəcəz',
    'kamil': 'Kamil',
    'munsarih': 'Münsərih',
    'muqtazab': 'Müqtəzəb',
    'sari': 'Səri',
    'khafif': 'Xəfif',
    'muctas': 'Müctəs',
    'mutedarik': 'Mütədarik',
    'muzare': 'Müzare'
  },
  tr: {
    'hazac': 'Hecez',
    'ramal': 'Remel',
    'mutaqarib': 'Mütekarib',
    'racaz': 'Recez',
    'kamil': 'Kamil',
    'munsarih': 'Münserih',
    'muqtazab': 'Müktezeb',
    'sari': 'Seri',
    'khafif': 'Hafif',
    'muctas': 'Müctes',
    'mutedarik': 'Mütedarik',
    'muzare': 'Müzare'
  },
  en: {
    'hazac': 'Hazaj',
    'ramal': 'Ramal',
    'mutaqarib': 'Mutaqarib',
    'racaz': 'Rajaz',
    'kamil': 'Kamil',
    'munsarih': 'Munsarih',
    'muqtazab': 'Muqtadab',
    'sari': 'Sari',
    'khafif': 'Khafif',
    'muctas': 'Mujtas',
    'mutedarik': 'Mutadarik',
    'muzare': 'Muzare'
  }
};

export const TRANSLATIONS: Record<Language, TranslationSet> = {
  az: {
    appName: "Bahrmetr",
    badge: "Klassik nəzm ədəbiyyatında istifadə edilən Əruz vəzninin bəhrlərinin tapılması",
    title1: "Əruz Vəzni Ölçən ",
    title2: "Bahrmetr",
    subtitle: "Şeirinizin bəhrini müəyyən edin. Bütöv bir şeiri - qəzəli daxil edərək uyğun bəhri tapa bilərsiniz.",
    poemInputHeader: "Şeir Mətni",
    poemInputSub: "İstədiyiniz sayda sətir daxil edin. Təhlil siz yazdıqca real vaxtda dərhal yenilənir.",
    liveAnalysisActive: "Canlı Təhlil Aktivdir",
    presetsTitle: "Klassik Şeir Nümunələri (Sınaq üçün klikləyin):",
    textareaPlaceholder: "Şeir sətirlərini bura daxil edin...",
    textareaHelper: "",
    lineCount: "Sətir sayı:",
    resetButton: "Sıfırla",
    dominantBahrHeader: "Ən uyğun bəhr",
    dominantBahrNameSuffix: " bəhri",
    compositeIndex: "Kompleks İndeks",
    avgAccuracy: "Orta Dəqiqlik",
    dominantBahrDescription: "Şeirdə daxil edilən misraların {percentage}%-i ({count} / {totalLines} sətir) bu bəhr ilə üst-üstə düşür.",
    identifiedClassicalMeterTemplates: "Ən uyğun klassik vəzn qəlibi:",
    alternativeHighPrecisionMeter: "Alternativ Yüksək Dəqiqlikli Bəhr",
    alternativeHighPrecisionDescription: "Sətir sayı az olsa da, {bahrName} bəhri bu misralarda daha yüksək orta uyğunluq ({score}%) göstərir.",
    totalLinesCount: "Ümumi misra sayı:",
    avgSimilarityWeight: "Orta uyğunluq çəkisi:",
    bahrDistributionTitle: "Bəhrlərin Paylanması",
    averageSimilarityPct: "orta {score}% uyğunluq",
    detailedAnalysisTitle: "Hər Misra üzrə Ətraflı Təhlil (Sətir təhlili)",
    lineLabel: "{idx}-ci Misra",
    syllablesClassification: "Hecaların Təsnifatı və Ritmi",
    syllablesCountSuffix: "{count} heca",
    dbMatchingTitle: "Verilənlər Bazası Uyğunluğu",
    exactLineMatchBadge: "⭐ 100% Tam Misra Uyğunluğu",
    qelibFormulaLabel: "Qəlib formulu:",
    alternativeLabel: "Alternativ:",
    noExactMatchTitle: "Tam misra uyğunluğu tapılmadı",
    noExactMatchDesc: "Bu misranın hərfi strukturu birbaşa sətir cədvəlində eynilik təşkil etmədi. Aşağıda ən yaxın ritm vəzninə malik klassik əruz qəlibləri təqdim olunmuşdur.",
    closestClassicalTemplatesTitle: "Ən Yaxın Qəliblər",
    matchPercentageSuffix: "{score}% Uyğunluq",
    templateLabel: "Qəlib:",
    yourLineLabel: "Sizin:",
    openSyllableLabel: "Açıq",
    closedSyllableLabel: "Qapalı",
    differenceLabel: "Fərqlilik / İmalə / Zihaf",
    noPoemTitle: "Şeir mətni daxil edilməyib",
    noPoemDesc: "Zəhmət olmasa, yuxarıdakı sahəyə şeir sətirləri daxil edin və ya klassik nümunələrdən birini seçin. Canlı təhlil nəticələri dərhal burada görünəcəkdir.",
    clearTooltip: "Bütün mətni təmizləyin",
    infoButton: "Məlumat",
    infoTitle: "Bahrmetr haqqında",
    infoText: "Bahrmetr proqramı əruz vəzninin bəhrlərinin tapılmasında istifadə üçün nəzərdə tutulub. Daxil edilən misra sayı artdıqca, nəticənin dəqiqliyi də artır. Proqram hər hansı süni intellekt və ya öyrədilmiş sistemlə bağlı deyil. Düz məntiq alqoritmi vasitəsi ilə, daxil edilmiş misralar üzərindən verilənlər bazasında axtarış edilib və ən uyğun nəticə göstərilir.",
    closeButton: "Bağla"
  },
  tr: {
    appName: "Bahrmetr",
    badge: "Azerbaycan Klasik Poetik Prosodisi ve Canlı Analizi",
    title1: "Aruz Vezni Ölçer ",
    title2: "Bahrmetr",
    subtitle: "Şiirinizin ritmini, veznini ve bahrini belirleyin. Bütün bir gazeli veya rubaiyi girerek şiirsel ritmin baskın özelliklerini anında (canlı) keşfedin.",
    poemInputHeader: "Şiir Metni (Bütün Şiir)",
    poemInputSub: "İstediğiniz sayıda satır girin. Analiz siz yazdıkça gerçek zamanlı olarak anında güncellenir.",
    liveAnalysisActive: "Canlı Analiz Aktiftir",
    presetsTitle: "Klasik Şiir Örnekleri (Denemek için tıklayın):",
    textareaPlaceholder: "Şiir satırlarını buraya girin...",
    textareaHelper: "Şiir metni büyüdükçe dahili kaydırma çubuğu ile rahatça ayarlanır.",
    lineCount: "Satır sayısı:",
    resetButton: "Sıfırla",
    dominantBahrHeader: "Baskın Vezin / Bahr",
    dominantBahrNameSuffix: " bahri",
    compositeIndex: "Kompleks İndeks",
    avgAccuracy: "Ortalama Doğruluk",
    dominantBahrDescription: "Şiirde girilen mısraların %{percentage}'si ({count} / {totalLines} satır) bu bahr ile uyuşuyor.",
    identifiedClassicalMeterTemplates: "En uygun klasik vezin kalıbı:",
    alternativeHighPrecisionMeter: "Alternatif Yüksek Doğruluklu Vezin",
    alternativeHighPrecisionDescription: "Satır sayısı az olsa da, {bahrName} bahri bu mısralarda daha yüksek ortalama uyumluluk (%{score}) gösteriyor. Bu, şiirin bazı kısımlarında vezin farklılığına işaret edebilir.",
    totalLinesCount: "Toplam satır sayısı:",
    avgSimilarityWeight: "Ortalama uyumluluk ağırlığı:",
    bahrDistributionTitle: "Bahrlerin Dağılımı (Distribution)",
    averageSimilarityPct: "ortalama %{score} uyumluluk",
    detailedAnalysisTitle: "Her Mısra için Detaylı Analiz (Satır analizi)",
    lineLabel: "{idx}. Mısra",
    syllablesClassification: "Hecelerin Sınıflandırılması ve Ritmi",
    syllablesCountSuffix: "{count} hece",
    dbMatchingTitle: "Veritabanı Uyumluluğu (Exact Matching)",
    exactLineMatchBadge: "⭐ %100 Tam Mısra Uyumluluğu",
    qelibFormulaLabel: "Kalıp formülü:",
    alternativeLabel: "Alternatif:",
    noExactMatchTitle: "Tam mısra uyumluluğu bulunamadı",
    noExactMatchDesc: "Bu mısranın harf yapısı veritabanı ile birebir eşleşmedi. Aşağıda en yakın ritme sahip klasik aruz kalıpları listelenmiştir.",
    closestClassicalTemplatesTitle: "En Yakın Klasik Kalıplar (Similarity Matches)",
    matchPercentageSuffix: "%{score} Uyumluluk",
    templateLabel: "Kalıp:",
    yourLineLabel: "Sizin:",
    openSyllableLabel: "Açık",
    closedSyllableLabel: "Kapalı",
    differenceLabel: "Farklılık / İmale / Zihaf",
    noPoemTitle: "Şiir metni girilmemiş",
    noPoemDesc: "Lütfen yukarıdaki alana şiir satırları girin veya klasik örneklerden birini seçin. Canlı analiz sonuçları hemen burada görünecektir.",
    clearTooltip: "Tüm metni temizle",
    infoButton: "Bilgi",
    infoTitle: "Bahrmetr Hakkında",
    infoText: "Bahrmetr programı aruz vezni bahrlerinin bulunmasında kullanılmak üzere tasarlanmıştır. Girilen mısra sayısı arttıkça, sonucun doğruluğu da artar. Program herhangi bir yapay zeka veya eğitilmiş sistemle bağlantılı değildir. Doğrudan mantık algoritması vasıtasıyla, girilen mısralar üzerinden veri tabanında arama yapılır ve en uygun sonuç gösterilir.",
    closeButton: "Kapat"
  },
  en: {
    appName: "Bahrmetr",
    badge: "Azerbaijani Classical Poetic Prosody & Live Analysis",
    title1: "Aruz Prosody Meter ",
    title2: "Bahrmetr",
    subtitle: "Determine the rhythm, meter, and bahr of your poetry. Enter a whole ghazal or rubai to instantly detect the dominant patterns of poetic meter.",
    poemInputHeader: "Poem Text (Complete Poem)",
    poemInputSub: "Enter as many lines as you wish. Analysis updates dynamically in real-time as you type.",
    liveAnalysisActive: "Live Analysis Active",
    presetsTitle: "Classical Poem Samples (Click to test):",
    textareaPlaceholder: "Enter poem lines here...",
    textareaHelper: "The field adjusts with an internal scroll bar as the poem grows.",
    lineCount: "Line count:",
    resetButton: "Reset",
    dominantBahrHeader: "Dominant Meter / Bahr",
    dominantBahrNameSuffix: " bahr",
    compositeIndex: "Composite Index",
    avgAccuracy: "Average Accuracy",
    dominantBahrDescription: "{percentage}% of the entered lines ({count} / {totalLines} lines) match this bahr.",
    identifiedClassicalMeterTemplates: "Most suitable classical meter template:",
    alternativeHighPrecisionMeter: "Alternative High-Precision Meter",
    alternativeHighPrecisionDescription: "Although it has fewer lines, the {bahrName} bahr shows a higher average match ({score}%) in these lines. This might indicate stylistic or rhythmic shifts in some lines.",
    totalLinesCount: "Total lines count:",
    avgSimilarityWeight: "Average similarity weight:",
    bahrDistributionTitle: "Bahr Distribution",
    averageSimilarityPct: "average {score}% match",
    detailedAnalysisTitle: "Detailed Analysis per Line",
    lineLabel: "Line {idx}",
    syllablesClassification: "Syllable Classification & Rhythm",
    syllablesCountSuffix: "{count} syllables",
    dbMatchingTitle: "Database Verification (Exact Matching)",
    exactLineMatchBadge: "⭐ 100% Exact Line Match",
    qelibFormulaLabel: "Template formula:",
    alternativeLabel: "Alternative:",
    noExactMatchTitle: "No exact line match found",
    noExactMatchDesc: "The exact structure of this line was not found in our database index. The closest classical patterns are displayed below.",
    closestClassicalTemplatesTitle: "Closest Classical Templates (Similarity Matches)",
    matchPercentageSuffix: "{score}% Match",
    templateLabel: "Template:",
    yourLineLabel: "Your line:",
    openSyllableLabel: "Open",
    closedSyllableLabel: "Closed",
    differenceLabel: "Difference / Imalah / Zihaf",
    noPoemTitle: "No poem text entered",
    noPoemDesc: "Please type or paste some verses in the field above, or click on a classical sample. Your live analysis results will appear here immediately.",
    clearTooltip: "Clear all text",
    infoButton: "About",
    infoTitle: "About Bahrmetr",
    infoText: "The Bahrmetr program is designed to identify the bahrs of the aruz meter. As the number of entered lines increases, the accuracy of the result increases. The program is not connected to any artificial intelligence or trained model. It uses a direct logic algorithm to search the database based on the entered lines and display the most suitable result.",
    closeButton: "Close"
  }
};

export const PRESETS_BY_LANG: Record<Language, { title: string; text: string }[]> = {
  az: [
    {
      title: "Məhəmməd Füzuli — Məni candan usandırdı",
      text: "Məni candan usandırdı, cəfadan yar usanmazmı?\nFələklər yandı ahimdən, muradım şəmi yanmazmı?\nQamu bimarinə canan dəvayi-dərd edər ehsan,\nNeçün qılman mənə dərman, məni bimar sanmazmı?"
    },
    {
      title: "İmadəddin Nəsimi — Sığmazam",
      text: "Məndə sığar iki cahan, mən bu cahana sığmazam,\nGövhəri-laməkan mənəm, kövnü məkana sığmazam.\nƏrşlə fərşü kafü nun məndə tapıldı cümlə rəvn,\nKəs sözünü və əbşəm ol, şərhi-bəyana sığmazam."
    },
    {
      title: "Şah İsmayıl Xətai — Gəl, rəhim et",
      text: "Həsrətindən xəstə düşdüm, gəl, rəhim et, canım oyna,\nSən gələndə şad oluban, cismi-viranım oyna.\nSurəti-gülzarını mən görmüşəm yuxuda, yar,\nVəslinin eşqi ilə hər dəm ürək, canım oyna."
    },
    {
      title: "Seyid Əzim Şirvani — Guş qıl",
      text: "Guş qıl, ey ki, bilirsən özünü insan, ulan,\nYaxşı bəsirətlə bax, ey bəşər, ey can, ulan!\nÖmrünü bihudə yerə sən niyə rüsvay edirsən,\nSərf elə elmin yoluna, canını qurban, ulan!"
    }
  ],
  tr: [
    {
      title: "Yahyâ Kemâl — Sessiz Gemi",
      text: "Artık demir almak günü gelmişse zamandan,\nMeçhule giden bir gemi kalkar bu limandan.\nHiç yolcusu yokmuş gibi sessizce alır yol,\nSallanmaz o kalkışta ne mendil ne de bir kol."
    },
    {
      title: "Mehmet Âkif Ersoy — İstiklâl Marşı",
      text: "Korkma, sönmez bu şafaklarda yüzen al sancak;\nSönmeden yurdumun üstünde tüten en son ocak.\nO benim milletimin yıldızıdır, parlayacak;\nO benimdir, o benim milletimindir ancak."
    },
    {
      title: "Fuzûlî — Su Kasidesi",
      text: "Saçma ey göz eşkden gönlümdeki odlara su,\nKim bu denlü dutuşan odlara kılmaz çâre su.\nÂb-gûndur günbed-i devvâr rengi bilmezem,\nYâ muhît olmuş gözümden günbed-i devvâra su."
    }
  ],
  en: [
    {
      title: "Muhammad Fuzuli (Original Azerbaijani) — Can Cannot Be Weary",
      text: "Məni candan usandırdı, cəfadan yar usanmazmı?\nFələklər yandı ahimdən, muradım şəmi yanmazmı?\nQamu bimarinə canan dəvayi-dərd edər ehsan,\nNeçün qılman mənə dərman, məni bimar sanmazmı?"
    },
    {
      title: "Imadaddin Nasimi (Original) — Both Worlds Fit in Me",
      text: "Məndə sığar iki cahan, mən bu cahana sığmazam,\nGövhəri-laməkan mənəm, kövnü məkana sığmazam.\nƏrşlə fərşü kafü nun məndə tapıldı cümlə rəvn,\nKəs sözünü və əbşəm ol, şərhi-bəyana sığmazam."
    }
  ]
};
