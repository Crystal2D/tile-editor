class RectRenderer extends RendererBase
{
    #loaded = false;
    #meshChanged = true;
    #uColorID = 0;
    #uFillColorID = 0;
    #uMinID = 0;
    #uMaxID = 0;
    #uThicknessID = 0;
    #geometryBufferID = 0;
    #aVertexPosID = 0;
    #thickness = 3;
    #bounds = new Bounds();

    #material = null;
    
    color = new Color(0, 0, 0, 0);
    fillColor = new Color(0, 0, 0, 0);

    get isLoaded ()
    {
        return this.#loaded;
    }

    get material ()
    {
        return this.#material;
    }

    get bounds ()
    {
        return new Bounds(this.#bounds.center, this.#bounds.size);
    }

    get localToWorldMatrix ()
    {
        return this.transform.localToWorldMatrix;
    }

    get meshChanged ()
    {
        return this.#meshChanged;
    }

    get thickness ()
    {
        return this.#thickness;
    }

    set thickness (value)
    {
        this.#thickness = value;

        this.#meshChanged = true;
    }
    
    constructor ()
    {
        super();

        this.#material = new Material(Shader.Find("Refractor/Rect"));

        let layerID = SortingLayer.layers.find(item => item.name === "Refractor Priority")?.id;

        if (layerID == null)
        {
            layerID = SortingLayer.layers.length;

            SortingLayer.Add([new SortingLayer("Refractor Priority", layerID, 65536)]);
        }

        this.sortingLayer = layerID;
        this.sortingOrder = 1;

        this.Reload();
    }

    Reload ()
    {
        if (this.#loaded) return;
        
        this.#uColorID = this.material.GetPropertyNameID("uColor");
        this.#uFillColorID = this.material.GetPropertyNameID("uFillColor");
        this.#uMinID = this.material.GetPropertyNameID("uMin");
        this.#uMaxID = this.material.GetPropertyNameID("uMax");
        this.#uThicknessID = this.material.GetPropertyNameID("uThickness");

        this.#geometryBufferID = this.material.AddBuffer("geometry", null, 2);
        this.#aVertexPosID = this.material.GetAttributeNameID("aVertexPos");

        this.material.SetBuffer(this.#geometryBufferID, [
            -1, -1,
            -1, 1,
            1, -1,

            -1, 1,
            1, 1,
            1, -1
        ]);

        this.#loaded = true;
    }

    RecalcBounds ()
    {
        this.#bounds = new Bounds(
            new Vector2(
                this.transform.localPosition.x,
                this.transform.localPosition.y
            ),
            Vector2.Add(this.transform.localScale, this.#thickness * 0.5),
        );

        super.RecalcBounds();
    }

    ForceMeshUpdate ()
    {
        super.ForceMeshUpdate();
        this.#meshChanged = false;
    }

    Render ()
    {   
        const gl = this.material.gl;
        
        this.material.SetVector(this.#uColorID,
            this.color.r,
            this.color.g,
            this.color.b,
            this.color.a
        );
        this.material.SetVector(this.#uFillColorID,
            this.fillColor.r,
            this.fillColor.g,
            this.fillColor.b,
            this.fillColor.a
        );

        const rect = new Rect();
        rect.center = Vector2.one;

        const renderMatrix = this.renderMatrix;

        const renderRect = new Rect();
        renderRect.size = new Vector2(
            Math.abs(renderMatrix.GetValue(0, 0)) * 0.5 * Interface.canvasWidth,
            Math.abs(renderMatrix.GetValue(1, 1)) * 0.5 * Interface.canvasHeight
        );
        renderRect.center = new Vector2(
            (renderMatrix.GetValue(2, 0) + 1) * Interface.canvasWidth * 0.5,
            (renderMatrix.GetValue(2, 1) + 1) * Interface.canvasHeight * 0.5
        );

        this.material.SetVector(this.#uMinID, renderRect.xMin, renderRect.yMin);
        this.material.SetVector(this.#uMaxID, renderRect.xMax, renderRect.yMax);

        this.material.SetFloat(this.#uThicknessID, this.thickness);

        this.material.SetAttribute(this.#aVertexPosID, this.#geometryBufferID);
        
        gl.useProgram(this.material.program);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 5);
        gl.useProgram(null);
    }
}