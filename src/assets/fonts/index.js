const fontModules = import.meta.glob('./*.{ttf,otf}', {
    eager: true,
    query: '?url',
    import: 'default',
});

function normalize(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

const familyNames = {
    'indonesiana-truetypefont': 'Indonesiana TrueTypeFont',
    'pajarakan-studs-2': 'Pajarakan Studs 2',
    'sinerva': 'Sinerva',
    'aceh-darussalam': 'Aceh Darussalam',
    'antique-paleoindonesia': 'Antique Paleoindonesia',
    'awanika': 'Awanika',
    'bali-island': 'Bali Island',
    'balinese-family': 'Balinese Family',
    'batik-gangster': 'Batik Gangster',
    'bawor': 'Bawor',
    'belagak': 'Belagak',
    'belepotan': 'Belepotan',
    'breakable': 'Breakable',
    'cf-handsy-mood': 'CF Handsy Mood',
    'gurindam': 'Gurindam',
    'indonesiana-truetypefont-2': 'Indonesiana TrueTypeFont 2',
    'jawadwipa': 'Jawadwipa',
    'kabayan': 'Kabayan',
    'kemasyuran-jawa': 'Kemasyuran Jawa',
    'kerisdipa-demo': 'Kerisdipa',
    'ketoprak': 'Ketoprak',
    'kota-surabaya': 'Kota Surabaya',
    'lovely-bestie': 'Lovely Bestie',
    'mandalika-indonesia': 'Mandalika Indonesia',
    'nine-tails-inline': 'Nine Tails Inline',
    'pajarakan-studs': 'Pajarakan Studs',
    'pasar-atom': 'Pasar Atom',
    'qidung-swara-regular': 'Qidung Swara',
    'qidung-swara-italic': 'Qidung Swara',
    'springy-fancy': 'Springy Fancy',
    'sriwedari': 'Sriwedari',
    'uas-tipo': 'Uas Tipo',
    'upakarti': 'Upakarti',
    'wayang-jawa': 'Wayang Jawa',
    'yogyakarta-indonesia-italic': 'Yogyakarta Indonesia',
    'zamrud-khatulistiwa': 'Zamrud Khatulistiwa',
};

export const fontAssets = {};

for (const [path, url] of Object.entries(fontModules)) {
    const filename = path.split('/').pop();
    const stem = filename.replace(/\.[^/.]+$/, '');
    const stemKey = normalize(stem);
    const familyName = familyNames[stemKey] || stem.replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    const asset = {
        url,
        filename,
        familyName,
    };

    fontAssets[stemKey] = asset;
    fontAssets[normalize(familyName)] = asset;
}

export function getFontAssetByName(value) {
    return fontAssets[normalize(value)] || null;
}
