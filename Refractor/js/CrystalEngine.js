/**
 * The main static class of the engine
 * 
 * @public
 * @static
 * @class
 */
class CrystalEngine
{
    // Static Classes
    
    static Script = class
    {
        #loaded = false;
        
        #src = null;
        
        get isLoaded ()
        {
            return this.#loaded;
        }
        
        get src ()
        {
            return this.#src;
        }
            
        constructor (src)
        {
            this.#src = src;
        }
        
        OnLoad () { }
        
        async Load ()
        {
            if (this.#loaded) return;
            
            const script = document.createElement("script");
            
            script.src = this.#src;
            script.type = "text/javascript";
            script.async = true;
            
            document.body.append(script);
            
            await new Promise(resolve => script.addEventListener("load", resolve));
            
            this.OnLoad();
            
            this.#loaded = true;
        }
    }

    static IsBehavior (className)
    {
        let classCheck = eval(className).toString().replace(/\s+/g, " ");

        const searchString = `${className} extends `;
        const checkIndex = classCheck.indexOf(searchString);

        if (checkIndex >= 0)
        {
            classCheck = classCheck.substring(checkIndex + searchString.length);
            classCheck = classCheck.substring(0, classCheck.indexOf("{")).trim();
            
            if (classCheck === "Behavior") return true;

            return this.IsBehavior(classCheck);
        }

        return false;
    }

    static async Wait (conditionCall)
    {
        const loop = callback => {
            if (conditionCall())
            {
                callback();
    
                return;
            }
    
            if (Application.useScheduler) scheduler.postTask(loop.bind(this, callback));
            else setTimeout(loop.bind(this, callback), 0);
        };
    
        await new Promise(resolve => loop(resolve));
    }

    static async FetchFile (src)
    {
        const response = await fetch(src);
    
        if (response.ok) return response;
        
        throw new Error(`${response.statusText} "${src}"`);
    }
    
    static Inner = class
    {
        static #inited = false;
        static #terminateStart = false;
        static #resources = [];
        static #compiledData = {
            libs : [],
            scripts : [],
            layers: [],
            shaders : []
        };
        
        static #buildData = null;
        
        static #Lib = class
        {
            #startedLoading = false;
            #loaded = false;
            #name = "";
            #id = "";
            #desc = "";
            #ver = "";
            #deps = [];
            #unloadedScripts = [];
            #scripts = [];
            #unloadedClasses = [];
            #classes = new Map();
            
            #src = null;
            
            get isLoaded ()
            {
                return this.#loaded;
            }
            
            get name ()
            {
                return this.#name;
            }

            get id ()
            {
                return this.#id;
            }
            
            get description ()
            {
                return this.#desc;
            }

            get version ()
            {
                return this.#ver;
            }
            
            get scripts ()
            {
                return this.#scripts;
            }
            
            get classes ()
            {
                return Array.from(this.#classes).map(item => item[1]);;
            }

            get deps ()
            {
                return this.#deps;
            }
            
            constructor (name, id, desc, ver, scripts, classes, src, deps)
            {
                this.#name =  name;
                this.#id = id;
                this.#desc = desc ?? "";
                this.#ver = ver;
                this.#unloadedScripts = scripts;
                this.#unloadedClasses = classes ?? [];
                this.#src = src;
                this.#deps = deps ?? [];
            }
            
            async Load ()
            {
                if (this.#loaded) return;

                if (this.#startedLoading)
                {
                    await CrystalEngine.Wait(() => this.#loaded);

                    return;
                }

                this.#startedLoading = true;

                const scriptCount = this.#unloadedScripts.length;
                let scriptIndex = 0;

                // preload lol
                for (let i = 0; i < scriptCount; i++) (async () => {
                    await CrystalEngine.FetchFile(`js/libs/${this.#src}/${this.#unloadedScripts[i]}.js`);
                    scriptIndex++;
                })();

                await CrystalEngine.Wait(() => scriptIndex === scriptCount);

                for (let i = 0; i < this.#unloadedScripts.length; i++)
                {
                    const script = new CrystalEngine.Script(`js/libs/${this.#src}/${this.#unloadedScripts[i]}.js`);
                    
                    await script.Load();
                    
                    this.#scripts.push(script);
                }
                
                for (let i = 0; i < this.#unloadedClasses.length; i++)
                {
                    const classs = this.#unloadedClasses[i];

                    if (classs.type == null || classs.name == null) continue;

                    if (classs.args == null) classs.args = [];
                    if (classs.keys == null) classs.keys = [];

                    if (classs.type === 0 && CrystalEngine.IsBehavior(classs.name)) classs.args.push({
                        type: "bool",
                        name: "enabled"
                    });
                    
                    this.#classes.set(`${classs.type}+${classs.name}`, classs);
                }
                
                this.#loaded = true;
            }

            GetClassOfType (name, type)
            {
                return this.#classes.get(`${type}+${name}`);
            }
        }
        
        static #Script = class extends CrystalEngine.Script
        {
            #unloadedClasses = [];
            #classes = new Map();
            
            get classes ()
            {
                return Array.from(this.#classes).map(item => item[1]);
            }
            
            constructor (src, classes)
            {
                super(src);
                
                this.#unloadedClasses = classes ?? [];
            }
            
            OnLoad ()
            {   
                for (let i = 0; i < this.#unloadedClasses.length; i++)
                {
                    const classs = this.#unloadedClasses[i];

                    if (classs.type == null || classs.name == null) continue;

                    if (classs.args == null) classs.args = [];
                    if (classs.keys == null) classs.keys = [];

                    if (classs.type === 0 && CrystalEngine.IsBehavior(classs.name)) classs.args.push({
                        type: "bool",
                        name: "enabled"
                    });
                    
                    this.#classes.set(`${classs.type}+${classs.name}`, classs);
                }
            }

            GetClassOfType (name, type)
            {
                return this.#classes.get(`${type}+${name}`);
            }
        }
        
        static GetClassOfType (name, type)
        {
            const libs = this.#compiledData.libs;
            const scripts = this.#compiledData.scripts;
            
            let output = null;

            for (let i = 0; i < scripts.length; i++)
            {   
                const currentClass = scripts[i].GetClassOfType(name, type);
                
                if (currentClass == null) continue;
                
                output = currentClass;
                
                break;
            }
            
            for (let i = 0; i < libs.length; i++)
            {
                if (output != null) break;

                const currentClass = libs[i].GetClassOfType(name, type);
                
                if (currentClass == null) continue;
                
                output = currentClass;
                
                break;
            }
            
            return output;
        }
        
        static InitiateProgram ()
        {
            if (this.#inited) return;
            
            document.body.style.height = "100vh";
            document.body.style.margin = "0";
            document.body.style.display = "flex";
            document.body.style.userSelect = "none";
            document.body.style.color = "white";
            document.body.style.fontFamily = "Consolas, \"Courier New\", monospace";
            document.body.style.overflow = "clip";
            
            let errLogs = null;

            const splashTexts = [
                "RIP",
                "Well that's unfortunate",
                "Task successfully failed!",
                ":c",
                "Reason: an error has occurred",
                "JARVIS, CLIP THAT!",
                "Stay calm...",
                "I have not been tamed."
            ];
            const onError = error => {
                if (this.#terminateStart)
                {
                    errLogs.append(`\n\n${error?.stack ?? "Unidentified error :("}`);
                    
                    return;
                }
                
                this.#terminateStart = true;

                window.parent.RefractBack(`
                    Dock.Unfocus();
                    Layers.ClearLayers();
                    LoadingScreen.Disable();
                `);
                
                if (Application.isLoaded)
                {
                    PlayerLoop.OnError();
                    Application.Unload();
                }
                else Application.htmlCanvas.style.display = "none";
                
                document.body.style.height = "";
                document.body.style.overflow = "";
                
                const errWrap = document.createElement("div");
                errWrap.style.whiteSpace = "pre";
                errWrap.style.padding = "12px 24px";
                errWrap.style.paddingTop = "24px";

                errLogs = document.createElement("span");
                errLogs.style.userSelect = "text";

                errLogs.append(`ERROR ENCOUNTERED\n\n${splashTexts[Math.floor(Math.random() * splashTexts.length)]}`);
                errLogs.append(`\n\nCrystal Refractor ${Application.engineVersion}`);

                if (SceneManager != null)
                {
                    const activeScene = SceneManager.GetActiveScene();
                    if (activeScene != null && activeScene !== SceneManager.$emptyScene)
                    {
                        errLogs.append(`\nScene: ${activeScene.index} | "${activeScene.name}"`);

                        if (activeScene.path != null) errLogs.append(` | "${activeScene.path}"`);
                    }
                }

                errLogs.append("\n\n");
                errLogs.append(error?.stack ?? "Unidentified error :(");
                
                const copy = document.createElement("span");
                copy.textContent = "Copy to clipboard";
                copy.style.textDecoration = "underline";
                copy.style.fontWeight = "bold";
                copy.style.cursor = "copy";

                let copying = false;

                copy.ontouchstart = () => {
                    if (copying) return;

                    copy.style.textDecoration = "";
                    copy.style.opacity = "0.25";
                };
                copy.ontouchmove = copy.ontouchstart;
                copy.ontouchend = () => {
                    if (copying) return;

                    copy.style.textDecoration = "underline";
                    copy.style.opacity = "";
                };
                copy.onmousemove = () => {
                    if (copying) return;

                    copy.style.textDecoration = "";
                    copy.style.opacity = "0.5";
                };
                copy.onmouseleave = () => {
                    if (copying) return;

                    copy.style.textDecoration = "underline";
                    copy.style.opacity = "";
                };
                copy.onclick = async () => {
                    if (copying) return;
                    copying = true;

                    copy.textContent = "Copying...";
                    copy.style.textDecoration = "";
                    copy.style.opacity = "";
                    copy.style.cursor = "";

                    let copied = false;

                    try
                    {
                        await navigator.clipboard.writeText(errLogs.innerText);
                        copied = true;
                    }
                    catch { }

                    const targetTime = performance.now() + 1000;
                    await CrystalEngine.Wait(() => {
                        const time = targetTime - performance.now();
                        copy.textContent = `${copied ? "Copied" : "Copy failed :("} (${(1e-3 * time).toFixed(2)}s)`;

                        return time <= 0;
                    });

                    copy.textContent = "Copy to clipboard";
                    copy.style.textDecoration = "underline";
                    copy.style.cursor = "copy";

                    copying = false;
                };
                
                errWrap.append(
                    errLogs,
                    `\n\n\n------------------------------\n\n`,
                    copy,
                    "\n\nPlease report this problem"
                )
                document.body.append(errWrap);
            };
            
            window.addEventListener("error", event => onError(event.error));
            window.addEventListener("unhandledrejection", event => onError(event.reason));

            if (Application.isInCordova) window.addEventListener("cordovacallbackerror", event => onError(event.error));
            
            this.#inited = true;
            
            this.#LoadData();
        }
        
        static async #LoadData ()
        {
            Application.Init();
            Interface.Init();
            
            const engineBuildResponse = await CrystalEngine.FetchFile("data/build.json");
            this.#buildData = await engineBuildResponse.json();
            this.#buildData.libs.unshift("Crystal.Core");
            
            const projDir = Application.projectDir;

            const buildResponse = await fetch(`${projDir}\\data\\build.json`);
            const buildData = await buildResponse.json();
            buildData.shaders.unshift("unlit");

            const loadEnd = this.#buildData.libs.length + buildData.shaders.length + this.#buildData.shaders.length + 1;
            let loadCount = 0;
            
            for (let i = 0; i < this.#buildData.libs.length; i++) (async () => {
                const libResponse = await CrystalEngine.FetchFile(`js/libs/${this.#buildData.libs[i]}/manifest.json`);
                const libData = await libResponse.json();

                if (libData.id !== "com.crystal.core")
                {
                    if (libData.deps == null) libData.deps = [];

                    libData.deps.unshift("com.crystal.core");
                }

                this.#compiledData.libs.push(new this.#Lib(
                    libData.name,
                    libData.id,
                    libData.description,
                    libData.version,
                    libData.scripts,
                    libData.classes,
                    this.#buildData.libs[i],
                    libData.deps
                ));

                loadCount++;
            })();
            
            for (let i = 0; i < this.#buildData.scripts.length; i++)
            {
                const scriptData = this.#buildData.scripts[i];
                
                let script = null;
                
                if (typeof scriptData === "string") script = new this.#Script(`js/${scriptData}.js`);
                else script = new this.#Script(`js/${scriptData.src}.js`, scriptData.classes);
                
                this.#compiledData.scripts.push(script);
            }

            for (let i = 0; i < buildData.shaders.length; i++) (async () => {
                const shaderResponse = await CrystalEngine.FetchFile(`${projDir}/shaders/${buildData.shaders[i]}.glsl`);

                this.#compiledData.shaders.push(await shaderResponse.text());

                loadCount++;
            })();

            for (let i = 0; i < this.#buildData.shaders.length; i++) (async () => {
                const shaderResponse = await CrystalEngine.FetchFile(`shaders/${this.#buildData.shaders[i]}.glsl`);

                this.#compiledData.shaders.push(await shaderResponse.text());

                loadCount++;
            })();

            (async () => {
                const resResponse = await fetch(Application.resourcesPath);
                this.#resources = await resResponse.json();

                loadCount++;
            })();

            this.#compiledData.layers = buildData.layers;

            await CrystalEngine.Wait(() => loadCount === loadEnd);
            
            this.#Init();
        }
        
        static async #Init ()
        {
            const libCount = this.#compiledData.libs.length;
            let libIndex = 0;

            const loadLib = async lib => {
                let loadCount = 0;

                for (let i = 0; i < lib.deps.length; i++) (async () => {
                    await loadLib(this.#compiledData.libs.find(item => item.id === lib.deps[i]));
                    loadCount++;
                })();

                await CrystalEngine.Wait(() => loadCount === lib.deps.length);

                await lib.Load();
            };

            for (let i = 0; i < libCount; i++) (async () => {
                await loadLib(this.#compiledData.libs[i]);
                libIndex++;
            })();
            
            await CrystalEngine.Wait(() => libIndex === libCount);

            for (let i = 0; i < this.#compiledData.scripts.length; i++) await this.#compiledData.scripts[i].Load();
            
            if (this.#terminateStart) return;
            
            Application.targetFrameRate = this.#buildData.targetFrameRate;
            Application.vSyncCount = this.#buildData.vSyncCount;
            
            Time.maximumDeltaTime = this.#buildData.maximumDeltaTime;

            QuadTree.maxDepth = this.#buildData.partioningMaxDepth;
            
            Shader.Set(this.#compiledData.shaders);

            if (this.#terminateStart) return;

            Resources.Set(this.#resources);

            if (this.#terminateStart) return;

            SortingLayer.Add(this.#compiledData.layers);
            SceneManager.Set(this.#buildData.scenes);

            if (this.#terminateStart) return;

            Input.Init();
            PlayerLoop.Init();
        }
    }
}