let snapSdkPromise;

export function loadMidtransSnap(clientKey, isProduction) {
    if (window.snap?.pay) return Promise.resolve();
    if (snapSdkPromise) return snapSdkPromise;
    snapSdkPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';
        script.dataset.clientKey = clientKey;
        script.async = true;
        script.onload = () => window.snap?.pay
            ? resolve()
            : reject(new Error('Midtrans Snap SDK did not initialize.'));
        script.onerror = () => reject(new Error('Midtrans Snap SDK could not be loaded.'));
        document.head.appendChild(script);
    }).catch((error) => {
        snapSdkPromise = null;
        throw error;
    });
    return snapSdkPromise;
}
