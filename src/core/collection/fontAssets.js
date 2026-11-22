import { fontAssets, getFontAssetByName } from '@/assets/fonts/index.js';

function normalize(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function getFontAsset(fontOrId) {
    if (fontOrId && typeof fontOrId === 'object') {
        const candidates = [
            fontOrId.fontFamily,
            fontOrId.name,
            fontOrId.slug,
        ];

        for (const candidate of candidates) {
            const asset = getFontAssetByName(candidate);
            if (asset) return asset;

            const normalizedCandidate = normalize(candidate);
            if (fontAssets[normalizedCandidate]) return fontAssets[normalizedCandidate];
        }
        return null;
    }

    const normalizedId = normalize(fontOrId);
    return fontAssets[normalizedId] || null;
}

export { fontAssets };
