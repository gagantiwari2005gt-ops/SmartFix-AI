S = "https://www.samsung.com/in/support/"
# Short, independently written summaries. These are web guides, not manufacturer PDFs.
guides = [
    (
        "Samsung",
        "Phone",
        "Galaxy phones",
        "Battery drain",
        S
        + "mobile-devices/what-to-do-when-your-samsung-galaxy-device-battery-drains-faster/",
        [
            "Open Settings → Battery. Tap the battery graph to check which apps use the most energy.",
            "Look at background usage limits for rarely used apps. Sleeping apps may deliver fewer notifications.",
            "Try Power saving mode if you need the remaining charge to last longer.",
        ],
        [
            "Settings → Battery में ग्राफ़ खोलकर ज़्यादा बैटरी खर्च करने वाले ऐप देखें।",
            "कम इस्तेमाल वाले ऐप की बैकग्राउंड सीमा जाँचें। स्लीप मोड से सूचनाएँ कम आ सकती हैं।",
            "चार्ज बचाने के लिए पावर सेविंग चालू करके देखें।",
        ],
        [
            "Settings → Battery mein graph kholo aur sabse zyada battery use karne wale apps dekho.",
            "Kam use hone wale apps ki background limits check karo. Sleep mode se notifications kam aa sakte hain.",
            "Charge bachane ke liye Power saving mode try karo.",
        ],
    ),
    (
        "Samsung",
        "TV",
        "Smart TVs",
        "No sound",
        S + "tv-audio-video/diagnose-sound-issues-using-sound-test-on-samsung-tv/",
        [
            "Find Self Diagnosis in the TV support settings. Menu names vary by model.",
            "Run Sound Test. Listen for the test audio and answer the on-screen question.",
            "If the test is silent too, contact Samsung support.",
        ],
        [
            "टीवी की सपोर्ट सेटिंग में Self Diagnosis खोजें। मेन्यू मॉडल के अनुसार बदलता है।",
            "Sound Test चलाएँ और आवाज़ सुनकर स्क्रीन पर जवाब दें।",
            "टेस्ट में भी आवाज़ नहीं आए तो Samsung सपोर्ट से संपर्क करें।",
        ],
        [
            "TV ki Support settings mein Self Diagnosis dhoondo. Menu model par depend karta hai.",
            "Sound Test chalao aur audio sunkar screen par jawab do.",
            "Test mein bhi awaaz nahi aayi toh Samsung support se baat karo.",
        ],
    ),
    (
        "Samsung",
        "Laundry",
        "Washing machines",
        "UB / UE error",
        S + "home-appliances/how-to-fix-ue-ub-error-in-samsung-washing-machine/",
        [
            "UB or UE indicates an uneven load. Wait until the drum stops and the door unlocks normally.",
            "Spread the laundry evenly and reduce an oversized load.",
            "Check that the machine sits level and stable before trying the spin cycle again.",
        ],
        [
            "UB या UE का मतलब है कपड़ों का भार असंतुलित है। ड्रम रुकने और दरवाज़ा अपने आप खुलने तक प्रतीक्षा करें।",
            "कपड़ों को बराबर फैलाएँ और अतिरिक्त कपड़े निकालें।",
            "स्पिन दोबारा चलाने से पहले मशीन समतल और स्थिर होनी चाहिए।",
        ],
        [
            "UB ya UE ka matlab load uneven hai. Drum rukne aur door unlock hone ka wait karo.",
            "Kapde barabar phailao aur extra load kam karo.",
            "Spin dobara chalane se pehle machine level aur stable honi chahiye.",
        ],
    ),
    (
        "Apple",
        "Phone",
        "iPhone",
        "Battery drain",
        "https://support.apple.com/en-in/120745",
        [
            "Open Settings → Battery and look for suggested changes.",
            "Reduce excessive display brightness or use automatic brightness.",
            "Try Low Power Mode to conserve charge.",
        ],
        [
            "Settings → Battery में सुझाव देखें।",
            "स्क्रीन की चमक कम करें या ऑटो ब्राइटनेस आज़माएँ।",
            "चार्ज बचाने के लिए Low Power Mode आज़माएँ।",
        ],
        [
            "Settings → Battery mein suggestions dekho.",
            "Brightness kam karo ya auto-brightness try karo.",
            "Low Power Mode se charge bachao.",
        ],
    ),
    (
        "realme",
        "Phone",
        "realme phones",
        "Battery drain",
        "https://www.realme.com/in/support/kw/doc/2053300?queryId=",
        [
            "Open Settings → Battery.",
            "Enable Power saving mode and check how long the charge lasts.",
        ],
        [
            "Settings → Battery खोलें।",
            "Power saving mode चालू करें और बैटरी की अवधि जाँचें।",
        ],
        [
            "Settings → Battery kholo.",
            "Power saving mode on karke dekho charge kitni der chalta hai.",
        ],
    ),
]
guides += [
    (
        "Dell",
        "Laptop",
        "Windows laptops",
        "No sound",
        "https://www.dell.com/support/contents/en-us/article/product-support/self-support-knowledgebase/audio-and-speakers/speakers-and-headphones",
        [
            "Check the selected sound output and its volume in Windows.",
            "Run the audio troubleshooter for the output device.",
        ],
        [
            "Windows में चुना हुआ ऑडियो आउटपुट और वॉल्यूम देखें।",
            "आउटपुट के लिए ऑडियो ट्रबलशूटर चलाएँ।",
        ],
        [
            "Windows mein sound output aur volume check karo.",
            "Output device ka audio troubleshooter chalao.",
        ],
    ),
    (
        "LG",
        "Fridge",
        "Refrigerators",
        "Weak cooling",
        "https://www.lg.com/us/support/help-library/if-your-lg-refrigerator-is-not-cold-enough--20155457094933",
        [
            "Look for food blocking the cold air vents.",
            "Leave space for air circulation instead of packing shelves tightly.",
        ],
        [
            "देखें कि सामान ने हवा के रास्ते बंद तो नहीं किए।",
            "हवा के लिए सामान के बीच जगह छोड़ें।",
        ],
        [
            "Check karo ki air vents block toh nahi hain.",
            "Shelves mein hawa ke liye gap rakho.",
        ],
    ),
    (
        "Sony",
        "Audio",
        "Bluetooth headphones",
        "Bluetooth pairing",
        "https://www.sony.com/electronics/support/audio-video-headphones/articles/00006995",
        [
            "Use the pairing procedure for your headphone model.",
            "Open Bluetooth on the source device and choose your headphones.",
        ],
        [
            "अपने हेडफ़ोन मॉडल का पेयरिंग मोड चालू करें।",
            "फ़ोन के Bluetooth में अपने हेडफ़ोन चुनें।",
        ],
        [
            "Apne model ka pairing mode on karo.",
            "Phone ki Bluetooth list se headphones select karo.",
        ],
    ),
    (
        "Xiaomi",
        "Phone",
        "Xiaomi phones",
        "Battery drain",
        "https://www.mi.com/global/support/faq/details/KA-257450/",
        [
            "Reduce screen brightness to lower battery drain.",
            "After an update, check whether battery usage settles once background work finishes.",
        ],
        [
            "स्क्रीन की चमक कम करें।",
            "अपडेट के बाद बैकग्राउंड का काम पूरा होने पर बैटरी दोबारा जाँचें।",
        ],
        [
            "Screen brightness kam karo.",
            "Update ke baad background work complete hone par battery usage phir dekho.",
        ],
    ),
    (
        "OnePlus",
        "Phone",
        "Nord N20 5G",
        "Battery saver",
        "https://service.oneplus.com/content/dam/support/user-manuals/common/OnePlus_Nord_N20_5G_User_Manual_EN.pdf#page=59",
        [
            "Look in Settings → Battery for power saving.",
            "Some background functionality may be limited when enabled.",
        ],
        [
            "Settings → Battery में पावर सेविंग देखें।",
            "इससे कुछ बैकग्राउंड सुविधाएँ सीमित हो सकती हैं।",
        ],
        [
            "Settings → Battery mein Power saving dekho.",
            "Kuch background features limit ho sakte hain.",
        ],
    ),
    (
        "Oppo",
        "Phone",
        "OPPO phones",
        "Battery saver",
        "https://support.oppo.com/in/answer/?aid=2239893",
        [
            "If available, use Super Power Saving when you only need essential functions."
        ],
        ["यदि उपलब्ध हो तो सिर्फ़ ज़रूरी काम के लिए Super Power Saving इस्तेमाल करें।"],
        ["Agar available hai toh basic use ke liye Super Power Saving try karo."],
    ),
    (
        "HP",
        "Laptop",
        "Windows laptops",
        "Function keys",
        "https://support.hp.com/us-en/document/ish_4429744-4429852-16",
        [
            "If a keyboard shortcut icon does not work directly, try holding Fn while pressing the marked key."
        ],
        ["शॉर्टकट कुंजी नहीं चली तो Fn दबाकर उसके साथ चिह्न वाली कुंजी दबाएँ।"],
        ["Shortcut key kaam na kare toh Fn hold karke icon wali key dabao."],
    ),
    (
        "Vivo",
        "Phone",
        "Vivo phones",
        "Take a screenshot",
        "https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1785307864115/8d576394902ae52d05c9dd06148bc502.pdf",
        [
            "For a screenshot on supported phones, briefly press Power and Volume Down together."
        ],
        ["स्क्रीनशॉट के लिए पावर और वॉल्यूम डाउन एक साथ थोड़ी देर दबाएँ।"],
        ["Screenshot ke liye Power aur Volume Down ek saath briefly press karo."],
    ),
]
