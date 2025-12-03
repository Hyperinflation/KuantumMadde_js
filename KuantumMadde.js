const readline = require('readline');

// Konsoldan girdi almak için ayar
const rl = readline.createInterface({
    input: process.stdin,   // Düzeltildi
    output: process.stdout  // Düzeltildi
});

// Yardımcı Fonksiyon: Kullanıcıdan soru sorup cevap bekleme
function soruSor(soru) {
    return new Promise(resolve => rl.question(soru, resolve));
}

// 1. ÖZEL HATA YÖNETİMİ
class KuantumCokusuException extends Error {
    constructor(id) {
        super(`DİKKAT! ${id} ID'li nesne çöktü! Patlama gerçekleşiyor!`);
        this.name = "KuantumCokusuException";
    }
}

// 2. TEMEL SINIF (En üstte olmalı!)
class KuantumNesnesi {
    constructor(id, stabilite, tehlike) {
        this.id = id;
        this._stabilite = stabilite; 
        this.tehlikeSeviyesi = tehlike;
    }

    get stabilite() {
        return this._stabilite;
    }

    set stabilite(value) {
        if (value > 100) this._stabilite = 100;
        else this._stabilite = value;

        if (this._stabilite <= 0) {
            throw new KuantumCokusuException(this.id);
        }
    }

    analizEt() {
        throw new Error("Bu metot alt sınıflar tarafından doldurulmalıdır!");
    }

    durumBilgisi() {
        return `ID: ${this.id} | Stabilite: %${this.stabilite.toFixed(2)} | Tehlike: ${this.tehlikeSeviyesi}`;
    }
}

// 3. ALT SINIFLAR (Temel sınıftan sonra gelmeli)
class VeriPaketi extends KuantumNesnesi {
    constructor(id) {
        super(id, 100, 1);
    }

    analizEt() {
        this.stabilite -= 5;
        console.log("Veri içeriği okundu.");
    }
}

class KaranlikMadde extends KuantumNesnesi {
    constructor(id) {
        super(id, 100, 5);
    }

    analizEt() {
        this.stabilite -= 15;
    }

    acilDurumSogutmasi() {
        this.stabilite += 50;
        console.log(`${this.id} soğutuldu.`);
    }
}

class AntiMadde extends KuantumNesnesi {
    constructor(id) {
        super(id, 100, 10);
    }

    analizEt() {
        this.stabilite -= 25;
        console.log("Evrenin dokusu titriyor...");
    }

    acilDurumSogutmasi() {
        this.stabilite += 50;
        console.log(`${this.id} soğutuldu.`);
    }
}

// 4. MAIN LOOP
async function main() {
    const envanter = [];

    try {
        while (true) {
            console.log("\n--- KUANTUM AMBARI KONTROL PANELİ ---");
            console.log("1. Yeni Nesne Ekle");
            console.log("2. Tüm Envanteri Listele");
            console.log("3. Nesneyi Analiz Et");
            console.log("4. Acil Durum Soğutması Yap");
            console.log("5. Çıkış");
            
            const secim = await soruSor("Seçiminiz: ");

            if (secim === "1") {
                const tur = Math.floor(Math.random() * 3);
                const id = Math.random().toString(36).substring(7).toUpperCase();
                
                let yeniNesne;
                if (tur === 0) {
                    yeniNesne = new VeriPaketi("VP-" + id);
                    console.log(`EKLENDİ -> ${yeniNesne.id} (VeriPaketi)`);
                } 
                else if (tur === 1) {
                    yeniNesne = new KaranlikMadde("KM-" + id);
                    console.log(`EKLENDİ -> ${yeniNesne.id} (KaranlikMadde)`);
                } 
                else {
                    yeniNesne = new AntiMadde("AM-" + id);
                    console.log(`EKLENDİ -> ${yeniNesne.id} (AntiMadde)`);
                }
                
                envanter.push(yeniNesne);
            }
            else if (secim === "2") {
                envanter.forEach(nesne => console.log(nesne.durumBilgisi()));
            }
            else if (secim === "3") {
                const girilenId = await soruSor("Analiz edilecek ID: ");
                const nesne = envanter.find(n => n.id === girilenId);

                if (nesne) {
                    nesne.analizEt();
                } else {
                    console.log("Nesne bulunamadı!");
                }
            }
            else if (secim === "4") {
                const girilenId = await soruSor("Soğutulacak ID: ");
                const nesne = envanter.find(n => n.id === girilenId);

                if (nesne) {
                    if (typeof nesne.acilDurumSogutmasi === 'function') {
                        nesne.acilDurumSogutmasi();
                    } else {
                        console.log("HATA: Bu nesne soğutulamaz! (Kritik Değil)");
                    }
                } else {
                    console.log("Nesne bulunamadı!");
                }
            }
            else if (secim === "5") {
                rl.close();
                break;
            }
        }
    } catch (e) {
        if (e.name === "KuantumCokusuException") {
            console.clear();
            console.log("\n**************************************");
            console.log("SİSTEM ÇÖKTÜ! TAHLİYE BAŞLATILIYOR...");
            console.log(e.message);
            console.log("**************************************");
            rl.close();
        } else {
            console.log("Bilinmeyen Hata:", e);
            rl.close();
        }
    }
}

main();