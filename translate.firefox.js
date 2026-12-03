let translatorPromise = null;

async function loadTranslator() {
    const {pipeline, env} = await import(chrome.runtime.getURL("lib/transformers/transformers.min.js"));
    env.allowLocalModels = false;
    env.backends.onnx.wasm.wasmPaths = chrome.runtime.getURL("lib/transformers/");
    env.backends.onnx.wasm.numThreads = 1;
    return pipeline("translation", "Xenova/opus-mt-ja-en");
}

window.translateText = async (text) => {
    if(!translatorPromise)
        translatorPromise = loadTranslator();
    const translator = await translatorPromise;
    const out = await translator(text);
    return out[0].translation_text;
};
