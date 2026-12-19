import ApiServices from '@/core/services/ApiService';
import { ApiEndpoints } from '@/core/utils/url_api';

const objectIdPattern = /^[a-f\d]{24}$/i;

class FontDownloadApi {
    async downloadFamily(fontId, index, filename) {
        if (
            typeof fontId !== 'string' ||
            !objectIdPattern.test(fontId) ||
            !Number.isInteger(index) ||
            index < 0 ||
            index > 7 ||
            typeof filename !== 'string' ||
            !filename.trim()
        ) {
            throw new TypeError('Valid font download details are required.');
        }

        const response = await ApiServices.get(
            ApiEndpoints.fontFamilyFile(fontId, index),
            { responseType: 'blob', timeout: 60_000 },
        );
        if (!(response.data instanceof Blob) || response.data.size === 0) {
            throw new TypeError('The font download API returned an invalid file.');
        }

        const url = URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename.replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/g, '-');
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

export default new FontDownloadApi();
