class Interface
{
    static #x = 0;
    static #y = 0;
    static #aspect = 0;

    static get windowWidth ()
    {
        return window.innerWidth;
    }

    static get windowHeight ()
    {
        return window.innerHeight;
    }
    
    static get aspect ()
    {
        return this.#aspect;
    }

    static get canvasWidth ()
    {
        return Application.htmlCanvas.width;
    }

    static set canvasWidth (value)
    {
        Application.htmlCanvas.width = value;
    }

    static get canvasHeight ()
    {
        return Application.htmlCanvas.height;
    }

    static set canvasHeight (value)
    {
        Application.htmlCanvas.height = value;
    }

    static get scaledCanvasWidth ()
    {
        return (this.windowWidth / this.windowHeight < this.aspect) ? this.windowWidth : (this.aspect * this.windowHeight);
    }

    static get scaledCanvasHeight ()
    {
        return (this.windowWidth / this.windowHeight < this.aspect) ? (this.windowWidth / this.aspect) : this.windowHeight;
    }

    static Init ()
    {
        this.SetResolution(this.windowWidth, this.windowHeight);
    }
    
    static SetResolution (width, height)
    {
        this.#x = width;
        this.#y = height;

        Application.htmlCanvas.width = this.#x;
        Application.htmlCanvas.height = this.#y;
            
        this.#aspect = this.#x / this.#y;

        this.onResize?.Invoke();
    }
}