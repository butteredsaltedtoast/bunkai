const ready = new Promise(resolve => {
    kuromoji.builder({dicPath: "lib/dict"}).build(async (err, t) => {
        if(err) {
            console.error(err);
            return;
        }
        await loadDict();
        await loadNgram();
        await loadExamples();
        resolve(t);
    });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if(msg.type === "ANALYZE_TEXT") {
        ready.then(t => sendResponse({result: analyzeWith(t, msg.text)}));
        return true;
    }
    if(msg.type === "TRANSLATE") {
        ready.then(async t => {
            try {
                const hasKanji = /[一-龯]/.test(msg.text);
                const input = hasKanji ? msg.text : msg.text.replace(/[ぁ-ゟ]+/g, run => beam(t, run).text);
                sendResponse({translation: await window.translateText(input)});
            }
            catch(e) {
                sendResponse({error: String(e)});
            }
        });
        return true;
    }
});

function setupMenu() {
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({
            id: "bunkai",
            title: "break down with bunkai (分解)",
            contexts: ["selection"]
        });
    });
}

chrome.runtime.onInstalled.addListener(setupMenu);
setupMenu();

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if(info.menuItemId === "bunkai")
        chrome.tabs.sendMessage(tab.id, {type: "SHORTCUT"});
});

chrome.commands.onCommand.addListener((command, tab) => {
    if(command === "analyze-selection")
        chrome.tabs.sendMessage(tab.id, {type: "SHORTCUT"});
});
