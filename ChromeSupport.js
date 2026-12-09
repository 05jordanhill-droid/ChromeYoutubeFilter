import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export class ChromeSupport {
    constructor() {
        this.transport = new StdioClientTransport({
            command: "cmd.exe",
            args: ["/d", "/s", "/c", "npx chrome-devtools-mcp --autoConnect"]
        });
        
        this.client = new Client({
            name: "youtube-caption-monitor",
            version: "1.0.0"
        });
    }

    async Connect() {
        try {
            await this.client.connect(this.transport);
            console.log("Browser Connected")

        } catch (error) {
            console.error("Error:", error);
        }
    }

    async TurnOnProfanityFilter(pageId) {
        await this.ExecuteCommand(pageId, async () => {
            function getYouTubeCaptions() {
                return new Promise((resolve, reject) => {
                    // Grabs youtube captions from network request

                    const originalOpen = XMLHttpRequest.prototype.open;
                    const originalSend = XMLHttpRequest.prototype.send;

                    let completed = false;

                    function cleanup() {
                        XMLHttpRequest.prototype.open = originalOpen;
                        XMLHttpRequest.prototype.send = originalSend;
                    }

                    XMLHttpRequest.prototype.open = function(method, url, ...args) {
                        this._transcriptRequest =
                            String(url).includes("/api/timedtext");

                        return originalOpen.call(this, method, url, ...args);
                    };

                    XMLHttpRequest.prototype.send = function(...args) {
                        if (this._transcriptRequest) {
                            this.addEventListener("load", function() {
                                if (completed) return;

                                try {
                                    const data = JSON.parse(this.responseText);

                                    if (!data?.events) {
                                        throw new Error("No transcript events found.");
                                    }

                                    completed = true;
                                    cleanup();

                                    console.log("CAPTIONS CAPTURED:", data.events.length);

                                    resolve(data.events);

                                } catch (error) {
                                    completed = true;
                                    cleanup();
                                    reject(error);
                                }
                            });
                        }

                        return originalSend.apply(this, args);
                    };
                });
            }

            function organizeCaptions(events) {
                // Cleans up the captions object to be more usable
                return events.flatMap(event => {
                    if (!event.segs) return [];

                    const segments = event.segs
                    .filter(segment =>
                            typeof segment.utf8 === "string" &&
                            segment.utf8 !== "\n"
                        )
                    .map(segment => ({
                        text: segment.utf8,
                        timeMs: event.tStartMs + (segment.tOffsetMs ?? 0)
                    }));

                    const text = segments.map(segment => segment.text).join("");

                    if (!text.trim()) return [];

                    return [{
                        startMs: event.tStartMs,
                        durationMs: event.dDurationMs,
                        text,
                        segments
                    }];
                });
            }

            function stringToRegex(string, extreme=true) {
                // Easy function to call to make profane word covered by slight alterations of the word
                if (extreme) {
                    const pattern = [...string]
                    .map(char => `${RegExp.escape(char)}+`)
                    .join("[\\W_]*");

                    return new RegExp(`\\b${pattern}\\b`, "i");
                }

                return new RegExp(RegExp.escape(string), "i");
            }

            function containsProfanity(text) {
                // ADJUSTABLE
                const profanity = [
                    /\bf+[\W_]*u+[\W_]*c+[\W_]*k+\b/i,
                    /\bh+[\W_]*o+[\W_]*l+[\W_]*y+\b/i,
                    /\bs+[\W_]*h+[\W_]*i+[\W_]*t+\b/i,
                    /\bb+[\W_]*i+[\W_]*t+[\W_]*c+[\W_]*h+\b/i,
                    /\ba+[\W_]*s+[\W_]*s+\b/i,
                    /\ba+[\W_]*s+[\W_]*s+[\W_]*h+[\W_]*o+[\W_]*l+[\W_]*e+\b/i,
                    /\bd+[\W_]*i+[\W_]*c+[\W_]*k+\b/i,
                    /\bp+[\W_]*i+[\W_]*s+[\W_]*s+\b/i,
                    /\bp+[\W_]*i+[\W_]*s+[\W_]*s+[\W_]*e+[\W_]*d+\b/i,
                    /\bc+[\W_]*r+[\W_]*a+[\W_]*p+\b/i,
                    /\bb+[\W_]*a+[\W_]*s+[\W_]*t+[\W_]*a+[\W_]*r+[\W_]*d+\b/i,
                    /\bs+[\W_]*l+[\W_]*u+[\W_]*t+\b/i,
                    /\bw+[\W_]*h+[\W_]*o+[\W_]*r+[\W_]*e+\b/i,
                    /\bc+[\W_]*u+[\W_]*n+[\W_]*t+\b/i,
                    /\bg+[\W_]*o+[\W_]*d+[\W_]*d+[\W_]*a+[\W_]*m+[\W_]*n+\b/i,
                    /\bd+[\W_]*a+[\W_]*m+[\W_]*n+\b/i,
                    /\bh+[\W_]*e+[\W_]*l+[\W_]*l+\b/i,
                    /\bm+[\W_]*f+\b/i,
                    /\bmother[\W_]*f/i,
                    /\bb+[\W_]*a+[\W_]*d+[\W_]*[\s_-]*a+[\W_]*s+[\W_]*s+\b/i,
                    /\bd+[\W_]*u+[\W_]*m+[\W_]*b+[\W_]*[\s_-]*a+[\W_]*s+[\W_]*s+\b/i,
                    /d[\W_]*a[\W_]*m[\W_]*n+/i,
                    /\[b+[\W_]*l+[\W_]*e+[\W_]*e+[\W_]*p+[\W_]*!*\]/i,
                    /_/,
                    "dam",
                    /\ba+[\W_]*s+[\W_]*s+[\W_]*e+[\W_]*s+\b/i,
                    /\bs+[\W_]*h+[\W_]*i+[\W_]*t+[\W_]*t+[\W_]*y+\b/i,
                    /\bget\b/i,
                    /\bwhat[\W_]*a\b/i,
                    /\bthe[\W_]*a\b/i,
                    /\bpiece[\W_]*of\b/i,
                    /\bgod\b/i,
                    /\bj+[\W_]*e+[\W_]*s+[\W_]*u+[\W_]*s+\b/i,
                    "kind of",
                    "what a",
                    /\bf+[\W_]*u+[\W_]*n+[\W_]*n+[\W_]*i+[\W_]*e+[\W_]*s+[\W_]*t+[\W_]*[\s_-]*e+[\W_]*v+[\W_]*e+[\W_]*r+\b/i,
                    /\bfunniest\s+ever\b/i,
                    "[___]",
                    
                    // test words
                    stringToRegex("nephi"),
                    stringToRegex("church")
                ];

                const words = text.toLowerCase().match(/\b[\w']+\b/g) ?? [];

                return words.some(word =>
                    profanity.some(term =>
                        term instanceof RegExp
                        ? term.test(word)
                        : term === word
                    )
                );
            }

            function shouldMute(captions, currentTimeMs) {
                const segments = captions.flatMap(caption => caption.segments);

                const currentIndex = segments.findIndex((segment, index) =>
                    segment.timeMs <= currentTimeMs &&
                        (index === segments.length - 1 ||
                        segments[index + 1].timeMs > currentTimeMs)
                );

                if (currentIndex === -1) return false;

                // ADJUSTABLE
                const lookAhead = 1;

                for (let i = 0; i <= lookAhead; i++) {
                    const segment = segments[currentIndex + i];

                    if (segment && containsProfanity(segment.text)) {
                        return true;
                    }
                }

                return false;
            }

            function enableCaptions() {
                const player = document.getElementById("movie_player");

                // Verify the player exists and has the API ready
                if (player && typeof player.setOption === 'function') {
                    try {
                        player.setOption("captions", "track", { languageCode: "en" });
                    } catch (e) {
                        console.error("Failed to set caption option:", e);
                    }
                }
            }
            function disableCaptions() {
                const player = document.getElementById("movie_player");

                if (player) {
                    try {
                        // 1. Force load the module first to ensure the player registers the API handle
                        if (typeof player.loadModule === 'function') {
                            player.loadModule("captions");
                        }

                        // 2. Unload the module to completely turn off and strip captions from the video frame
                        if (typeof player.unloadModule === 'function') {
                            player.unloadModule("captions");
                        } else if (typeof player.setOption === 'function') {
                            // Fallback method if unloadModule behaves strictly on certain player versions
                            player.setOption("captions", "track", {});
                        }
                    } catch (e) {
                        console.error("Failed to disable captions:", e);
                    }
                }
            }
            
            function wait(ms) {
                return new Promise(resolve => setTimeout(resolve, ms));
            }

            async function processCaptions() {
                // Wait for captions to be requested by youtube
                const captionsPromise = getYouTubeCaptions();

                // Turn off captions in case it's already on
                await disableCaptions();
                // Turn on to trigger getYouTubeCaptions function
                await enableCaptions();

                await captionsPromise;

                await disableCaptions();

                return captionsPromise;
            }

            function waitForAdToFinish(player) {
                return new Promise(resolve => {
                    if (!player.classList.contains("ad-showing")) {
                        resolve();
                        return;
                    }

                    const observer = new MutationObserver(() => {
                        if (!player.classList.contains("ad-showing")) {
                            observer.disconnect();
                            resolve();
                        }
                    });

                    observer.observe(player, {
                        attributes: true,
                        attributeFilter: ["class"]
                    });
                });
            }

            async function filter(filterID) {
                // Ensure that this called filter function is the only the only one running
                window.filterID += 1;

                if (filterID != window.filterID) return;

                if (window.profanityInterval) {
                    clearInterval(window.profanityInterval);
                }
                
                let captionsPromise;
                const player = document.getElementById("movie_player");

                if (document.readyState === "complete") {
                    // if click new video from loaded page
                    window.addEventListener("yt-navigate-finish", () => {
                        filter(filterID+1);
                    }, {once: true});

                    await waitForAdToFinish(player);
                    captionsPromise = processCaptions();
                } else {
                    // if click new video from page still loading 
                    window.addEventListener("yt-navigate-start", () => {
                        filter(filterID+1);
                    }, {once: true});

                    captionsPromise = new Promise(resolve => {
                        window.addEventListener("load", async () => {
                            // page no longer loading; risk averted
                            window.removeEventListener("yt-navigate-start", () => {
                                filter(filterID+1);
                            });
                            // if click new video from loaded page
                            window.addEventListener("yt-navigate-finish", () => {
                                filter(filterID+1);
                            }, {once: true});
                            
                            await waitForAdToFinish(player);
                            resolve(await processCaptions());
                        }, { once: true });
                    });
                }
    
                const events = await captionsPromise;
                if (filterID !== window.filterID) return;
                
                (async function() {
                    try {
                        const captions = organizeCaptions(events);
                        console.log(events);
    
                        let isMuted = false;
    
                        window.profanityInterval = setInterval(() => {
                            if (filterID !== window.filterID) return;

                            const currentTimeMs = player.getCurrentTime() * 1000;
                            const profanityDetected = shouldMute(captions, currentTimeMs);
    
                            if (profanityDetected && !isMuted) {
                                isMuted = true;
    
                                player.mute();
    
                            } else if (!profanityDetected && isMuted) {
                                isMuted = false;
    
                                player.unMute();
                            }
                        }, 50);
    
                    } catch (error) {
                        console.error(error);
                    }
                })();
            }

            window.filterID = 0;
            
            // Allow youtube page to be handled by program without trying to pull captions from a page without a running video
            if (location.href.includes("watch?") || location.href.includes("shorts")){
                filter(1);
            } else {
                window.addEventListener("yt-navigate-finish", () => {
                    filter(1);
                })
            }
        })
    }

    async ReloadTabs(tabUrls=["https"]) {
        const pageIds = await this.FindTabs(tabUrls);

        for (const pageId of pageIds) {
            this.ExecuteCommand(pageId, () => {
                setTimeout(() => location.reload(), 100);
            }).catch(console.error);
        }
    }

    async arePrimed(triggers, autoPrime=true) {
        const pageIds = await this.FindTabs(["https"]);

        let rvalue = {
            boolean: true,
            toBePrimed: []
        };
        
        for (const pageId of pageIds) {
            if (!(await this.isPrimed(triggers, pageId))) {

                // console.log(`Priming ${pageId}`)

                rvalue.boolean = false;
                rvalue.toBePrimed.push(pageId);

                if (autoPrime) {
                    const script = `() => {
                        window.registeredListeners ??= [];

                        const triggers = ${JSON.stringify(triggers)};

                        const handler = () => {};

                        for (const trigger of triggers) {
                            window.addEventListener(trigger, handler, { once: true });

                            window.registeredListeners.push({
                                trigger: trigger,
                                handler: handler
                            });
                        }
                    }`;
        
                    await this.ExecuteCommand(pageId, script);

                    // console.log(`${pageId} primed`)
                }
            }
        }

        return rvalue;
    }

    async isPrimed(triggers, pageId) {
        const listeners = (await this.GetTabEventListeners(pageId)).content[0].text
        
        if (listeners != undefined) {
            for (const trigger of triggers) {
                if (!listeners.includes(trigger)) {
                    return false;
                }
            }
        } else {
            return false;
        }
        return true;
    }

    async GetTabEventListeners(pageId) {
        const rvalue = await this.RetrieveCommand(pageId, () => {
            return window.registeredListeners.map(listener => listener.trigger);
        });
        return await rvalue;
    }

    async TurnOnProfanityFilters(filteredIds=null) {
        let tabIds = await this.FindTabs(["www.youtube.com"]);
        let newTabIds = [];

        if (filteredIds != null) {
            for (const tabId of tabIds) {
                if (filteredIds.includes(tabId)) {
                    newTabIds.push(tabId);
                }
            }
        } else {
            newTabIds = tabIds;
        }

        // console.log(newTabIds);

        for (const tabId of newTabIds) {
            await this.TurnOnProfanityFilter(tabId);
        }
    }

    async GetStringedTabs() {
        try {
            const tabResult = await this.client.callTool({
                name: "list_pages",
                arguments: {}
            });

            return tabResult.content[0].text;
        } catch (error) {
            console.error("GetStringedTabs failed:", error);
            console.error("Error message:", error.message);
            console.error("Stack:", error.stack);
        }
    }

    async GetTabs() {
        const tabs = await this.GetStringedTabs();
        let newtabs = await tabs.replace("## Pages\n", "");
        newtabs = await newtabs.replace(" [selected]", "");
        newtabs = await newtabs.split("\n");
        
        return newtabs
    }
    
    async FindTabs(Indicators) {
        
        let tabs = await this.GetTabs()
        
        const rList = []
        
        let index = 1
        

        await tabs.forEach(tab => {
            Indicators.forEach(Indicator => {
                if (tab.toLowerCase().includes(Indicator.toLowerCase())) {
                    rList.push(index)
                }
            });
            index++
        });

        return rList
    }

    async GetTab(pageId, script) {
        try {
            await this.client.callTool({
                name: "select_page",
                arguments: {
                    pageId: pageId
                }
            });
    
            const playerResult = await this.client.callTool({
                name: "evaluate_script",
                arguments: {
                    pageId: pageId,
                    function: script
                }
            });
            return playerResult.content[0].text

        } catch (error) {
            console.error("Error:", error);
        }
    }

    async ExecuteCommand(pageId, executedFunction) {
        await this.client.callTool({
            name: "evaluate_script",
            arguments: {
                pageId: pageId,
                function: `${executedFunction}`
            }
        });
    }
    async RetrieveCommand(pageId, executedFunction) {
        return await this.client.callTool({
            name: "evaluate_script",
            arguments: {
                pageId: pageId,
                function: `${executedFunction}`
            }
        });
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }




    // Other Stuff

    static GetYoutubeScript() {
        return `() => {
            const player = document.querySelector("#movie_player");
            const video = document.querySelector("video");

            const response = player?.getPlayerResponse?.();

            return {
                title: document.title,
                url: location.href,
                videoFound: !!video,
                currentTime: video?.currentTime ?? null,
                playerFound: !!player,
                captionTracks:
                    response?.captions
                        ?.playerCaptionsTracklistRenderer
                        ?.captionTracks
                        ?.map(track => ({
                            language: track.languageCode,
                            kind: track.kind ?? "manual",
                            name: track.name?.simpleText,
                            baseUrl: track.baseUrl
                        })) ?? []
            };
        }`
    }

    async GetCaptions(pageId) {
        const rvalue = await this.RetrieveCommand(pageId, 
            () => {
                // 1. Check for previously requested captions
                const requests = performance.getEntriesByType("resource");

                const captionRequests = requests.filter(request =>
                    request.name.includes("/api/timedtext")
                );

                // console.log("Previous caption requests:", captionRequests);

                // 2. If none exist, prepare to intercept future requests
                return new Promise((resolve, reject) => {
                    const originalOpen = XMLHttpRequest.prototype.open;
                    const originalSend = XMLHttpRequest.prototype.send;

                    let completed = false;

                    function cleanup() {
                        XMLHttpRequest.prototype.open = originalOpen;
                        XMLHttpRequest.prototype.send = originalSend;
                    }

                    XMLHttpRequest.prototype.open = function(method, url, ...args) {
                        this._transcriptRequest =
                            String(url).includes("/api/timedtext");

                        return originalOpen.call(this, method, url, ...args);
                    };

                    XMLHttpRequest.prototype.send = function(...args) {
                        if (this._transcriptRequest) {
                            this.addEventListener("load", function() {
                                if (completed) return;

                                try {
                                    const data = JSON.parse(this.responseText);

                                    if (!data?.events) {
                                        throw new Error("No transcript events found.");
                                    }

                                    completed = true;
                                    cleanup();
                                    resolve(data.events);

                                } catch (error) {
                                    completed = true;
                                    cleanup();
                                    reject(error);
                                }
                            });
                        }

                        return originalSend.apply(this, args);
                    };
                });
            }
        );

        return JSON.parse(
            rvalue.content[0].text.match(/```json\n([\s\S]*?)\n```/)[1]
        );
    }

    static organizeCaptions(captions) {
        return captions.flatMap(caption => {
            if (!caption.segs) return [];

            const segments = caption.segs
            .filter(segment =>
                    typeof segment.utf8 === "string" &&
                    segment.utf8 !== "\n"
                   )
            .map(segment => ({
                text: segment.utf8,
                timeMs: caption.tStartMs + (segment.tOffsetMs ?? 0)
            }));

            const text = segments.map(segment => segment.text).join("");

            if (!text.trim()) return [];

            return [{
                startMs: caption.tStartMs,
                durationMs: caption.dDurationMs,
                text,
                segments
            }];
        });
    }

    async enableCaptions(pageId) {
        return await this.RetrieveCommand(pageId, () => {
            const player = document.getElementById("movie_player");

            player.setOption("captions", "track", {
                languageCode: "en"
            });

            return "Executed";
        });
    }
}



