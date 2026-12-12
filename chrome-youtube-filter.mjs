import { ChromeSupport } from "./ChromeSupport.js";
const chrome = new ChromeSupport();

try {
    await main()
}
finally {
    await chrome.client.close();
}

async function main() {
    try {
        await chrome.Connect();

        // destroy any possible custom programs so as to not interfere with this one
        await chrome.ReloadTabs(["youtube"]);
    
        while (true) {
            // track which tabs have been accounted for
            const notPrimed = await chrome.arePrimed(["Tab-Primed"]);
    
            if (!(await notPrimed.boolean)) {
                await chrome.TurnOnProfanityFilters(notPrimed.toBePrimed);
            }
    
            await chrome.wait(500);
        }
    } catch (error) {
        if (error.code === -32001) {
            // if let alone for too long, the program can time out
            console.log(`Program timed out`);
            await chrome.client.close();
            await main();
        }
        else {
            throw error;
        }
    }
}
